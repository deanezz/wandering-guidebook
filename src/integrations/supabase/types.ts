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
      club_countries: {
        Row: {
          best_time: string
          cities: string[]
          continent: string
          country_code: string
          cover_image: string
          created_at: string
          flag: string
          id: string
          name: string
          overview: string
          published: boolean
          slug: string
          styles: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          best_time?: string
          cities?: string[]
          continent?: string
          country_code?: string
          cover_image?: string
          created_at?: string
          flag?: string
          id?: string
          name: string
          overview?: string
          published?: boolean
          slug: string
          styles?: string[]
          updated_at?: string
        }
        Update: {
          best_time?: string
          cities?: string[]
          continent?: string
          country_code?: string
          cover_image?: string
          created_at?: string
          flag?: string
          id?: string
          name?: string
          overview?: string
          published?: boolean
          slug?: string
          styles?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      club_picks: {
        Row: {
          area: string
          booking_url: string
          category: string
          city: string
          country: string
          created_at: string
          currency: string
          details: NonNullable<Json>
          experience: string
          id: string
          is_free: boolean
          kind: string
          name: string
          owner_id: string
          price: number | null
          price_estimated: boolean
          provider: string
          published: boolean
          rating: number | null
          source: string
          summary: string
          tags: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area?: string
          booking_url?: string
          category?: string
          city?: string
          country?: string
          created_at?: string
          currency?: string
          details?: NonNullable<Json>
          experience?: string
          id?: string
          is_free?: boolean
          kind: string
          name: string
          owner_id: string
          price?: number | null
          price_estimated?: boolean
          provider?: string
          published?: boolean
          rating?: number | null
          source?: string
          summary?: string
          tags?: string[]
          updated_at?: string
        }
        Update: {
          area?: string
          booking_url?: string
          category?: string
          city?: string
          country?: string
          created_at?: string
          currency?: string
          details?: NonNullable<Json>
          experience?: string
          id?: string
          is_free?: boolean
          kind?: string
          name?: string
          owner_id?: string
          price?: number | null
          price_estimated?: boolean
          provider?: string
          published?: boolean
          rating?: number | null
          source?: string
          summary?: string
          tags?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      destinations: {
        Row: {
          average_daily_budget: number | null
          best_time_to_visit: string
          country_id: string
          cover_image: string
          created_at: string
          currency: string
          description: string
          destination_type: string
          id: string
          name: string
          published: boolean
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          average_daily_budget?: number | null
          best_time_to_visit?: string
          country_id: string
          cover_image?: string
          created_at?: string
          currency?: string
          description?: string
          destination_type?: string
          id?: string
          name: string
          published?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          average_daily_budget?: number | null
          best_time_to_visit?: string
          country_id?: string
          cover_image?: string
          created_at?: string
          currency?: string
          description?: string
          destination_type?: string
          id?: string
          name?: string
          published?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "destinations_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "club_countries"
            referencedColumns: ["id"]
          },
        ]
      }
      lifetime_memberships: {
        Row: {
          created_at: string
          environment: string
          id: string
          paddle_customer_id: string
          paddle_transaction_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          environment: string
          id?: string
          paddle_customer_id?: string
          paddle_transaction_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          environment?: string
          id?: string
          paddle_customer_id?: string
          paddle_transaction_id?: string
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          paddle_customer_id: string
          paddle_subscription_id: string
          price_id: string
          product_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          paddle_customer_id: string
          paddle_subscription_id: string
          price_id: string
          product_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          paddle_customer_id?: string
          paddle_subscription_id?: string
          price_id?: string
          product_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      travel_post_booking_details: {
        Row: {
          details: string
          food: string
          itinerary: string
          nightlife: string
          owner_id: string
          post_id: string
          sections: NonNullable<Json>
          stays: string
          tickets: string
          tips: string
          transport: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          details?: string
          food?: string
          itinerary?: string
          nightlife?: string
          owner_id: string
          post_id: string
          sections?: NonNullable<Json>
          stays?: string
          tickets?: string
          tips?: string
          transport?: string
          updated_at?: string
        }
        Update: {
          details?: string
          food?: string
          itinerary?: string
          nightlife?: string
          owner_id?: string
          post_id?: string
          sections?: NonNullable<Json>
          stays?: string
          tickets?: string
          tips?: string
          transport?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "travel_post_booking_details_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "travel_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      travel_posts: {
        Row: {
          category: string
          content: string
          country: string
          cover_path: string
          created_at: string
          destination: string
          excerpt: string
          has_booking_details: boolean
          id: string
          media: NonNullable<Json>
          owner_id: string
          premium_sections: string[]
          region: string
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content?: string
          country?: string
          cover_path?: string
          created_at?: string
          destination?: string
          excerpt?: string
          has_booking_details?: boolean
          id?: string
          media?: NonNullable<Json>
          owner_id: string
          premium_sections?: string[]
          region?: string
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          country?: string
          cover_path?: string
          created_at?: string
          destination?: string
          excerpt?: string
          has_booking_details?: boolean
          id?: string
          media?: NonNullable<Json>
          owner_id?: string
          premium_sections?: string[]
          region?: string
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      club_pick_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          city: string
          country: string
          kind: string
          picks: number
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
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
