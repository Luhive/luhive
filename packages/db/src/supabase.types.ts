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
  directory: {
    Tables: {
      downloads: {
        Row: {
          created_at: string
          filters: NonNullable<Json>
          id: string
          listing: string
          row_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          listing: string
          row_count: number
          user_id: string
        }
        Update: {
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          listing?: string
          row_count?: number
          user_id?: string
        }
        Relationships: []
      }
      embeddings: {
        Row: {
          content_hash: string
          embedding: string
          entry_slug: string
          listing: string
        }
        ComputedFields: never
        Insert: {
          content_hash: string
          embedding: string
          entry_slug: string
          listing: string
        }
        Update: {
          content_hash?: string
          embedding?: string
          entry_slug?: string
          listing?: string
        }
        Relationships: []
      }
      entries: {
        Row: {
          data: NonNullable<Json>
          listing: string
          position: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          data: NonNullable<Json>
          listing: string
          position: number
          slug: string
        }
        Update: {
          data?: NonNullable<Json>
          listing?: string
          position?: number
          slug?: string
        }
        Relationships: []
      }
      intents: {
        Row: {
          created_at: string
          id: string
          listing: string
          matched_slugs: string[]
          prompt: string
          saved: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listing: string
          matched_slugs?: string[]
          prompt: string
          saved?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing?: string
          matched_slugs?: string[]
          prompt?: string
          saved?: boolean
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      match_entries: {
        Args: {
          p_limit?: number
          p_listing: string
          p_query: string
          p_types?: string[]
        }
        Returns: {
          entry_slug: string
          similarity: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      announcement_views: {
        Row: {
          announcement_id: string
          created_at: string
          id: string
          session_id: string | null
          user_id: string | null
          view_source: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          id?: string
          session_id?: string | null
          user_id?: string | null
          view_source: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          id?: string
          session_id?: string | null
          user_id?: string | null
          view_source?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_views_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "community_announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      api_keys: {
        Row: {
          allowed_origins: string[]
          community_id: string | null
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          key_hash: string
          key_id: string
          key_kind: string
          key_type: string
          last_used_at: string | null
          name: string
          revoked_at: string | null
          scopes: string[]
        }
        ComputedFields: never
        Insert: {
          allowed_origins?: string[]
          community_id?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          key_hash: string
          key_id: string
          key_kind?: string
          key_type: string
          last_used_at?: string | null
          name: string
          revoked_at?: string | null
          scopes?: string[]
        }
        Update: {
          allowed_origins?: string[]
          community_id?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          key_hash?: string
          key_id?: string
          key_kind?: string
          key_type?: string
          last_used_at?: string | null
          name?: string
          revoked_at?: string | null
          scopes?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "api_keys_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "api_keys_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "api_keys_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
        ]
      }
      club_sites: {
        Row: {
          community_id: string
          content: NonNullable<Json>
          created_at: string
          hostname: string
          id: string
          status: string
          template: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          content?: NonNullable<Json>
          created_at?: string
          hostname: string
          id?: string
          status?: string
          template?: string
          updated_at?: string
        }
        Update: {
          community_id?: string
          content?: NonNullable<Json>
          created_at?: string
          hostname?: string
          id?: string
          status?: string
          template?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_sites_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: true
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_sites_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: true
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_sites_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: true
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
        ]
      }
      communities: {
        Row: {
          cover_url: string | null
          created_at: string | null
          created_by: string
          description: string | null
          id: string
          is_show: boolean
          logo_url: string | null
          name: string
          page_config: Json | null
          parent_community_id: string | null
          settings: Json | null
          slug: string
          social_links: Json | null
          stats: Json | null
          tagline: string | null
          tracking_enabled: boolean
          updated_at: string | null
          verified: boolean | null
        }
        ComputedFields: never
        Insert: {
          cover_url?: string | null
          created_at?: string | null
          created_by: string
          description?: string | null
          id?: string
          is_show?: boolean
          logo_url?: string | null
          name: string
          page_config?: Json | null
          parent_community_id?: string | null
          settings?: Json | null
          slug: string
          social_links?: Json | null
          stats?: Json | null
          tagline?: string | null
          tracking_enabled?: boolean
          updated_at?: string | null
          verified?: boolean | null
        }
        Update: {
          cover_url?: string | null
          created_at?: string | null
          created_by?: string
          description?: string | null
          id?: string
          is_show?: boolean
          logo_url?: string | null
          name?: string
          page_config?: Json | null
          parent_community_id?: string | null
          settings?: Json | null
          slug?: string
          social_links?: Json | null
          stats?: Json | null
          tagline?: string | null
          tracking_enabled?: boolean
          updated_at?: string | null
          verified?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "communities_parent_community_id_fkey"
            columns: ["parent_community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communities_parent_community_id_fkey"
            columns: ["parent_community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communities_parent_community_id_fkey"
            columns: ["parent_community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
        ]
      }
      community_announcement_images: {
        Row: {
          announcement_id: string
          created_at: string
          id: string
          image_url: string
          sort_order: number
          storage_path: string | null
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          id?: string
          image_url: string
          sort_order?: number
          storage_path?: string | null
        }
        Update: {
          announcement_id?: string
          created_at?: string
          id?: string
          image_url?: string
          sort_order?: number
          storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_announcement_images_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "community_announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      community_announcements: {
        Row: {
          community_id: string
          created_at: string
          created_by: string
          description: string
          email_sent_at: string | null
          id: string
          published: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          created_at?: string
          created_by: string
          description: string
          email_sent_at?: string | null
          id?: string
          published?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          community_id?: string
          created_at?: string
          created_by?: string
          description?: string
          email_sent_at?: string | null
          id?: string
          published?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_announcements_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_announcements_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_announcements_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
          {
            foreignKeyName: "community_announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_invites: {
        Row: {
          community_id: string
          created_at: string
          email: string
          id: string
          invited_by: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          created_at?: string
          email: string
          id?: string
          invited_by: string
          role?: string
          updated_at?: string
        }
        Update: {
          community_id?: string
          created_at?: string
          email?: string
          id?: string
          invited_by?: string
          role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_invites_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_invites_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_invites_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
          {
            foreignKeyName: "community_invites_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_members: {
        Row: {
          community_id: string | null
          custom_title: string | null
          email_opt_out: boolean
          id: string
          joined_at: string | null
          metadata: Json | null
          notify_registrations: boolean
          role: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          community_id?: string | null
          custom_title?: string | null
          email_opt_out?: boolean
          id?: string
          joined_at?: string | null
          metadata?: Json | null
          notify_registrations?: boolean
          role?: string | null
          user_id?: string | null
        }
        Update: {
          community_id?: string | null
          custom_title?: string | null
          email_opt_out?: boolean
          id?: string
          joined_at?: string | null
          metadata?: Json | null
          notify_registrations?: boolean
          role?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
          {
            foreignKeyName: "community_members_user_id_fkey1"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_visits: {
        Row: {
          community_id: string | null
          id: string
          metadata: Json | null
          session_id: string
          user_id: string | null
          visited_at: string | null
        }
        ComputedFields: never
        Insert: {
          community_id?: string | null
          id?: string
          metadata?: Json | null
          session_id: string
          user_id?: string | null
          visited_at?: string | null
        }
        Update: {
          community_id?: string | null
          id?: string
          metadata?: Json | null
          session_id?: string
          user_id?: string | null
          visited_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_visits_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_visits_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_visits_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
        ]
      }
      event_certificate_events: {
        Row: {
          certificate_code: string
          channel: string
          created_at: string
          id: number
          kind: string
        }
        ComputedFields: never
        Insert: {
          certificate_code: string
          channel: string
          created_at?: string
          id?: never
          kind: string
        }
        Update: {
          certificate_code?: string
          channel?: string
          created_at?: string
          id?: never
          kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_certificate_events_code_fkey"
            columns: ["certificate_code"]
            isOneToOne: false
            referencedRelation: "event_certificates"
            referencedColumns: ["code"]
          },
        ]
      }
      event_certificates: {
        Row: {
          award: string
          code: string
          community_name: string
          community_slug: string
          emailed_at: string | null
          event_date: string
          event_id: string
          event_title: string
          id: string
          issued_at: string
          recipient_email: string
          recipient_name: string
          registration_id: string | null
          revoked_at: string | null
          team_name: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          award: string
          code: string
          community_name: string
          community_slug: string
          emailed_at?: string | null
          event_date: string
          event_id: string
          event_title: string
          id?: string
          issued_at?: string
          recipient_email: string
          recipient_name: string
          registration_id?: string | null
          revoked_at?: string | null
          team_name?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          award?: string
          code?: string
          community_name?: string
          community_slug?: string
          emailed_at?: string | null
          event_date?: string
          event_id?: string
          event_title?: string
          id?: string
          issued_at?: string
          recipient_email?: string
          recipient_name?: string
          registration_id?: string | null
          revoked_at?: string | null
          team_name?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_certificates_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_certificates_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_certificates_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "event_registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_certificates_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_collaborations: {
        Row: {
          accepted_at: string | null
          community_id: string
          created_at: string | null
          event_id: string
          id: string
          invited_at: string
          invited_by: string
          role: string
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          community_id: string
          created_at?: string | null
          event_id: string
          id?: string
          invited_at?: string
          invited_by: string
          role: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          community_id?: string
          created_at?: string | null
          event_id?: string
          id?: string
          invited_at?: string
          invited_by?: string
          role?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_collaborations_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_collaborations_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_collaborations_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
          {
            foreignKeyName: "event_collaborations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_collaborations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_collaborations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_payment_instructions: {
        Row: {
          event_id: string
          instructions: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          instructions: string
          updated_at?: string
        }
        Update: {
          event_id?: string
          instructions?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_payment_instructions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_payment_instructions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "hub_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          anonymous_email: string | null
          anonymous_name: string | null
          anonymous_phone: string | null
          approval_status:
            | Database["public"]["Enums"]["event_approval_statuses"]
            | null
          attended_at: string | null
          checkin_token: string | null
          custom_answers: Json | null
          event_id: string
          id: string
          invited_by_user_id: string | null
          is_attended: boolean
          is_verified: boolean
          registered_at: string | null
          registration_city: string | null
          registration_country: string | null
          registration_ip: string | null
          registration_session_id: string | null
          registration_source_community_id: string | null
          registration_type: string
          rsvp_status: Database["public"]["Enums"]["rsvp_status"]
          time_to_register_seconds: number | null
          token_expires_at: string | null
          updated_at: string | null
          user_id: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          verification_token: string | null
        }
        ComputedFields: never
        Insert: {
          anonymous_email?: string | null
          anonymous_name?: string | null
          anonymous_phone?: string | null
          approval_status?:
            | Database["public"]["Enums"]["event_approval_statuses"]
            | null
          attended_at?: string | null
          checkin_token?: string | null
          custom_answers?: Json | null
          event_id: string
          id?: string
          invited_by_user_id?: string | null
          is_attended?: boolean
          is_verified?: boolean
          registered_at?: string | null
          registration_city?: string | null
          registration_country?: string | null
          registration_ip?: string | null
          registration_session_id?: string | null
          registration_source_community_id?: string | null
          registration_type?: string
          rsvp_status?: Database["public"]["Enums"]["rsvp_status"]
          time_to_register_seconds?: number | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          verification_token?: string | null
        }
        Update: {
          anonymous_email?: string | null
          anonymous_name?: string | null
          anonymous_phone?: string | null
          approval_status?:
            | Database["public"]["Enums"]["event_approval_statuses"]
            | null
          attended_at?: string | null
          checkin_token?: string | null
          custom_answers?: Json | null
          event_id?: string
          id?: string
          invited_by_user_id?: string | null
          is_attended?: boolean
          is_verified?: boolean
          registered_at?: string | null
          registration_city?: string | null
          registration_country?: string | null
          registration_ip?: string | null
          registration_session_id?: string | null
          registration_source_community_id?: string | null
          registration_type?: string
          rsvp_status?: Database["public"]["Enums"]["rsvp_status"]
          time_to_register_seconds?: number | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          verification_token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_invited_by_user_id_fkey"
            columns: ["invited_by_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_registration_source_community_id_fkey"
            columns: ["registration_source_community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_registration_source_community_id_fkey"
            columns: ["registration_source_community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_registration_source_community_id_fkey"
            columns: ["registration_source_community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
          {
            foreignKeyName: "event_registrations_user_id_fkey1"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_reminders: {
        Row: {
          created_at: string | null
          custom_message: string | null
          event_id: string
          id: string
          reminder_times: Database["public"]["Enums"]["reminder_time"][]
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          custom_message?: string | null
          event_id: string
          id?: string
          reminder_times?: Database["public"]["Enums"]["reminder_time"][]
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          custom_message?: string | null
          event_id?: string
          id?: string
          reminder_times?: Database["public"]["Enums"]["reminder_time"][]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_reminders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_reminders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "hub_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_team_invites: {
        Row: {
          created_at: string
          email: string
          id: string
          team_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          team_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          team_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_team_invites_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "event_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      event_team_members: {
        Row: {
          created_at: string
          id: string
          registration_id: string
          role: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          registration_id: string
          role: string
          team_id: string
        }
        Update: {
          created_at?: string
          id?: string
          registration_id?: string
          role?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_team_members_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "event_registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "event_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      event_teams: {
        Row: {
          created_at: string
          description: string
          event_id: string
          id: string
          join_code: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_id: string
          id?: string
          join_code: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          event_id?: string
          id?: string
          join_code?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_teams_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_teams_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_visits: {
        Row: {
          browser: string | null
          city: string | null
          community_id: string
          country: string | null
          created_at: string
          device_type: string | null
          event_id: string
          id: string
          ip: string | null
          is_mobile: boolean | null
          os: string | null
          referrer_domain: string | null
          referrer_url: string | null
          region: string | null
          session_id: string
          timezone: string | null
          user_id: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          visited_at: string
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          city?: string | null
          community_id: string
          country?: string | null
          created_at?: string
          device_type?: string | null
          event_id: string
          id?: string
          ip?: string | null
          is_mobile?: boolean | null
          os?: string | null
          referrer_domain?: string | null
          referrer_url?: string | null
          region?: string | null
          session_id: string
          timezone?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visited_at?: string
        }
        Update: {
          browser?: string | null
          city?: string | null
          community_id?: string
          country?: string | null
          created_at?: string
          device_type?: string | null
          event_id?: string
          id?: string
          ip?: string | null
          is_mobile?: boolean | null
          os?: string | null
          referrer_domain?: string | null
          referrer_url?: string | null
          region?: string | null
          session_id?: string
          timezone?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visited_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_visits_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_visits_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_visits_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
          {
            foreignKeyName: "event_visits_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_visits_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_visits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          community_id: string
          cover_url: string | null
          created_at: string | null
          created_by: string
          currency: string
          custom_questions: Json | null
          description: string | null
          discussion_link: string | null
          end_time: string | null
          event_type: Database["public"]["Enums"]["event_type"]
          external_platform: string | null
          external_registration_count: number | null
          external_registration_url: string | null
          id: string
          is_approve_required: boolean
          is_hackathon: boolean
          location_address: string | null
          location_lat: number | null
          location_lng: number | null
          location_name: string | null
          location_place_id: string | null
          max_team_size: number | null
          online_meeting_link: string | null
          price_minor: number | null
          registration_deadline: string | null
          registration_type: string | null
          slug: string
          start_time: string
          status: Database["public"]["Enums"]["event_status"]
          timezone: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          community_id: string
          cover_url?: string | null
          created_at?: string | null
          created_by: string
          currency?: string
          custom_questions?: Json | null
          description?: string | null
          discussion_link?: string | null
          end_time?: string | null
          event_type: Database["public"]["Enums"]["event_type"]
          external_platform?: string | null
          external_registration_count?: number | null
          external_registration_url?: string | null
          id?: string
          is_approve_required?: boolean
          is_hackathon?: boolean
          location_address?: string | null
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          location_place_id?: string | null
          max_team_size?: number | null
          online_meeting_link?: string | null
          price_minor?: number | null
          registration_deadline?: string | null
          registration_type?: string | null
          slug: string
          start_time: string
          status?: Database["public"]["Enums"]["event_status"]
          timezone: string
          title: string
          updated_at?: string | null
        }
        Update: {
          capacity?: number | null
          community_id?: string
          cover_url?: string | null
          created_at?: string | null
          created_by?: string
          currency?: string
          custom_questions?: Json | null
          description?: string | null
          discussion_link?: string | null
          end_time?: string | null
          event_type?: Database["public"]["Enums"]["event_type"]
          external_platform?: string | null
          external_registration_count?: number | null
          external_registration_url?: string | null
          id?: string
          is_approve_required?: boolean
          is_hackathon?: boolean
          location_address?: string | null
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          location_place_id?: string | null
          max_team_size?: number | null
          online_meeting_link?: string | null
          price_minor?: number | null
          registration_deadline?: string | null
          registration_type?: string | null
          slug?: string
          start_time?: string
          status?: Database["public"]["Enums"]["event_status"]
          timezone?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
        ]
      }
      google_forms_tokens: {
        Row: {
          access_token: string
          created_at: string | null
          expiry_date: string | null
          id: string
          refresh_token: string | null
          scope: string | null
          token_type: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          refresh_token?: string | null
          scope?: string | null
          token_type?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access_token?: string
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          refresh_token?: string | null
          scope?: string | null
          token_type?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      kysely_migration: {
        Row: {
          name: string
          timestamp: string
        }
        ComputedFields: never
        Insert: {
          name: string
          timestamp: string
        }
        Update: {
          name?: string
          timestamp?: string
        }
        Relationships: []
      }
      kysely_migration_lock: {
        Row: {
          id: string
          is_locked: number
        }
        ComputedFields: never
        Insert: {
          id: string
          is_locked?: number
        }
        Update: {
          id?: string
          is_locked?: number
        }
        Relationships: []
      }
      mobile_app_waitlist: {
        Row: {
          created_at: string
          email: string
          first_feature: string | null
          id: string
          unsubscribed_at: string | null
          updated_at: string
          user_id: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string
          utm_term: string | null
          welcome_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_feature?: string | null
          id?: string
          unsubscribed_at?: string | null
          updated_at?: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string
          utm_term?: string | null
          welcome_sent_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          first_feature?: string | null
          id?: string
          unsubscribed_at?: string | null
          updated_at?: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string
          utm_term?: string | null
          welcome_sent_at?: string | null
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          consented_at: string
          email: string
          id: string
          language: string
          page: string
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          consented_at?: string
          email: string
          id?: string
          language: string
          page: string
          unsubscribed_at?: string | null
        }
        Update: {
          consented_at?: string
          email?: string
          id?: string
          language?: string
          page?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      payment_callbacks: {
        Row: {
          id: string
          key_id: string | null
          outcome: string
          payload: NonNullable<Json>
          received_at: string
          registration_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          key_id?: string | null
          outcome: string
          payload: NonNullable<Json>
          received_at?: string
          registration_id?: string | null
        }
        Update: {
          id?: string
          key_id?: string | null
          outcome?: string
          payload?: NonNullable<Json>
          received_at?: string
          registration_id?: string | null
        }
        Relationships: []
      }
      people: {
        Row: {
          attributes: NonNullable<Json>
          community_id: string
          created_at: string
          deleted_at: string | null
          email: string | null
          external_id: string | null
          id: string
          last_seen_at: string | null
          locale: string | null
          name: string | null
          plan: string | null
          subscription_status: string | null
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          community_id: string
          created_at?: string
          deleted_at?: string | null
          email?: string | null
          external_id?: string | null
          id?: string
          last_seen_at?: string | null
          locale?: string | null
          name?: string | null
          plan?: string | null
          subscription_status?: string | null
          unsubscribed_at?: string | null
        }
        Update: {
          attributes?: NonNullable<Json>
          community_id?: string
          created_at?: string
          deleted_at?: string | null
          email?: string | null
          external_id?: string | null
          id?: string
          last_seen_at?: string | null
          locale?: string | null
          name?: string | null
          plan?: string | null
          subscription_status?: string | null
          unsubscribed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "people_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "people_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "people_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
        ]
      }
      person_events: {
        Row: {
          community_id: string
          id: string
          occurred_at: string
          person_id: string
          properties: NonNullable<Json>
          type: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          id?: string
          occurred_at?: string
          person_id: string
          properties?: NonNullable<Json>
          type: string
        }
        Update: {
          community_id?: string
          id?: string
          occurred_at?: string
          person_id?: string
          properties?: NonNullable<Json>
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "person_events_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "person_events_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "person_events_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
          {
            foreignKeyName: "person_events_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_contacts: {
        Row: {
          phone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          phone: string
          updated_at?: string
          user_id: string
        }
        Update: {
          phone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_contacts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          full_name: string | null
          gamification: Json | null
          id: string
          metadata: Json | null
          settings: Json | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          full_name?: string | null
          gamification?: Json | null
          id: string
          metadata?: Json | null
          settings?: Json | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          full_name?: string | null
          gamification?: Json | null
          id?: string
          metadata?: Json | null
          settings?: Json | null
          updated_at?: string | null
        }
        Relationships: []
      }
      sent_reminders: {
        Row: {
          event_id: string
          id: string
          recipient_email: string
          registration_id: string
          reminder_time: Database["public"]["Enums"]["reminder_time"]
          sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          event_id: string
          id?: string
          recipient_email: string
          registration_id: string
          reminder_time: Database["public"]["Enums"]["reminder_time"]
          sent_at?: string | null
        }
        Update: {
          event_id?: string
          id?: string
          recipient_email?: string
          registration_id?: string
          reminder_time?: Database["public"]["Enums"]["reminder_time"]
          sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sent_reminders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sent_reminders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sent_reminders_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "event_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_users: {
        Row: {
          chat_id: number
          created_at: string | null
          id: string
          telegram_id: number
          user_id: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          chat_id: number
          created_at?: string | null
          id?: string
          telegram_id: number
          user_id: string
          username?: string | null
        }
        Update: {
          chat_id?: number
          created_at?: string | null
          id?: string
          telegram_id?: number
          user_id?: string
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "telegram_users_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_orders: {
        Row: {
          amount_minor: number
          community_id: string
          confirmation_email_sent_at: string | null
          created_at: string
          currency: string
          event_id: string
          id: string
          marked_paid_by: string | null
          paid_at: string | null
          paid_via: string | null
          partner_reference: string | null
          payment_method: string | null
          payment_provider: string
          payment_url: string | null
          receipt_path: string | null
          receipt_uploaded_at: string | null
          registration_id: string
          status: string
          transaction_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          community_id: string
          confirmation_email_sent_at?: string | null
          created_at?: string
          currency: string
          event_id: string
          id?: string
          marked_paid_by?: string | null
          paid_at?: string | null
          paid_via?: string | null
          partner_reference?: string | null
          payment_method?: string | null
          payment_provider?: string
          payment_url?: string | null
          receipt_path?: string | null
          receipt_uploaded_at?: string | null
          registration_id: string
          status?: string
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_minor?: number
          community_id?: string
          confirmation_email_sent_at?: string | null
          created_at?: string
          currency?: string
          event_id?: string
          id?: string
          marked_paid_by?: string | null
          paid_at?: string | null
          paid_via?: string | null
          partner_reference?: string | null
          payment_method?: string | null
          payment_provider?: string
          payment_url?: string | null
          receipt_path?: string | null
          receipt_uploaded_at?: string | null
          registration_id?: string
          status?: string
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_orders_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_orders_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_orders_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
          {
            foreignKeyName: "ticket_orders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_orders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_orders_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "event_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      hub_communities: {
        Row: {
          cover_url: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          event_count: number | null
          id: string | null
          is_show: boolean | null
          logo_url: string | null
          member_count: number | null
          name: string | null
          page_config: Json | null
          parent_community_id: string | null
          settings: Json | null
          slug: string | null
          social_links: Json | null
          stats: Json | null
          tagline: string | null
          tracking_enabled: boolean | null
          updated_at: string | null
          verified: boolean | null
        }
        ComputedFields: never
        Insert: {
          cover_url?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_count?: never
          id?: string | null
          is_show?: boolean | null
          logo_url?: string | null
          member_count?: never
          name?: string | null
          page_config?: Json | null
          parent_community_id?: string | null
          settings?: Json | null
          slug?: string | null
          social_links?: Json | null
          stats?: Json | null
          tagline?: string | null
          tracking_enabled?: boolean | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Update: {
          cover_url?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_count?: never
          id?: string | null
          is_show?: boolean | null
          logo_url?: string | null
          member_count?: never
          name?: string | null
          page_config?: Json | null
          parent_community_id?: string | null
          settings?: Json | null
          slug?: string | null
          social_links?: Json | null
          stats?: Json | null
          tagline?: string | null
          tracking_enabled?: boolean | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "communities_parent_community_id_fkey"
            columns: ["parent_community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communities_parent_community_id_fkey"
            columns: ["parent_community_id"]
            isOneToOne: false
            referencedRelation: "hub_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communities_parent_community_id_fkey"
            columns: ["parent_community_id"]
            isOneToOne: false
            referencedRelation: "hub_events"
            referencedColumns: ["community_id"]
          },
        ]
      }
      hub_events: {
        Row: {
          community_id: string | null
          community_name: string | null
          community_slug: string | null
          cover_url: string | null
          end_time: string | null
          event_type: Database["public"]["Enums"]["event_type"] | null
          id: string | null
          location_address: string | null
          location_name: string | null
          slug: string | null
          start_time: string | null
          timezone: string | null
          title: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      confirm_ticket_order: {
        Args: {
          p_marked_paid_by: string
          p_paid_via: string
          p_registration_id: string
          p_transaction_id: string
        }
        Returns: string
      }
      event_community_for_inviter: {
        Args: { p_event_id: string }
        Returns: string
      }
      get_user_role: { Args: { p_community_id: string }; Returns: string }
      is_community_admin: { Args: { p_community_id: string }; Returns: boolean }
      is_event_organizer: { Args: { p_event_id: string }; Returns: boolean }
      profile_activity: {
        Args: { p_tz?: string }
        Returns: {
          attended: number
          communities_joined: number
          day: string
          events_created: number
          hosted: number
          items: Json
          registered: number
          updates_opened: number
          updates_sent: number
        }[]
      }
      slugify_event_title: { Args: { title: string }; Returns: string }
    }
    Enums: {
      event_approval_statuses: "pending" | "approved" | "rejected"
      event_status: "draft" | "published" | "cancelled"
      event_type: "in-person" | "online" | "hybrid"
      reminder_time:
        | "1-hour"
        | "3-hours"
        | "1-day"
        | "5-hours"
        | "3-days"
        | "5-days"
      rsvp_status: "going" | "not_going" | "maybe"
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
  directory: {
    Enums: {},
  },
  public: {
    Enums: {
      event_approval_statuses: ["pending", "approved", "rejected"],
      event_status: ["draft", "published", "cancelled"],
      event_type: ["in-person", "online", "hybrid"],
      reminder_time: [
        "1-hour",
        "3-hours",
        "1-day",
        "5-hours",
        "3-days",
        "5-days",
      ],
      rsvp_status: ["going", "not_going", "maybe"],
    },
  },
} as const
