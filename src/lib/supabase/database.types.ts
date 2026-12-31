// Mirrors supabase/migrations. Update together with the schema.
export type Database = {
  public: {
    Tables: {
      journal_entries: {
        Row: {
          id: string
          user_id: string
          entry_date: string
          mood: string
          content: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          entry_date: string
          mood: string
          content: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          entry_date?: string
          mood?: string
          content?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<never, never>
    Functions: Record<never, never>
    Enums: Record<never, never>
    CompositeTypes: Record<never, never>
  }
}
