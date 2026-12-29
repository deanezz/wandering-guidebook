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
      activities: {
        Row: {
          advance_booking: string
          area: string
          booking_provider: string
          booking_url: string
          category: string
          cover_image: string
          created_at: string
          currency: string
          description: string
          destination_id: string
          duration: string
          estimated_price: number | null
          id: string
          name: string
          owner_id: string
          pass_name: string
          personal_experience: string
          personal_rating: number | null
          premium_only: boolean
          price_estimated: boolean
          published: boolean
          source: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          advance_booking?: string
          area?: string
          booking_provider?: string
          booking_url?: string
          category?: string
          cover_image?: string
          created_at?: string
          currency?: string
          description?: string
          destination_id: string
          duration?: string
          estimated_price?: number | null
          id?: string
          name: string
          owner_id: string
          pass_name?: string
          personal_experience?: string
          personal_rating?: number | null
          premium_only?: boolean
          price_estimated?: boolean
          published?: boolean
          source?: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          advance_booking?: string
          area?: string
          booking_provider?: string
          booking_url?: string
          category?: string
          cover_image?: string
          created_at?: string
          currency?: string
          description?: string
          destination_id?: string
          duration?: string
          estimated_price?: number | null
          id?: string
          name?: string
          owner_id?: string
          pass_name?: string
          personal_experience?: string
          personal_rating?: number | null
          premium_only?: boolean
          price_estimated?: boolean
          published?: boolean
          source?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activities_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
      }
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
          address: string
          area: string
          booking_url: string
          category: string
          city: string
          country: string
          cover_image: string
          created_at: string
          currency: string
          destination_id: string | null
          details: NonNullable<Json>
          experience: string
          id: string
          is_free: boolean
          kind: string
          latitude: number | null
          longitude: number | null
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
          verified_at: string | null
          website: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          area?: string
          booking_url?: string
          category?: string
          city?: string
          country?: string
          cover_image?: string
          created_at?: string
          currency?: string
          destination_id?: string | null
          details?: NonNullable<Json>
          experience?: string
          id?: string
          is_free?: boolean
          kind: string
          latitude?: number | null
          longitude?: number | null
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
          verified_at?: string | null
          website?: string
        }
        Update: {
          address?: string
          area?: string
          booking_url?: string
          category?: string
          city?: string
          country?: string
          cover_image?: string
          created_at?: string
          currency?: string
          destination_id?: string | null
          details?: NonNullable<Json>
          experience?: string
          id?: string
          is_free?: boolean
          kind?: string
          latitude?: number | null
          longitude?: number | null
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
          verified_at?: string | null
          website?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_picks_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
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
      itineraries: {
        Row: {
          cover_image: string
          created_at: string
          currency: string
          description: string
          destination_id: string
          duration_days: number
          estimated_budget: number | null
          id: string
          premium_only: boolean
          published: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cover_image?: string
          created_at?: string
          currency?: string
          description?: string
          destination_id: string
          duration_days?: number
          estimated_budget?: number | null
          id?: string
          premium_only?: boolean
          published?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          cover_image?: string
          created_at?: string
          currency?: string
          description?: string
          destination_id?: string
          duration_days?: number
          estimated_budget?: number | null
          id?: string
          premium_only?: boolean
          published?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "itineraries_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
      }
      itinerary_items: {
        Row: {
          activity_id: string | null
          created_at: string
          day_number: number
          description: string
          display_order: number
          id: string
          itinerary_id: string
          place_id: string | null
          start_time: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_id?: string | null
          created_at?: string
          day_number?: number
          description?: string
          display_order?: number
          id?: string
          itinerary_id: string
          place_id?: string | null
          start_time?: string | null
          updated_at?: string
        }
        Update: {
          activity_id?: string | null
          created_at?: string
          day_number?: number
          description?: string
          display_order?: number
          id?: string
          itinerary_id?: string
          place_id?: string | null
          start_time?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "itinerary_items_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "itinerary_items_itinerary_id_fkey"
            columns: ["itinerary_id"]
            isOneToOne: false
            referencedRelation: "itineraries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "itinerary_items_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "club_picks"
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
      media_assets: {
        Row: {
          alt_text: string
          created_at: string
          destination_id: string | null
          id: string
          media_type: string
          owner_id: string
          path: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string
          created_at?: string
          destination_id?: string | null
          id?: string
          media_type?: string
          owner_id: string
          path: string
          title?: string
          updated_at?: string
        }
        Update: {
          alt_text?: string
          created_at?: string
          destination_id?: string | null
          id?: string
          media_type?: string
          owner_id?: string
          path?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          currency: string
          discount_minor: number | null
          environment: string
          id: string
          invoice_number: string
          kind: string
          paddle_customer_id: string
          paddle_transaction_id: string
          paid_at: string | null
          plan: string
          status: string
          subtotal_minor: number | null
          tax_minor: number | null
          total_minor: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          discount_minor?: number | null
          environment: string
          id?: string
          invoice_number?: string
          kind?: string
          paddle_customer_id?: string
          paddle_transaction_id: string
          paid_at?: string | null
          plan: string
          status?: string
          subtotal_minor?: number | null
          tax_minor?: number | null
          total_minor?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          discount_minor?: number | null
          environment?: string
          id?: string
          invoice_number?: string
          kind?: string
          paddle_customer_id?: string
          paddle_transaction_id?: string
          paid_at?: string | null
          plan?: string
          status?: string
          subtotal_minor?: number | null
          tax_minor?: number | null
          total_minor?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_path: string
          created_at: string
          display_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string
          created_at?: string
          display_name?: string
          id: string
          updated_at?: string
        }
        Update: {
          avatar_path?: string
          created_at?: string
          display_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      saved_items: {
        Row: {
          created_at: string
          id: string
          item_id: string
          item_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          item_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          item_type?: string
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
      travel_deals: {
        Row: {
          booking_url: string
          category: string
          cover_image: string
          created_at: string
          currency: string
          current_price: number | null
          description: string
          destination_id: string | null
          discount_percent: number | null
          id: string
          last_verified: string | null
          original_price: number | null
          premium_only: boolean
          provider: string
          published: boolean
          title: string
          updated_at: string
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          booking_url?: string
          category?: string
          cover_image?: string
          created_at?: string
          currency?: string
          current_price?: number | null
          description?: string
          destination_id?: string | null
          discount_percent?: never
          id?: string
          last_verified?: string | null
          original_price?: number | null
          premium_only?: boolean
          provider?: string
          published?: boolean
          title: string
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          booking_url?: string
          category?: string
          cover_image?: string
          created_at?: string
          currency?: string
          current_price?: number | null
          description?: string
          destination_id?: string | null
          discount_percent?: never
          id?: string
          last_verified?: string | null
          original_price?: number | null
          premium_only?: boolean
          provider?: string
          published?: boolean
          title?: string
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "travel_deals_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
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
          author: string
          category: string
          content: string
          country: string
          cover_path: string
          created_at: string
          destination: string
          destination_id: string | null
          excerpt: string
          has_booking_details: boolean
          id: string
          kind: string
          media: NonNullable<Json>
          owner_id: string
          personal_rating: number | null
          premium_sections: string[]
          region: string
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          category?: string
          content?: string
          country?: string
          cover_path?: string
          created_at?: string
          destination?: string
          destination_id?: string | null
          excerpt?: string
          has_booking_details?: boolean
          id?: string
          kind?: string
          media?: NonNullable<Json>
          owner_id: string
          personal_rating?: number | null
          premium_sections?: string[]
          region?: string
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          category?: string
          content?: string
          country?: string
          cover_path?: string
          created_at?: string
          destination?: string
          destination_id?: string | null
          excerpt?: string
          has_booking_details?: boolean
          id?: string
          kind?: string
          media?: NonNullable<Json>
          owner_id?: string
          personal_rating?: number | null
          premium_sections?: string[]
          region?: string
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "travel_posts_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_bookings: {
        Row: {
          booking_date: string | null
          created_at: string
          created_by: string
          id: string
          link: string
          notes: string
          provider: string
          reference: string
          status: string
          trip_id: string
          type: string
          updated_at: string
          updated_by: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          booking_date?: string | null
          created_at?: string
          created_by: string
          id?: string
          link?: string
          notes?: string
          provider?: string
          reference?: string
          status?: string
          trip_id: string
          type: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          booking_date?: string | null
          created_at?: string
          created_by?: string
          id?: string
          link?: string
          notes?: string
          provider?: string
          reference?: string
          status?: string
          trip_id?: string
          type?: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "trip_bookings_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_documents: {
        Row: {
          created_at: string
          id: string
          mime_type: string
          name: string
          path: string
          size_bytes: number
          trip_id: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mime_type: string
          name: string
          path: string
          size_bytes: number
          trip_id: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          id?: string
          mime_type?: string
          name?: string
          path?: string
          size_bytes?: number
          trip_id?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_documents_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_expenses: {
        Row: {
          amount_minor: number
          created_at: string
          created_by: string
          description: string
          id: string
          paid_by: string
          spent_on: string | null
          split_between: string[]
          trip_id: string
          updated_at: string
          updated_by: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          created_at?: string
          created_by: string
          description: string
          id?: string
          paid_by: string
          spent_on?: string | null
          split_between: string[]
          trip_id: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          amount_minor?: number
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          paid_by?: string
          spent_on?: string | null
          split_between?: string[]
          trip_id?: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "trip_expenses_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_invites: {
        Row: {
          created_at: string
          created_by: string
          expires_at: string
          id: string
          role: string
          token_hash: string
          trip_id: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          expires_at: string
          id?: string
          role: string
          token_hash: string
          trip_id: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          role?: string
          token_hash?: string
          trip_id?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trip_invites_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_items: {
        Row: {
          created_at: string
          created_by: string
          day: string | null
          done: boolean
          id: string
          kind: string
          link: string
          location: string
          notes: string
          position: number
          start_time: string | null
          title: string
          trip_id: string
          updated_at: string
          updated_by: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          day?: string | null
          done?: boolean
          id?: string
          kind: string
          link?: string
          location?: string
          notes?: string
          position?: number
          start_time?: string | null
          title: string
          trip_id: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          created_at?: string
          created_by?: string
          day?: string | null
          done?: boolean
          id?: string
          kind?: string
          link?: string
          location?: string
          notes?: string
          position?: number
          start_time?: string | null
          title?: string
          trip_id?: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "trip_items_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_members: {
        Row: {
          display_name: string
          joined_at: string
          role: string
          trip_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          display_name?: string
          joined_at?: string
          role: string
          trip_id: string
          user_id: string
        }
        Update: {
          display_name?: string
          joined_at?: string
          role?: string
          trip_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_members_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trips: {
        Row: {
          created_at: string
          currency: string
          destination: string
          end_date: string | null
          id: string
          name: string
          notes: string
          owner_id: string
          start_date: string | null
          updated_at: string
          updated_by: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          destination?: string
          end_date?: string | null
          id?: string
          name: string
          notes?: string
          owner_id: string
          start_date?: string | null
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          created_at?: string
          currency?: string
          destination?: string
          end_date?: string | null
          id?: string
          name?: string
          notes?: string
          owner_id?: string
          start_date?: string | null
          updated_at?: string
          updated_by?: string | null
          version?: number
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
      destination_research_entries: {
        Row: {
          area: string
          category: string
          checked_at: string
          confidence: string
          created_at: string
          created_by: string | null
          currency: string | null
          details: string
          destination_id: string
          id: string
          price_context: string
          price_max: number | null
          price_min: number | null
          price_unit: string
          status: string
          subtype: string
          summary: string
          title: string
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          area?: string
          category: string
          checked_at?: string
          confidence: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          details?: string
          destination_id: string
          id?: string
          price_context?: string
          price_max?: number | null
          price_min?: number | null
          price_unit?: string
          status?: string
          subtype?: string
          summary?: string
          title: string
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          area?: string
          category?: string
          checked_at?: string
          confidence?: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          details?: string
          destination_id?: string
          id?: string
          price_context?: string
          price_max?: number | null
          price_min?: number | null
          price_unit?: string
          status?: string
          subtype?: string
          summary?: string
          title?: string
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "destination_research_entries_destination_id_fkey"
            columns: ["destination_id"]
            isOneToOne: false
            referencedRelation: "destinations"
            referencedColumns: ["id"]
          },
        ]
      }
      destination_research_sources: {
        Row: {
          checked_at: string
          created_at: string
          entry_id: string
          id: string
          label: string
          note: string
          source_type: string
          url: string
        }
        Insert: {
          checked_at?: string
          created_at?: string
          entry_id: string
          id?: string
          label: string
          note?: string
          source_type: string
          url: string
        }
        Update: {
          checked_at?: string
          created_at?: string
          entry_id?: string
          id?: string
          label?: string
          note?: string
          source_type?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "destination_research_sources_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "destination_research_entries"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_trip_invite: { Args: { _token: string }; Returns: string }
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
      create_trip_invite: {
        Args: { _role: string; _trip: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      trip_member_name: { Args: { _uid: string }; Returns: string }
      user_editable_trip_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      user_owned_trip_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      user_trip_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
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
