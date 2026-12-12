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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_push_subscriptions: {
        Row: {
          created_at: string
          device_token: string
          id: string
          is_active: boolean
          last_seen_at: string
          platform: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_token: string
          id?: string
          is_active?: boolean
          last_seen_at?: string
          platform?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_token?: string
          id?: string
          is_active?: boolean
          last_seen_at?: string
          platform?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      booking_action_tokens: {
        Row: {
          action: string
          booking_id: string
          created_at: string | null
          expires_at: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          booking_id: string
          created_at?: string | null
          expires_at?: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          action?: string
          booking_id?: string
          created_at?: string | null
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_action_tokens_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          address: string
          city: string | null
          created_at: string
          distance: number | null
          email: string | null
          id: string
          name: string
          notes: string | null
          phone: string
          photo_urls: Json | null
          pickup_fee: number | null
          pincode: string | null
          preferred_date: string
          preferred_time: string
          scrap_items: NonNullable<Json>
          state: string | null
          status: string
          total_estimate: number | null
        }
        ComputedFields: never
        Insert: {
          address: string
          city?: string | null
          created_at?: string
          distance?: number | null
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          phone: string
          photo_urls?: Json | null
          pickup_fee?: number | null
          pincode?: string | null
          preferred_date: string
          preferred_time: string
          scrap_items?: NonNullable<Json>
          state?: string | null
          status?: string
          total_estimate?: number | null
        }
        Update: {
          address?: string
          city?: string | null
          created_at?: string
          distance?: number | null
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string
          photo_urls?: Json | null
          pickup_fee?: number | null
          pincode?: string | null
          preferred_date?: string
          preferred_time?: string
          scrap_items?: NonNullable<Json>
          state?: string | null
          status?: string
          total_estimate?: number | null
        }
        Relationships: []
      }
      business_enquiries: {
        Row: {
          company: string
          consent_at: string
          consent_version: string
          created_at: string
          details: NonNullable<Json>
          division: string
          email: string
          id: string
          name: string
          phone: string
          reference: string
          request_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company?: string
          consent_at?: string
          consent_version?: string
          created_at?: string
          details: NonNullable<Json>
          division: string
          email?: string
          id?: string
          name: string
          phone: string
          reference?: string
          request_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          company?: string
          consent_at?: string
          consent_version?: string
          created_at?: string
          details?: NonNullable<Json>
          division?: string
          email?: string
          id?: string
          name?: string
          phone?: string
          reference?: string
          request_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      business_enquiry_history: {
        Row: {
          actor_id: string | null
          created_at: string
          enquiry_id: string
          id: string
          new_status: string
          old_status: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          enquiry_id: string
          id?: string
          new_status: string
          old_status: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          enquiry_id?: string
          id?: string
          new_status?: string
          old_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_enquiry_history_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "business_enquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      business_enquiry_requests: {
        Row: {
          created_at: string
          payload: NonNullable<Json>
          request_id: string
          sender_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          payload: NonNullable<Json>
          request_id: string
          sender_hash: string
        }
        Update: {
          created_at?: string
          payload?: NonNullable<Json>
          request_id?: string
          sender_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_enquiry_requests_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: true
            referencedRelation: "business_enquiries"
            referencedColumns: ["request_id"]
          },
        ]
      }
      festival_settings: {
        Row: {
          created_at: string
          forced_festival_id: string | null
          id: number
          mode: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          forced_festival_id?: string | null
          id?: number
          mode?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          forced_festival_id?: string | null
          id?: number
          mode?: string
          updated_at?: string
        }
        Relationships: []
      }
      live_scrap_rates: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          is_active: boolean
          margin_percent: number | null
          market_rate: number | null
          material: string
          rate: number
          sort_order: number
          trend: string
          unit: string
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          margin_percent?: number | null
          market_rate?: number | null
          material: string
          rate: number
          sort_order?: number
          trend?: string
          unit?: string
          updated_at?: string
          updated_by?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          margin_percent?: number | null
          market_rate?: number | null
          material?: string
          rate?: number
          sort_order?: number
          trend?: string
          unit?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      order_tracking_otp: {
        Row: {
          attempts: number
          created_at: string
          expires_at: string
          id: string
          otp_code: string
          phone: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          expires_at?: string
          id?: string
          otp_code: string
          phone: string
          verified_at?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          expires_at?: string
          id?: string
          otp_code?: string
          phone?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      rate_settings: {
        Row: {
          auto_apply: boolean
          id: boolean
          last_run_at: string | null
          target_margin_percent: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_apply?: boolean
          id?: boolean
          last_run_at?: string | null
          target_margin_percent?: number
          updated_at?: string
        }
        Update: {
          auto_apply?: boolean
          id?: boolean
          last_run_at?: string | null
          target_margin_percent?: number
          updated_at?: string
        }
        Relationships: []
      }
      rate_suggestions: {
        Row: {
          batch_id: string
          category: string
          created_at: string
          current_rate: number | null
          id: string
          margin_percent: number
          market_rate: number
          material: string
          reasoning: string | null
          reviewed_at: string | null
          status: string
          suggested_rate: number
          unit: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          category: string
          created_at?: string
          current_rate?: number | null
          id?: string
          margin_percent: number
          market_rate: number
          material: string
          reasoning?: string | null
          reviewed_at?: string | null
          status?: string
          suggested_rate: number
          unit?: string
        }
        Update: {
          batch_id?: string
          category?: string
          created_at?: string
          current_rate?: number | null
          id?: string
          margin_percent?: number
          market_rate?: number
          material?: string
          reasoning?: string | null
          reviewed_at?: string | null
          status?: string
          suggested_rate?: number
          unit?: string
        }
        Relationships: []
      }
      scrap_rate_history: {
        Row: {
          id: string
          item_name: string
          rate: number
          recorded_at: string
          unit: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          item_name: string
          rate: number
          recorded_at?: string
          unit: string
        }
        Update: {
          id?: string
          item_name?: string
          rate?: number
          recorded_at?: string
          unit?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          features: NonNullable<Json>
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          features?: NonNullable<Json>
          id?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          features?: NonNullable<Json>
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      upload_rate_limits: {
        Row: {
          created_at: string
          id: string
          ip_address: string
          session_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_address: string
          session_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string
          session_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      cleanup_expired_otps: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_rate_limits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { user_id: string }; Returns: boolean }
      submit_business_enquiry: {
        Args: { p_payload: Json; p_request_id: string; p_sender_hash: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
