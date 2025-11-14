export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      ad_variants: {
        Row: {
          id: string
          restaurant_id: string
          product_id: string
          headline: string
          body_text: string
          cta: string
          image_url: string
          image_description: string
          background_color: string
          font_color: string
          cover_asset_id: string | null
          triggers: Json
          rationale: string
          status: 'draft' | 'published' | 'live' | 'scheduled' | 'archived'
          performance: Json
          priority: number
          scheduled_for: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          product_id: string
          headline: string
          body_text: string
          cta: string
          image_url: string
          image_description: string
          background_color: string
          font_color: string
          cover_asset_id?: string | null
          triggers?: Json
          rationale: string
          status: 'draft' | 'published' | 'live' | 'scheduled' | 'archived'
          performance?: Json
          priority?: number
          scheduled_for?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          product_id?: string
          headline?: string
          body_text?: string
          cta?: string
          image_url?: string
          image_description?: string
          background_color?: string
          font_color?: string
          cover_asset_id?: string | null
          triggers?: Json
          rationale?: string
          status?: 'draft' | 'published' | 'live' | 'scheduled' | 'archived'
          performance?: Json
          priority?: number
          scheduled_for?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      device_ads: {
        Row: {
          id: string
          device_id: string
          ad_variant_id: string
          face: 'leader' | 'follower'
          is_current: boolean
          deployed_at: string
          undeployed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          device_id: string
          ad_variant_id: string
          face?: 'leader' | 'follower'
          is_current?: boolean
          deployed_at?: string
          undeployed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          device_id?: string
          ad_variant_id?: string
          face?: 'leader' | 'follower'
          is_current?: boolean
          deployed_at?: string
          undeployed_at?: string | null
          created_at?: string
        }
      }
      devices: {
        Row: {
          id: string
          device_id: string
          name: string
          description: string | null
          leader_side_name: string
          follower_side_name: string
          location_id: string | null
          restaurant_id: string | null
          is_active: boolean
          last_heartbeat: string | null
          config: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          device_id: string
          name: string
          description?: string | null
          leader_side_name?: string
          follower_side_name?: string
          location_id?: string | null
          restaurant_id?: string | null
          is_active?: boolean
          last_heartbeat?: string | null
          config?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          device_id?: string
          name?: string
          description?: string | null
          leader_side_name?: string
          follower_side_name?: string
          location_id?: string | null
          restaurant_id?: string | null
          is_active?: boolean
          last_heartbeat?: string | null
          config?: Json
          created_at?: string
          updated_at?: string
        }
      }
      engagement_events: {
        Row: {
          id: string
          device_id: string
          ad_variant_id: string | null
          event_type: 'impression_start' | 'impression_end' | 'gaze_event' | 'heartbeat'
          person_count: number
          looking_count: number
          duration_ms: number | null
          session_id: string | null
          metadata: Json
          recorded_at: string
          created_at: string
        }
        Insert: {
          id?: string
          device_id: string
          ad_variant_id?: string | null
          event_type: 'impression_start' | 'impression_end' | 'gaze_event' | 'heartbeat'
          person_count?: number
          looking_count?: number
          duration_ms?: number | null
          session_id?: string | null
          metadata?: Json
          recorded_at: string
          created_at?: string
        }
        Update: {
          id?: string
          device_id?: string
          ad_variant_id?: string | null
          event_type?: 'impression_start' | 'impression_end' | 'gaze_event' | 'heartbeat'
          person_count?: number
          looking_count?: number
          duration_ms?: number | null
          session_id?: string | null
          metadata?: Json
          recorded_at?: string
          created_at?: string
        }
      }
      location_deployments: {
        Row: {
          id: string
          location_id: string
          ad_variant_id: string
          deployed_at: string
          undeployed_at: string | null
          is_active: boolean
          performance: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          location_id: string
          ad_variant_id: string
          deployed_at?: string
          undeployed_at?: string | null
          is_active?: boolean
          performance?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          location_id?: string
          ad_variant_id?: string
          deployed_at?: string
          undeployed_at?: string | null
          is_active?: boolean
          performance?: Json
          created_at?: string
          updated_at?: string
        }
      }
      locations: {
        Row: {
          id: string
          restaurant_id: string
          name: string
          address: string
          latitude: number
          longitude: number
          display_id: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          name: string
          address: string
          latitude: number
          longitude: number
          display_id: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          name?: string
          address?: string
          latitude?: number
          longitude?: number
          display_id?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      nearby_events: {
        Row: {
          id: string
          title: string
          description: string | null
          event_type: 'market-day' | 'concert' | 'sports-game' | 'festival' | 'holiday' | 'rush-hour' | 'community' | 'conference' | 'cultural'
          venue: string
          starts_at: string
          ends_at: string | null
          latitude: number
          longitude: number
          distance_miles: number | null
          source: 'manual' | 'ticketmaster' | 'eventbrite' | 'other'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          event_type: 'market-day' | 'concert' | 'sports-game' | 'festival' | 'holiday' | 'rush-hour' | 'community' | 'conference' | 'cultural'
          venue: string
          starts_at: string
          ends_at?: string | null
          latitude: number
          longitude: number
          distance_miles?: number | null
          source?: 'manual' | 'ticketmaster' | 'eventbrite' | 'other'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          event_type?: 'market-day' | 'concert' | 'sports-game' | 'festival' | 'holiday' | 'rush-hour' | 'community' | 'conference' | 'cultural'
          venue?: string
          starts_at?: string
          ends_at?: string | null
          latitude?: number
          longitude?: number
          distance_miles?: number | null
          source?: 'manual' | 'ticketmaster' | 'eventbrite' | 'other'
          created_at?: string
          updated_at?: string
        }
      }
      product_assets: {
        Row: {
          id: string
          product_id: string
          kind: 'hero' | 'lifestyle' | 'ingredient' | 'packaging' | 'logo'
          url: string
          thumbnail_url: string | null
          aspect_ratio: string
          focal_point_x: number
          focal_point_y: number
          is_primary: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          kind: 'hero' | 'lifestyle' | 'ingredient' | 'packaging' | 'logo'
          url: string
          thumbnail_url?: string | null
          aspect_ratio?: string
          focal_point_x?: number
          focal_point_y?: number
          is_primary?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          kind?: 'hero' | 'lifestyle' | 'ingredient' | 'packaging' | 'logo'
          url?: string
          thumbnail_url?: string | null
          aspect_ratio?: string
          focal_point_x?: number
          focal_point_y?: number
          is_primary?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          restaurant_id: string
          name: string
          description: string
          price: number
          in_stock: boolean
          category: string | null
          tags: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          name: string
          description: string
          price: number
          in_stock?: boolean
          category?: string | null
          tags?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          name?: string
          description?: string
          price?: number
          in_stock?: boolean
          category?: string | null
          tags?: string[] | null
          created_at?: string
          updated_at?: string
        }
      }
      restaurants: {
        Row: {
          id: string
          name: string
          brand_name: string
          logo_url: string | null
          owner_id: string | null
          is_active: boolean
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          brand_name: string
          logo_url?: string | null
          owner_id?: string | null
          is_active?: boolean
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          brand_name?: string
          logo_url?: string | null
          owner_id?: string | null
          is_active?: boolean
          settings?: Json
          created_at?: string
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          email: string
          name: string
          role: 'super-admin' | 'restaurant-owner' | 'staff'
          restaurant_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          role: 'super-admin' | 'restaurant-owner' | 'staff'
          restaurant_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: 'super-admin' | 'restaurant-owner' | 'staff'
          restaurant_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      waitlist: {
        Row: {
          company: string | null
          created_at: string
          email: string
          id: string
          name: string | null
        }
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          id?: string
          name?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string | null
        }
      }
    }
    Views: {
      ad_stats: {
        Row: {
          ad_variant_id: string | null
          impressions: number | null
          avg_duration_ms: number | null
          total_persons: number | null
          total_looking: number | null
          engagement_rate: number | null
          last_event_at: string | null
          first_event_at: string | null
          unique_devices: number | null
          unique_sessions: number | null
        }
      }
      device_stats: {
        Row: {
          device_id: string | null
          device_code: string | null
          device_name: string | null
          today_impressions: number | null
          current_viewers: number | null
          avg_engagement_rate: number | null
          last_event_at: string | null
          last_heartbeat: string | null
        }
      }
    }
    Functions: {
      refresh_ad_stats: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[keyof Database]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema['Tables'] & PublicSchema['Views'])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions['schema']]['Tables'] &
        Database[PublicTableNameOrOptions['schema']]['Views'])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions['schema']]['Tables'] &
      Database[PublicTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema['Tables'] &
        PublicSchema['Views'])
    ? (PublicSchema['Tables'] &
        PublicSchema['Views'])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema['Tables']
    ? PublicSchema['Tables'][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema['Tables']
    ? PublicSchema['Tables'][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema['Enums']
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions['schema']]['Enums'][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema['Enums']
    ? PublicSchema['Enums'][PublicEnumNameOrOptions]
    : never
