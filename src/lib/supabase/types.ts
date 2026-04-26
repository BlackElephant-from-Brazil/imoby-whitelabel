// Hand-authored types reflecting the schema in supabase/migrations/.
// Format mirrors `supabase gen types typescript` output so it can be regenerated
// later via `supabase gen types typescript --linked > src/lib/supabase/types.ts`.

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type PropertyCategory = 'residential' | 'commercial' | 'mixed';

export type PropertyType =
  | 'apartment'
  | 'penthouse'
  | 'house'
  | 'townhouse'
  | 'studio'
  | 'commercial_room'
  | 'store'
  | 'warehouse'
  | 'land'
  | 'farm';

export type PropertyStatus = 'available' | 'reserved' | 'rented' | 'sold' | 'inactive';

export type Amenity =
  | 'pool'
  | 'barbecue'
  | 'gym'
  | 'concierge_24h'
  | 'elevator'
  | 'party_room'
  | 'playground'
  | 'furnished'
  | 'pet_friendly'
  | 'air_conditioning';

export type AnalyticsEventType = 'page_view' | 'property_view' | 'contact_click' | 'search_submit';

export interface Database {
  public: {
    Tables: {
      admin_credentials: {
        Row: {
          id: number;
          username: string;
          password_hash: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          username: string;
          password_hash: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          username?: string;
          password_hash?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      auth_login_attempts: {
        Row: {
          id: number;
          ip: string;
          attempted_at: string;
          succeeded: boolean;
        };
        Insert: {
          id?: number;
          ip: string;
          attempted_at?: string;
          succeeded: boolean;
        };
        Update: {
          id?: number;
          ip?: string;
          attempted_at?: string;
          succeeded?: boolean;
        };
        Relationships: [];
      };
      cities: {
        Row: {
          id: string;
          name: string;
          state_code: string;
          country_code: string;
          slug: string;
          normalized: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          state_code: string;
          country_code?: string;
          slug: string;
          normalized: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          state_code?: string;
          country_code?: string;
          slug?: string;
          normalized?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      neighborhoods: {
        Row: {
          id: string;
          city_id: string;
          name: string;
          slug: string;
          normalized: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          city_id: string;
          name: string;
          slug: string;
          normalized: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          city_id?: string;
          name?: string;
          slug?: string;
          normalized?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'neighborhoods_city_id_fkey';
            columns: ['city_id'];
            isOneToOne: false;
            referencedRelation: 'cities';
            referencedColumns: ['id'];
          },
        ];
      };
      properties: {
        Row: {
          id: string;
          code: string;
          slug: string;
          title: string;
          description: string;
          category: PropertyCategory;
          type: PropertyType;
          status: PropertyStatus;
          for_rent: boolean;
          for_sale: boolean;
          rent_price: number | null;
          sale_price: number | null;
          condo_fee: number | null;
          iptu: number | null;
          area_total: number | null;
          area_useful: number | null;
          bedrooms: number;
          suites: number;
          bathrooms: number;
          parking_spaces: number;
          street: string | null;
          number: string | null;
          complement: string | null;
          neighborhood_id: string | null;
          postal_code: string | null;
          latitude: number | null;
          longitude: number | null;
          google_place_id: string | null;
          formatted_address: string | null;
          is_featured: boolean;
          is_main_featured: boolean;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code?: string;
          slug: string;
          title: string;
          description?: string;
          category: PropertyCategory;
          type: PropertyType;
          status?: PropertyStatus;
          for_rent?: boolean;
          for_sale?: boolean;
          rent_price?: number | null;
          sale_price?: number | null;
          condo_fee?: number | null;
          iptu?: number | null;
          area_total?: number | null;
          area_useful?: number | null;
          bedrooms?: number;
          suites?: number;
          bathrooms?: number;
          parking_spaces?: number;
          street?: string | null;
          number?: string | null;
          complement?: string | null;
          neighborhood_id?: string | null;
          postal_code?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          google_place_id?: string | null;
          formatted_address?: string | null;
          is_featured?: boolean;
          is_main_featured?: boolean;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          slug?: string;
          title?: string;
          description?: string;
          category?: PropertyCategory;
          type?: PropertyType;
          status?: PropertyStatus;
          for_rent?: boolean;
          for_sale?: boolean;
          rent_price?: number | null;
          sale_price?: number | null;
          condo_fee?: number | null;
          iptu?: number | null;
          area_total?: number | null;
          area_useful?: number | null;
          bedrooms?: number;
          suites?: number;
          bathrooms?: number;
          parking_spaces?: number;
          street?: string | null;
          number?: string | null;
          complement?: string | null;
          neighborhood_id?: string | null;
          postal_code?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          google_place_id?: string | null;
          formatted_address?: string | null;
          is_featured?: boolean;
          is_main_featured?: boolean;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'properties_neighborhood_id_fkey';
            columns: ['neighborhood_id'];
            isOneToOne: false;
            referencedRelation: 'neighborhoods';
            referencedColumns: ['id'];
          },
        ];
      };
      property_images: {
        Row: {
          id: string;
          property_id: string;
          storage_path: string;
          alt_text: string | null;
          sort_order: number;
          is_cover: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          property_id: string;
          storage_path: string;
          alt_text?: string | null;
          sort_order?: number;
          is_cover?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          property_id?: string;
          storage_path?: string;
          alt_text?: string | null;
          sort_order?: number;
          is_cover?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'property_images_property_id_fkey';
            columns: ['property_id'];
            isOneToOne: false;
            referencedRelation: 'properties';
            referencedColumns: ['id'];
          },
        ];
      };
      property_amenities: {
        Row: {
          property_id: string;
          amenity: Amenity;
        };
        Insert: {
          property_id: string;
          amenity: Amenity;
        };
        Update: {
          property_id?: string;
          amenity?: Amenity;
        };
        Relationships: [
          {
            foreignKeyName: 'property_amenities_property_id_fkey';
            columns: ['property_id'];
            isOneToOne: false;
            referencedRelation: 'properties';
            referencedColumns: ['id'];
          },
        ];
      };
      site_settings: {
        Row: {
          id: number;
          hero_title: string;
          hero_subtitle: string;
          about_title: string;
          about_body: string;
          about_image_path: string | null;
          company_name: string;
          company_phone: string | null;
          company_whatsapp: string | null;
          company_email: string | null;
          company_address: string | null;
          company_cnpj: string | null;
          company_creci: string | null;
          company_logo_path: string | null;
          social_instagram: string | null;
          social_facebook: string | null;
          social_youtube: string | null;
          social_linkedin: string | null;
          social_tiktok: string | null;
          social_x: string | null;
          meta_title: string;
          meta_description: string;
          favicon_path: string | null;
          updated_at: string;
        };
        Insert: {
          id?: number;
          hero_title?: string;
          hero_subtitle?: string;
          about_title?: string;
          about_body?: string;
          about_image_path?: string | null;
          company_name?: string;
          company_phone?: string | null;
          company_whatsapp?: string | null;
          company_email?: string | null;
          company_address?: string | null;
          company_cnpj?: string | null;
          company_creci?: string | null;
          company_logo_path?: string | null;
          social_instagram?: string | null;
          social_facebook?: string | null;
          social_youtube?: string | null;
          social_linkedin?: string | null;
          social_tiktok?: string | null;
          social_x?: string | null;
          meta_title?: string;
          meta_description?: string;
          favicon_path?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: number;
          hero_title?: string;
          hero_subtitle?: string;
          about_title?: string;
          about_body?: string;
          about_image_path?: string | null;
          company_name?: string;
          company_phone?: string | null;
          company_whatsapp?: string | null;
          company_email?: string | null;
          company_address?: string | null;
          company_cnpj?: string | null;
          company_creci?: string | null;
          company_logo_path?: string | null;
          social_instagram?: string | null;
          social_facebook?: string | null;
          social_youtube?: string | null;
          social_linkedin?: string | null;
          social_tiktok?: string | null;
          social_x?: string | null;
          meta_title?: string;
          meta_description?: string;
          favicon_path?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      hero_slides: {
        Row: {
          id: string;
          image_path: string;
          alt_text: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          image_path: string;
          alt_text?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          image_path?: string;
          alt_text?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      analytics_events: {
        Row: {
          id: number;
          event_type: AnalyticsEventType;
          occurred_at: string;
          path: string;
          property_id: string | null;
          session_id: string;
          user_agent: string | null;
          referer: string | null;
          country: string | null;
          metadata: Json;
        };
        Insert: {
          id?: number;
          event_type: AnalyticsEventType;
          occurred_at?: string;
          path: string;
          property_id?: string | null;
          session_id: string;
          user_agent?: string | null;
          referer?: string | null;
          country?: string | null;
          metadata?: Json;
        };
        Update: {
          id?: number;
          event_type?: AnalyticsEventType;
          occurred_at?: string;
          path?: string;
          property_id?: string | null;
          session_id?: string;
          user_agent?: string | null;
          referer?: string | null;
          country?: string | null;
          metadata?: Json;
        };
        Relationships: [
          {
            foreignKeyName: 'analytics_events_property_id_fkey';
            columns: ['property_id'];
            isOneToOne: false;
            referencedRelation: 'properties';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      property_category: PropertyCategory;
      property_type: PropertyType;
      property_status: PropertyStatus;
      amenity: Amenity;
      analytics_event_type: AnalyticsEventType;
    };
    CompositeTypes: Record<string, never>;
  };
}
