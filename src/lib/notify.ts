import { site, absoluteUrl } from '@/config/site';
import type { InquiryInput } from './validations';

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/**
 * Aviso por email de una nueva consulta mediante la API de Resend (sin SDK).
 * Opcional: solo se ejecuta si RESEND_API_KEY, CONTACT_NOTIFY_TO y
 * CONTACT_NOTIFY_FROM están configuradas. La consulta ya quedó guardada en
 * Supabase, por lo que un fallo aquí no se informa como error al visitante.
 */
export async function notifyNewInquiry(data: InquiryInput): Promise<boolean> {
  const key = import.meta.env.RESEND_API_KEY;
  const to = import.meta.env.CONTACT_NOTIFY_TO;
  const from = import.meta.env.CONTACT_NOTIFY_FROM;
  if (!key || !to || !from) return false;

  const rows: [string, string][] = [
    ['Nombre', data.name],
    ['Email', data.email],
    ['Teléfono', data.phone || '—'],
    ['Tipo de proyecto', data.project_type],
    ['Ubicación', data.project_location || '—'],
    ['Presupuesto', data.budget || '—'],
    ['Página', data.source_page || '—'],
    ['Proyecto consultado', data.project_slug ? absoluteUrl(`/proyectos/${data.project_slug}`) : '—'],
  ];

  const html = `
    <div style="font-family:Arial,sans-serif;color:#33302A;max-width:560px">
      <h2 style="font-weight:400">Nueva consulta desde ${escape(site.brand)}</h2>
      <table style="border-collapse:collapse;width:100%">
        ${rows.map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#5F5E4C">${k}</td><td style="padding:6px 0">${escape(v)}</td></tr>`).join('')}
      </table>
      <p style="white-space:pre-wrap;border-top:1px solid #D1C7BD;padding-top:16px;margin-top:16px">${escape(data.message)}</p>
      <p style="color:#5F5E4C;font-size:12px">También podés verla en ${absoluteUrl('/admin/consultas')}</p>
    </div>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: to.split(',').map((s) => s.trim()),
        reply_to: data.email,
        subject: `Nueva consulta: ${data.project_type} — ${data.name}`,
        html,
      }),
    });
    if (!res.ok) console.error('[notify] Resend respondió', res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error('[notify] Error enviando email', error);
    return false;
  }
}
