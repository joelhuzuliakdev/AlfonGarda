/**
 * Tipos de la base de datos (escritos a mano para coincidir con /supabase/migrations).
 * Pueden regenerarse con: npx supabase gen types typescript --project-id <id> > src/lib/database.types.ts
 */
export type ProjectStatus = 'draft' | 'published';
export type ImageKind = 'photo' | 'render' | 'plan';
export type InquiryStatus = 'new' | 'read' | 'archived';

export type CategoryRow = {
  slug: string;
  name: string;
  display_order: number;
  created_at: string;
}

export type ProjectRow = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  process: string | null;
  features: string[];
  category: string | null;
  location: string | null;
  year: number | null;
  area: number | null;
  cover_image: string | null;
  cover_alt: string | null;
  cover_width: number | null;
  cover_height: number | null;
  status: ProjectStatus;
  featured: boolean;
  meta_title: string | null;
  meta_description: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type ProjectImageRow = {
  id: string;
  project_id: string;
  image_url: string;
  storage_path: string;
  alt_text: string | null;
  kind: ImageKind;
  width: number | null;
  height: number | null;
  display_order: number;
  created_at: string;
}

export type InquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  project_type: string;
  project_location: string | null;
  budget: string | null;
  message: string;
  source_page: string | null;
  project_slug: string | null;
  ip_hash: string | null;
  status: InquiryStatus;
  created_at: string;
}

type Insertable<Row, Required extends keyof Row> = Partial<Row> & Pick<Row, Required>;

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: CategoryRow;
        Insert: Insertable<CategoryRow, 'slug' | 'name'>;
        Update: Partial<CategoryRow>;
        Relationships: [];
      };
      projects: {
        Row: ProjectRow;
        Insert: Insertable<ProjectRow, 'title' | 'slug'>;
        Update: Partial<ProjectRow>;
        Relationships: [
          {
            foreignKeyName: 'projects_category_fkey';
            columns: ['category'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['slug'];
          },
        ];
      };
      project_images: {
        Row: ProjectImageRow;
        Insert: Insertable<ProjectImageRow, 'project_id' | 'image_url' | 'storage_path'>;
        Update: Partial<ProjectImageRow>;
        Relationships: [
          {
            foreignKeyName: 'project_images_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
        ];
      };
      inquiries: {
        Row: InquiryRow;
        Insert: Insertable<InquiryRow, 'name' | 'email' | 'project_type' | 'message'>;
        Update: Partial<InquiryRow>;
        Relationships: [];
      };
      admins: {
        Row: { user_id: string; created_at: string };
        Insert: { user_id: string; created_at?: string };
        Update: { user_id?: string; created_at?: string };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      submit_inquiry: {
        Args: {
          p_name: string;
          p_email: string;
          p_phone: string;
          p_project_type: string;
          p_project_location: string;
          p_budget: string;
          p_message: string;
          p_source_page: string;
          p_project_slug: string;
          p_ip_hash: string | null;
        };
        Returns: string;
      };
    };
    Enums: {
      project_status: ProjectStatus;
      image_kind: ImageKind;
    };
    CompositeTypes: { [_ in never]: never };
  };
}
