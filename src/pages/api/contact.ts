import type { APIRoute } from 'astro';
import { getServiceClient } from '@/lib/supabase';
import { validateInquiry, type FieldErrors } from '@/lib/validations';
import { notifyNewInquiry } from '@/lib/notify';

export const prerender = false;

const MIN_FILL_MS = 2500;

async function hashIp(ip: string | null): Promise<string | null> {
  if (!ip) return null;
  const salt = import.meta.env.IP_HASH_SALT ?? 'alfon-garda';
  const bytes = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const POST: APIRoute = async (context) => {
  const { request } = context;
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');

  const respond = (status: number, body: { ok: boolean; message: string; errors?: FieldErrors }) => {
    if (wantsJson) {
      return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      });
    }
    const back = new URL('/contacto', context.url);
    back.searchParams.set('enviado', body.ok ? 'ok' : 'error');
    return context.redirect(`${back.pathname}${back.search}#contacto`, 303);
  };

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(400, { ok: false, message: 'Solicitud inválida.' });
  }

  // Anti-spam 1: campo trampa
  if (String(form.get('website') ?? '').trim() !== '') {
    return respond(400, { ok: false, message: 'No pudimos procesar tu consulta.' });
  }
  // Anti-spam 2: tiempo mínimo de completado (si el navegador ejecutó JS)
  const ts = Number(form.get('ts'));
  if (ts && Date.now() - ts < MIN_FILL_MS) {
    return respond(400, { ok: false, message: 'Esperá unos segundos e intentá nuevamente.' });
  }

  const { ok, data, errors } = validateInquiry(form);
  if (!ok) return respond(422, { ok: false, message: 'Revisá los campos marcados.', errors });

  const client = getServiceClient();
  if (!client) {
    console.error('[contact] Falta SUPABASE_SERVICE_ROLE_KEY o PUBLIC_SUPABASE_URL');
    return respond(503, {
      ok: false,
      message: 'El formulario no está disponible en este momento. Podés escribirnos por WhatsApp o correo.',
    });
  }

  const ip =
    request.headers.get('x-real-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    (() => {
      try {
        return context.clientAddress;
      } catch {
        return null;
      }
    })();

  // Anti-spam 3: límite por IP anonimizada (en la base de datos)
  const { error } = await client.rpc('submit_inquiry', {
    p_name: data.name,
    p_email: data.email,
    p_phone: data.phone,
    p_project_type: data.project_type,
    p_project_location: data.project_location,
    p_budget: data.budget,
    p_message: data.message,
    p_source_page: data.source_page,
    p_project_slug: data.project_slug,
    p_ip_hash: await hashIp(ip),
  });

  if (error) {
    if (error.message?.includes('rate_limited')) {
      return respond(429, {
        ok: false,
        message: 'Recibimos varias consultas seguidas desde tu conexión. Intentá nuevamente en unos minutos.',
      });
    }
    console.error('[contact] Error guardando consulta', error);
    return respond(500, { ok: false, message: 'No pudimos enviar tu consulta. Intentá nuevamente en unos minutos.' });
  }

  await notifyNewInquiry(data);

  return respond(200, { ok: true, message: '¡Gracias! Tu consulta fue enviada. Te respondo a la brevedad.' });
};
