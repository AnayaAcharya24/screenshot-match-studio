export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          body: string
          created_at: string
          id: string
          pinned: boolean
          published: boolean
          title: string
        }
        Insert: {
          body?: string
          created_at?: string
          id?: string
          pinned?: boolean
          published?: boolean
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          pinned?: boolean
          published?: boolean
          title?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          details: Json
          id: string
          target_id: string | null
          target_type: string
        }
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: string
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: string
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      email_queue: {
        Row: {
          body: string
          created_at: string
          error_details: string | null
          id: string
          kind: string
          registration_id: string | null
          sent_at: string | null
          status: string
          subject: string
          to_email: string
        }
        Insert: {
          body: string
          created_at?: string
          error_details?: string | null
          id?: string
          kind: string
          registration_id?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          to_email: string
        }
        Update: {
          body?: string
          created_at?: string
          error_details?: string | null
          id?: string
          kind?: string
          registration_id?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          to_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_queue_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluations: {
        Row: {
          comments: string | null
          created_at: string
          functional: number
          id: string
          innovation: number
          judge_id: string
          presentation: number
          problem_solving: number
          project_id: string
          scheme: string
          social_impact: number
          technical: number
          total: number | null
          ui_ux: number
          updated_at: string
        }
        Insert: {
          comments?: string | null
          created_at?: string
          functional: number
          id?: string
          innovation: number
          judge_id: string
          presentation: number
          problem_solving: number
          project_id: string
          scheme?: string
          social_impact: number
          technical: number
          total?: number | null
          ui_ux: number
          updated_at?: string
        }
        Update: {
          comments?: string | null
          created_at?: string
          functional?: number
          id?: string
          innovation?: number
          judge_id?: string
          presentation?: number
          problem_solving?: number
          project_id?: string
          scheme?: string
          social_impact?: number
          technical?: number
          total?: number | null
          ui_ux?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      judge_assignments: {
        Row: {
          created_at: string
          id: string
          judge_id: string
          project_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          judge_id: string
          project_id: string
        }
        Update: {
          created_at?: string
          id?: string
          judge_id?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "judge_assignments_judge_id_fkey"
            columns: ["judge_id"]
            isOneToOne: false
            referencedRelation: "judges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "judge_assignments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      judges: {
        Row: {
          affiliation: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          notes: string | null
          updated_at: string
        }
        Insert: {
          affiliation?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          affiliation?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          acknowledged: boolean
          acknowledged_at: string | null
          created_at: string
          demo_url: string | null
          description: string
          files: Json
          id: string
          registration_code: string | null
          registration_id: string
          status: string
          submitted_at: string
          title: string
          video_url: string | null
        }
        Insert: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          created_at?: string
          demo_url?: string | null
          description: string
          files?: Json
          id?: string
          registration_code?: string | null
          registration_id: string
          status?: string
          submitted_at?: string
          title: string
          video_url?: string | null
        }
        Update: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          created_at?: string
          demo_url?: string | null
          description?: string
          files?: Json
          id?: string
          registration_code?: string | null
          registration_id?: string
          status?: string
          submitted_at?: string
          title?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      registrations: {
        Row: {
          consent: boolean
          consent_at: string | null
          created_at: string
          demo_link: string | null
          development_stage: string
          id: string
          innovation: string
          leader_city: string
          leader_college: string
          leader_degree: string
          leader_department: string
          leader_email: string
          leader_name: string
          leader_phone: string
          leader_state: string
          leader_ug_eligible: boolean
          leader_year: string
          partner_city: string
          partner_college: string
          partner_degree: string
          partner_department: string
          partner_email: string
          partner_name: string
          partner_phone: string
          partner_state: string
          partner_ug_eligible: boolean
          partner_year: string
          problem_statement: string
          project_description: string
          project_title: string
          registration_code: string
          rules_accepted: boolean
          rules_accepted_at: string | null
          status: string
          technology: string
        }
        Insert: {
          consent: boolean
          consent_at?: string | null
          created_at?: string
          demo_link?: string | null
          development_stage: string
          id?: string
          innovation: string
          leader_city: string
          leader_college: string
          leader_degree?: string
          leader_department: string
          leader_email: string
          leader_name: string
          leader_phone: string
          leader_state: string
          leader_ug_eligible?: boolean
          leader_year: string
          partner_city: string
          partner_college: string
          partner_degree?: string
          partner_department: string
          partner_email: string
          partner_name: string
          partner_phone: string
          partner_state: string
          partner_ug_eligible?: boolean
          partner_year: string
          problem_statement: string
          project_description: string
          project_title: string
          registration_code: string
          rules_accepted?: boolean
          rules_accepted_at?: string | null
          status?: string
          technology: string
        }
        Update: {
          consent?: boolean
          consent_at?: string | null
          created_at?: string
          demo_link?: string | null
          development_stage?: string
          id?: string
          innovation?: string
          leader_city?: string
          leader_college?: string
          leader_degree?: string
          leader_department?: string
          leader_email?: string
          leader_name?: string
          leader_phone?: string
          leader_state?: string
          leader_ug_eligible?: boolean
          leader_year?: string
          partner_city?: string
          partner_college?: string
          partner_degree?: string
          partner_department?: string
          partner_email?: string
          partner_name?: string
          partner_phone?: string
          partner_state?: string
          partner_ug_eligible?: boolean
          partner_year?: string
          problem_statement?: string
          project_description?: string
          project_title?: string
          registration_code?: string
          rules_accepted?: boolean
          rules_accepted_at?: string | null
          status?: string
          technology?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        Insert: {
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "judge"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "judge"],
    },
  },
} as const
