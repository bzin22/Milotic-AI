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
      ad_variants: {
        Row: {
          background_color: string
          body_text: string
          cover_asset_id: string | null
          created_at: string | null
          cta: string
          font_color: string
          headline: string
          id: string
          image_description: string
          image_url: string
          performance: Json | null
          priority: number | null
          product_id: string
          rationale: string
          scheduled_for: string | null
          status: string
          store_brand_id: string
          triggers: Json | null
          updated_at: string | null
        }
        Insert: {
          background_color: string
          body_text: string
          cover_asset_id?: string | null
          created_at?: string | null
          cta: string
          font_color: string
          headline: string
          id?: string
          image_description: string
          image_url: string
          performance?: Json | null
          priority?: number | null
          product_id: string
          rationale: string
          scheduled_for?: string | null
          status: string
          store_brand_id: string
          triggers?: Json | null
          updated_at?: string | null
        }
        Update: {
          background_color?: string
          body_text?: string
          cover_asset_id?: string | null
          created_at?: string | null
          cta?: string
          font_color?: string
          headline?: string
          id?: string
          image_description?: string
          image_url?: string
          performance?: Json | null
          priority?: number | null
          product_id?: string
          rationale?: string
          scheduled_for?: string | null
          status?: string
          store_brand_id?: string
          triggers?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_variants_cover_asset_id_fkey"
            columns: ["cover_asset_id"]
            isOneToOne: false
            referencedRelation: "product_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_variants_store_brand_id_fkey"
            columns: ["store_brand_id"]
            isOneToOne: false
            referencedRelation: "store_brands"
            referencedColumns: ["id"]
          },
        ]
      }
      device_ads: {
        Row: {
          ad_variant_id: string
          created_at: string | null
          deployed_at: string | null
          device_id: string
          face: string | null
          id: string
          is_current: boolean | null
          undeployed_at: string | null
        }
        Insert: {
          ad_variant_id: string
          created_at?: string | null
          deployed_at?: string | null
          device_id: string
          face?: string | null
          id?: string
          is_current?: boolean | null
          undeployed_at?: string | null
        }
        Update: {
          ad_variant_id?: string
          created_at?: string | null
          deployed_at?: string | null
          device_id?: string
          face?: string | null
          id?: string
          is_current?: boolean | null
          undeployed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "device_ads_ad_variant_id_fkey"
            columns: ["ad_variant_id"]
            isOneToOne: false
            referencedRelation: "ad_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_ads_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "device_stats"
            referencedColumns: ["device_id"]
          },
          {
            foreignKeyName: "device_ads_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["id"]
          },
        ]
      }
      devices: {
        Row: {
          config: Json | null
          created_at: string | null
          description: string | null
          device_id: string
          follower_side_name: string | null
          id: string
          is_active: boolean | null
          last_heartbeat: string | null
          leader_side_name: string | null
          location_id: string | null
          name: string
          store_brand_id: string | null
          updated_at: string | null
        }
        Insert: {
          config?: Json | null
          created_at?: string | null
          description?: string | null
          device_id: string
          follower_side_name?: string | null
          id?: string
          is_active?: boolean | null
          last_heartbeat?: string | null
          leader_side_name?: string | null
          location_id?: string | null
          name: string
          store_brand_id?: string | null
          updated_at?: string | null
        }
        Update: {
          config?: Json | null
          created_at?: string | null
          description?: string | null
          device_id?: string
          follower_side_name?: string | null
          id?: string
          is_active?: boolean | null
          last_heartbeat?: string | null
          leader_side_name?: string | null
          location_id?: string | null
          name?: string
          store_brand_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "devices_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "devices_store_brand_id_fkey"
            columns: ["store_brand_id"]
            isOneToOne: false
            referencedRelation: "store_brands"
            referencedColumns: ["id"]
          },
        ]
      }
      engagement_events: {
        Row: {
          ad_variant_id: string | null
          created_at: string | null
          device_id: string
          duration_ms: number | null
          event_type: string
          id: string
          looking_count: number | null
          metadata: Json | null
          person_count: number | null
          recorded_at: string
          session_id: string | null
        }
        Insert: {
          ad_variant_id?: string | null
          created_at?: string | null
          device_id: string
          duration_ms?: number | null
          event_type: string
          id?: string
          looking_count?: number | null
          metadata?: Json | null
          person_count?: number | null
          recorded_at: string
          session_id?: string | null
        }
        Update: {
          ad_variant_id?: string | null
          created_at?: string | null
          device_id?: string
          duration_ms?: number | null
          event_type?: string
          id?: string
          looking_count?: number | null
          metadata?: Json | null
          person_count?: number | null
          recorded_at?: string
          session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "engagement_events_ad_variant_id_fkey"
            columns: ["ad_variant_id"]
            isOneToOne: false
            referencedRelation: "ad_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "engagement_events_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "device_stats"
            referencedColumns: ["device_id"]
          },
          {
            foreignKeyName: "engagement_events_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["id"]
          },
        ]
      }
      location_deployments: {
        Row: {
          ad_variant_id: string
          created_at: string | null
          deployed_at: string | null
          id: string
          is_active: boolean | null
          location_id: string
          performance: Json | null
          undeployed_at: string | null
          updated_at: string | null
        }
        Insert: {
          ad_variant_id: string
          created_at?: string | null
          deployed_at?: string | null
          id?: string
          is_active?: boolean | null
          location_id: string
          performance?: Json | null
          undeployed_at?: string | null
          updated_at?: string | null
        }
        Update: {
          ad_variant_id?: string
          created_at?: string | null
          deployed_at?: string | null
          id?: string
          is_active?: boolean | null
          location_id?: string
          performance?: Json | null
          undeployed_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "location_deployments_ad_variant_id_fkey"
            columns: ["ad_variant_id"]
            isOneToOne: false
            referencedRelation: "ad_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "location_deployments_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      locations: {
        Row: {
          address: string
          created_at: string | null
          display_id: string
          id: string
          is_active: boolean | null
          latitude: number
          longitude: number
          name: string
          store_brand_id: string
          updated_at: string | null
        }
        Insert: {
          address: string
          created_at?: string | null
          display_id: string
          id?: string
          is_active?: boolean | null
          latitude: number
          longitude: number
          name: string
          store_brand_id: string
          updated_at?: string | null
        }
        Update: {
          address?: string
          created_at?: string | null
          display_id?: string
          id?: string
          is_active?: boolean | null
          latitude?: number
          longitude?: number
          name?: string
          store_brand_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "locations_store_brand_id_fkey"
            columns: ["store_brand_id"]
            isOneToOne: false
            referencedRelation: "store_brands"
            referencedColumns: ["id"]
          },
        ]
      }
      nearby_events: {
        Row: {
          created_at: string | null
          description: string | null
          distance_miles: number | null
          ends_at: string | null
          event_type: string
          id: string
          latitude: number
          longitude: number
          source: string | null
          starts_at: string
          title: string
          updated_at: string | null
          venue: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          distance_miles?: number | null
          ends_at?: string | null
          event_type: string
          id?: string
          latitude: number
          longitude: number
          source?: string | null
          starts_at: string
          title: string
          updated_at?: string | null
          venue: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          distance_miles?: number | null
          ends_at?: string | null
          event_type?: string
          id?: string
          latitude?: number
          longitude?: number
          source?: string | null
          starts_at?: string
          title?: string
          updated_at?: string | null
          venue?: string
        }
        Relationships: []
      }
      product_assets: {
        Row: {
          aspect_ratio: string | null
          created_at: string | null
          focal_point_x: number | null
          focal_point_y: number | null
          id: string
          is_primary: boolean | null
          kind: string
          product_id: string
          thumbnail_url: string | null
          updated_at: string | null
          url: string
        }
        Insert: {
          aspect_ratio?: string | null
          created_at?: string | null
          focal_point_x?: number | null
          focal_point_y?: number | null
          id?: string
          is_primary?: boolean | null
          kind: string
          product_id: string
          thumbnail_url?: string | null
          updated_at?: string | null
          url: string
        }
        Update: {
          aspect_ratio?: string | null
          created_at?: string | null
          focal_point_x?: number | null
          focal_point_y?: number | null
          id?: string
          is_primary?: boolean | null
          kind?: string
          product_id?: string
          thumbnail_url?: string | null
          updated_at?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_assets_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: string | null
          created_at: string | null
          description: string
          id: string
          in_stock: boolean | null
          name: string
          price: number
          store_brand_id: string
          tags: string[] | null
          updated_at: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description: string
          id?: string
          in_stock?: boolean | null
          name: string
          price: number
          store_brand_id: string
          tags?: string[] | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string
          id?: string
          in_stock?: boolean | null
          name?: string
          price?: number
          store_brand_id?: string
          tags?: string[] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_store_brand_id_fkey"
            columns: ["store_brand_id"]
            isOneToOne: false
            referencedRelation: "store_brands"
            referencedColumns: ["id"]
          },
        ]
      }
      store_brand_admins: {
        Row: {
          created_at: string | null
          is_primary_owner: boolean | null
          role: string
          store_brand_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          is_primary_owner?: boolean | null
          role: string
          store_brand_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          is_primary_owner?: boolean | null
          role?: string
          store_brand_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_brand_admins_store_brand_id_fkey"
            columns: ["store_brand_id"]
            isOneToOne: false
            referencedRelation: "store_brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_brand_admins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      store_brands: {
        Row: {
          brand_name: string
          created_at: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          owner_id: string | null
          settings: Json | null
          updated_at: string | null
        }
        Insert: {
          brand_name: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          owner_id?: string | null
          settings?: Json | null
          updated_at?: string | null
        }
        Update: {
          brand_name?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          owner_id?: string | null
          settings?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "store_brands_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      style_references: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          image_url: string
          name: string
          store_brand_id: string
          tags: string[] | null
          thumbnail_url: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url: string
          name: string
          store_brand_id: string
          tags?: string[] | null
          thumbnail_url?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string
          name?: string
          store_brand_id?: string
          tags?: string[] | null
          thumbnail_url?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "style_references_store_brand_id_fkey"
            columns: ["store_brand_id"]
            isOneToOne: false
            referencedRelation: "store_brands"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string | null
          email: string
          id: string
          name: string
          role: string
          store_brand_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id: string
          name: string
          role: string
          store_brand_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          name?: string
          role?: string
          store_brand_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_users_store_brand"
            columns: ["store_brand_id"]
            isOneToOne: false
            referencedRelation: "store_brands"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          company: string | null
          created_at: string | null
          email: string
          id: string
          name: string | null
        }
        Insert: {
          company?: string | null
          created_at?: string | null
          email: string
          id?: string
          name?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string | null
          email?: string
          id?: string
          name?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      ad_stats: {
        Row: {
          ad_variant_id: string | null
          avg_duration_ms: number | null
          engagement_rate: number | null
          first_event_at: string | null
          impressions: number | null
          last_event_at: string | null
          total_looking: number | null
          total_persons: number | null
          unique_devices: number | null
          unique_sessions: number | null
        }
        Relationships: [
          {
            foreignKeyName: "engagement_events_ad_variant_id_fkey"
            columns: ["ad_variant_id"]
            isOneToOne: false
            referencedRelation: "ad_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      device_stats: {
        Row: {
          avg_engagement_rate: number | null
          current_viewers: number | null
          device_code: string | null
          device_id: string | null
          device_name: string | null
          last_event_at: string | null
          last_heartbeat: string | null
          today_impressions: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      create_store_brand_with_owner: {
        Args: {
          p_brand_name: string
          p_logo_url?: string
          p_name: string
          p_owner_id: string
          p_settings?: Json
        }
        Returns: {
          brand_name: string
          created_at: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          owner_id: string | null
          settings: Json | null
          updated_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "store_brands"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_user_store_brand_id: { Args: never; Returns: string }
      get_user_role: { Args: never; Returns: string }
      is_super_admin: { Args: never; Returns: boolean }
      refresh_ad_stats: { Args: never; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
