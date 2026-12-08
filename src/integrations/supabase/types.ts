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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      blog_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      blogs: {
        Row: {
          author_id: string | null
          category_id: string | null
          content: string
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          meta_description: string | null
          meta_keywords: string[] | null
          meta_title: string | null
          published_at: string | null
          reading_time_minutes: number | null
          slug: string
          status: string
          tags: string[] | null
          title: string
          updated_at: string
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          category_id?: string | null
          content: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          meta_description?: string | null
          meta_keywords?: string[] | null
          meta_title?: string | null
          published_at?: string | null
          reading_time_minutes?: number | null
          slug: string
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
          views_count?: number | null
        }
        Update: {
          author_id?: string | null
          category_id?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          meta_description?: string | null
          meta_keywords?: string[] | null
          meta_title?: string | null
          published_at?: string | null
          reading_time_minutes?: number | null
          slug?: string
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          views_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "blogs_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_analytics: {
        Row: {
          created_at: string
          detected_area: string | null
          detected_location: string | null
          event_type: string
          id: string
          is_urgent: boolean | null
          lawyer_id: string | null
          user_query: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detected_area?: string | null
          detected_location?: string | null
          event_type: string
          id?: string
          is_urgent?: boolean | null
          lawyer_id?: string | null
          user_query?: string | null
        }
        Update: {
          created_at?: string
          detected_area?: string | null
          detected_location?: string | null
          event_type?: string
          id?: string
          is_urgent?: boolean | null
          lawyer_id?: string | null
          user_query?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_analytics_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_feedback: {
        Row: {
          chat_mode: string | null
          content_excerpt: string | null
          created_at: string
          id: string
          message_client_id: string | null
          persona: string | null
          rating: string
          session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          chat_mode?: string | null
          content_excerpt?: string | null
          created_at?: string
          id?: string
          message_client_id?: string | null
          persona?: string | null
          rating: string
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          chat_mode?: string | null
          content_excerpt?: string | null
          created_at?: string
          id?: string
          message_client_id?: string | null
          persona?: string | null
          rating?: string
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_feedback_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          metadata: Json | null
          role: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role: string
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_sessions: {
        Row: {
          created_at: string
          id: string
          mode: string | null
          persona: string
          session_id: string | null
          title: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mode?: string | null
          persona?: string
          session_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          mode?: string | null
          persona?: string
          session_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      contacts: {
        Row: {
          admin_notes: string | null
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          replied_at: string | null
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          replied_at?: string | null
          status?: string
          subject?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          replied_at?: string | null
          status?: string
          subject?: string
        }
        Relationships: []
      }
      document_generations: {
        Row: {
          document_type: string
          downloaded: boolean | null
          generated_at: string
          id: string
          inputs: Json | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          document_type: string
          downloaded?: boolean | null
          generated_at?: string
          id?: string
          inputs?: Json | null
          user_id?: string | null
        }
        Update: {
          document_type?: string
          downloaded?: boolean | null
          generated_at?: string
          id?: string
          inputs?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      lawyer_leads: {
        Row: {
          city: string | null
          contacted_at: string | null
          created_at: string
          id: string
          issue_summary: string
          lawyer_id: string
          lawyer_notes: string | null
          legal_area: string | null
          requester_email: string | null
          requester_name: string
          requester_phone: string
          source_query: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          contacted_at?: string | null
          created_at?: string
          id?: string
          issue_summary: string
          lawyer_id: string
          lawyer_notes?: string | null
          legal_area?: string | null
          requester_email?: string | null
          requester_name: string
          requester_phone: string
          source_query?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          city?: string | null
          contacted_at?: string | null
          created_at?: string
          id?: string
          issue_summary?: string
          lawyer_id?: string
          lawyer_notes?: string | null
          legal_area?: string | null
          requester_email?: string | null
          requester_name?: string
          requester_phone?: string
          source_query?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_leads_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_profiles: {
        Row: {
          approved_at: string | null
          created_at: string
          custom_accent_color: string | null
          hero_image_url: string | null
          id: string
          lawyer_id: string | null
          logo_url: string | null
          office_address: string | null
          registration_id: string | null
          slug: string
          social_links: Json | null
          subdomain_claimed_at: string | null
          subdomain_plan: string
          subdomain_status: string
          tagline: string | null
          updated_at: string
          whatsapp_number: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          created_at?: string
          custom_accent_color?: string | null
          hero_image_url?: string | null
          id?: string
          lawyer_id?: string | null
          logo_url?: string | null
          office_address?: string | null
          registration_id?: string | null
          slug: string
          social_links?: Json | null
          subdomain_claimed_at?: string | null
          subdomain_plan?: string
          subdomain_status?: string
          tagline?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Update: {
          approved_at?: string | null
          created_at?: string
          custom_accent_color?: string | null
          hero_image_url?: string | null
          id?: string
          lawyer_id?: string | null
          logo_url?: string | null
          office_address?: string | null
          registration_id?: string | null
          slug?: string
          social_links?: Json | null
          subdomain_claimed_at?: string | null
          subdomain_plan?: string
          subdomain_status?: string
          tagline?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_profiles_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_profiles_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "lawyer_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_registrations: {
        Row: {
          bar_council_number: string
          bio: string | null
          certificate_url: string | null
          city: string
          consultation_fee: number | null
          court_levels: Json | null
          email: string
          experience_years: number
          id: string
          is_premium: boolean | null
          languages: Json | null
          name: string
          office_address: string | null
          phone: string
          premium_end_date: string | null
          premium_plan: string | null
          premium_start_date: string | null
          profile_photo_url: string | null
          rejection_reason: string | null
          sanad_url: string | null
          specializations: NonNullable<Json>
          state: string
          state_bar_council: string | null
          status: string
          submitted_at: string
          user_id: string | null
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          bar_council_number: string
          bio?: string | null
          certificate_url?: string | null
          city: string
          consultation_fee?: number | null
          court_levels?: Json | null
          email: string
          experience_years?: number
          id?: string
          is_premium?: boolean | null
          languages?: Json | null
          name: string
          office_address?: string | null
          phone: string
          premium_end_date?: string | null
          premium_plan?: string | null
          premium_start_date?: string | null
          profile_photo_url?: string | null
          rejection_reason?: string | null
          sanad_url?: string | null
          specializations?: NonNullable<Json>
          state: string
          state_bar_council?: string | null
          status?: string
          submitted_at?: string
          user_id?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          bar_council_number?: string
          bio?: string | null
          certificate_url?: string | null
          city?: string
          consultation_fee?: number | null
          court_levels?: Json | null
          email?: string
          experience_years?: number
          id?: string
          is_premium?: boolean | null
          languages?: Json | null
          name?: string
          office_address?: string | null
          phone?: string
          premium_end_date?: string | null
          premium_plan?: string | null
          premium_start_date?: string | null
          profile_photo_url?: string | null
          rejection_reason?: string | null
          sanad_url?: string | null
          specializations?: NonNullable<Json>
          state?: string
          state_bar_council?: string | null
          status?: string
          submitted_at?: string
          user_id?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      lawyers: {
        Row: {
          ai_referrals: number
          bar_council_id: string | null
          bio: string | null
          city: string
          consultation_fee: number
          contact_clicks: number
          court_levels: string[] | null
          created_at: string
          email: string | null
          experience_years: number
          id: string
          is_active: boolean
          is_mentor: boolean
          is_premium: boolean
          is_verified: boolean
          languages: string[] | null
          latitude: number | null
          longitude: number | null
          name: string
          office_address: string | null
          phone: string | null
          practice_areas: string | null
          premium_end_date: string | null
          premium_plan: string | null
          premium_start_date: string | null
          priority_order: number
          profile_image: string | null
          profile_views: number
          specializations: string[]
          state: string
          state_bar_council: string | null
          updated_at: string
          user_id: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          ai_referrals?: number
          bar_council_id?: string | null
          bio?: string | null
          city: string
          consultation_fee?: number
          contact_clicks?: number
          court_levels?: string[] | null
          created_at?: string
          email?: string | null
          experience_years?: number
          id?: string
          is_active?: boolean
          is_mentor?: boolean
          is_premium?: boolean
          is_verified?: boolean
          languages?: string[] | null
          latitude?: number | null
          longitude?: number | null
          name: string
          office_address?: string | null
          phone?: string | null
          practice_areas?: string | null
          premium_end_date?: string | null
          premium_plan?: string | null
          premium_start_date?: string | null
          priority_order?: number
          profile_image?: string | null
          profile_views?: number
          specializations?: string[]
          state: string
          state_bar_council?: string | null
          updated_at?: string
          user_id?: string | null
          whatsapp?: string | null
        }
        Update: {
          ai_referrals?: number
          bar_council_id?: string | null
          bio?: string | null
          city?: string
          consultation_fee?: number
          contact_clicks?: number
          court_levels?: string[] | null
          created_at?: string
          email?: string | null
          experience_years?: number
          id?: string
          is_active?: boolean
          is_mentor?: boolean
          is_premium?: boolean
          is_verified?: boolean
          languages?: string[] | null
          latitude?: number | null
          longitude?: number | null
          name?: string
          office_address?: string | null
          phone?: string | null
          practice_areas?: string | null
          premium_end_date?: string | null
          premium_plan?: string | null
          premium_start_date?: string | null
          priority_order?: number
          profile_image?: string | null
          profile_views?: number
          specializations?: string[]
          state?: string
          state_bar_council?: string | null
          updated_at?: string
          user_id?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_paise: number
          created_at: string
          currency: string
          id: string
          lawyer_id: string | null
          metadata: Json | null
          method: string
          notes: string | null
          payer_email: string | null
          payer_name: string | null
          payer_phone: string | null
          product_slug: string
          product_type: string
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          razorpay_signature: string | null
          status: string
          updated_at: string
          upi_utr: string | null
          upi_vpa: string | null
          user_id: string | null
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount_paise: number
          created_at?: string
          currency?: string
          id?: string
          lawyer_id?: string | null
          metadata?: Json | null
          method: string
          notes?: string | null
          payer_email?: string | null
          payer_name?: string | null
          payer_phone?: string | null
          product_slug: string
          product_type: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          status?: string
          updated_at?: string
          upi_utr?: string | null
          upi_vpa?: string | null
          user_id?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          amount_paise?: number
          created_at?: string
          currency?: string
          id?: string
          lawyer_id?: string | null
          metadata?: Json | null
          method?: string
          notes?: string | null
          payer_email?: string | null
          payer_name?: string | null
          payer_phone?: string | null
          product_slug?: string
          product_type?: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          status?: string
          updated_at?: string
          upi_utr?: string | null
          upi_vpa?: string | null
          user_id?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_product_slug_fkey"
            columns: ["product_slug"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["slug"]
          },
        ]
      }
      products: {
        Row: {
          amount_paise: number
          created_at: string
          description: string | null
          duration_days: number | null
          id: string
          is_active: boolean
          name: string
          product_type: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_paise: number
          created_at?: string
          description?: string | null
          duration_days?: number | null
          id?: string
          is_active?: boolean
          name: string
          product_type: string
          slug: string
          updated_at?: string
        }
        Update: {
          amount_paise?: number
          created_at?: string
          description?: string | null
          duration_days?: number | null
          id?: string
          is_active?: boolean
          name?: string
          product_type?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      subdomain_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          lawyer_profile_id: string | null
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          lawyer_profile_id?: string | null
          slug: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          lawyer_profile_id?: string | null
          slug?: string
        }
        Relationships: []
      }
      subdomain_inquiries: {
        Row: {
          case_value_inr: number | null
          client_email_sent_at: string | null
          client_email_status: string | null
          created_at: string
          email_sent_at: string | null
          email_status: string | null
          id: string
          inquiry_text: string | null
          is_read: boolean
          lawyer_id: string | null
          lawyer_notes: string | null
          lawyer_profile_id: string | null
          notification_error: string | null
          read_at: string | null
          slug: string
          status: string
          status_updated_at: string | null
          visitor_email: string | null
          visitor_name: string
          visitor_phone: string | null
          whatsapp_sent_at: string | null
          whatsapp_status: string | null
        }
        ComputedFields: never
        Insert: {
          case_value_inr?: number | null
          client_email_sent_at?: string | null
          client_email_status?: string | null
          created_at?: string
          email_sent_at?: string | null
          email_status?: string | null
          id?: string
          inquiry_text?: string | null
          is_read?: boolean
          lawyer_id?: string | null
          lawyer_notes?: string | null
          lawyer_profile_id?: string | null
          notification_error?: string | null
          read_at?: string | null
          slug: string
          status?: string
          status_updated_at?: string | null
          visitor_email?: string | null
          visitor_name: string
          visitor_phone?: string | null
          whatsapp_sent_at?: string | null
          whatsapp_status?: string | null
        }
        Update: {
          case_value_inr?: number | null
          client_email_sent_at?: string | null
          client_email_status?: string | null
          created_at?: string
          email_sent_at?: string | null
          email_status?: string | null
          id?: string
          inquiry_text?: string | null
          is_read?: boolean
          lawyer_id?: string | null
          lawyer_notes?: string | null
          lawyer_profile_id?: string | null
          notification_error?: string | null
          read_at?: string | null
          slug?: string
          status?: string
          status_updated_at?: string | null
          visitor_email?: string | null
          visitor_name?: string
          visitor_phone?: string | null
          whatsapp_sent_at?: string | null
          whatsapp_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subdomain_inquiries_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subdomain_inquiries_lawyer_profile_id_fkey"
            columns: ["lawyer_profile_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tool_usage: {
        Row: {
          created_at: string
          id: string
          inputs: Json | null
          session_id: string | null
          tool_name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inputs?: Json | null
          session_id?: string | null
          tool_name: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          inputs?: Json | null
          session_id?: string | null
          tool_name?: string
          user_id?: string | null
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
          role?: Database["public"]["Enums"]["app_role"]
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
      claim_lawyer_identity: {
        Args: Record<PropertyKey, never>
        Returns: {
          lawyer_id: string
          registration_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "editor" | "user"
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
      app_role: ["admin", "editor", "user"],
    },
  },
} as const
