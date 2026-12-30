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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      ad_events: {
        Row: {
          ad_id: string | null
          created_at: string
          device: string
          id: string
          kind: string
          slot: string
          source: string
        }
        ComputedFields: never
        Insert: {
          ad_id?: string | null
          created_at?: string
          device?: string
          id?: string
          kind: string
          slot: string
          source?: string
        }
        Update: {
          ad_id?: string | null
          created_at?: string
          device?: string
          id?: string
          kind?: string
          slot?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_events_ad_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "ads"
            referencedColumns: ["id"]
          },
        ]
      }
      ads: {
        Row: {
          created_at: string
          ends_at: string | null
          html: string | null
          id: string
          image_height: number | null
          image_path: string | null
          image_url: string | null
          image_width: number | null
          is_active: boolean
          link_url: string | null
          name: string
          slot: string
          sort_order: number
          starts_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at?: string | null
          html?: string | null
          id?: string
          image_height?: number | null
          image_path?: string | null
          image_url?: string | null
          image_width?: number | null
          is_active?: boolean
          link_url?: string | null
          name: string
          slot: string
          sort_order?: number
          starts_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          html?: string | null
          id?: string
          image_height?: number | null
          image_path?: string | null
          image_url?: string | null
          image_width?: number | null
          is_active?: boolean
          link_url?: string | null
          name?: string
          slot?: string
          sort_order?: number
          starts_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ai_provider_keys: {
        Row: {
          api_key: string
          cooldown_until: string | null
          created_at: string
          id: string
          is_active: boolean
          label: string
          last_error: string | null
          last_used_at: string | null
          provider: string
        }
        ComputedFields: never
        Insert: {
          api_key: string
          cooldown_until?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          last_error?: string | null
          last_used_at?: string | null
          provider?: string
        }
        Update: {
          api_key?: string
          cooldown_until?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          last_error?: string | null
          last_used_at?: string | null
          provider?: string
        }
        Relationships: []
      }
      ai_usage_daily: {
        Row: {
          day: string
          engine: string
          requests: number
          tokens: number
        }
        ComputedFields: never
        Insert: {
          day?: string
          engine: string
          requests?: number
          tokens?: number
        }
        Update: {
          day?: string
          engine?: string
          requests?: number
          tokens?: number
        }
        Relationships: []
      }
      ai_usage_limits: {
        Row: {
          daily_token_limit: number
          engine: string
        }
        ComputedFields: never
        Insert: {
          daily_token_limit?: number
          engine: string
        }
        Update: {
          daily_token_limit?: number
          engine?: string
        }
        Relationships: []
      }
      appearance_rules: {
        Row: {
          active: boolean
          conditions: NonNullable<Json>
          created_at: string
          exclusions: NonNullable<Json>
          footer_id: string | null
          header_id: string | null
          id: string
          name: string
          priority: number
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          conditions?: NonNullable<Json>
          created_at?: string
          exclusions?: NonNullable<Json>
          footer_id?: string | null
          header_id?: string | null
          id?: string
          name: string
          priority?: number
          updated_at?: string
          version?: number
        }
        Update: {
          active?: boolean
          conditions?: NonNullable<Json>
          created_at?: string
          exclusions?: NonNullable<Json>
          footer_id?: string | null
          header_id?: string | null
          id?: string
          name?: string
          priority?: number
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "appearance_rules_footer_id_fkey"
            columns: ["footer_id"]
            isOneToOne: false
            referencedRelation: "appearance_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appearance_rules_header_id_fkey"
            columns: ["header_id"]
            isOneToOne: false
            referencedRelation: "appearance_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      appearance_templates: {
        Row: {
          created_at: string
          draft: NonNullable<Json>
          id: string
          kind: string
          name: string
          published: Json | null
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          draft?: NonNullable<Json>
          id?: string
          kind: string
          name: string
          published?: Json | null
          updated_at?: string
          version?: number
        }
        Update: {
          created_at?: string
          draft?: NonNullable<Json>
          id?: string
          kind?: string
          name?: string
          published?: Json | null
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          id?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      auth_rate_limits: {
        Row: {
          bucket: string
          created_at: string
          id: number
        }
        ComputedFields: never
        Insert: {
          bucket: string
          created_at?: string
          id?: number
        }
        Update: {
          bucket?: string
          created_at?: string
          id?: number
        }
        Relationships: []
      }
      categories: {
        Row: {
          color: string
          created_at: string
          description: string | null
          id: string
          name: string
          name_np: string
          parent_id: string | null
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          name_np: string
          parent_id?: string | null
          slug: string
          sort_order?: number
        }
        Update: {
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          name_np?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      category_follows: {
        Row: {
          category_id: string
          created_at: string
          last_seen_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          last_seen_at?: string
          user_id: string
        }
        Update: {
          category_id?: string
          created_at?: string
          last_seen_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_follows_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      comment_votes: {
        Row: {
          comment_id: string
          created_at: string
          user_id: string
          vote: number
        }
        ComputedFields: never
        Insert: {
          comment_id: string
          created_at?: string
          user_id: string
          vote: number
        }
        Update: {
          comment_id?: string
          created_at?: string
          user_id?: string
          vote?: number
        }
        Relationships: [
          {
            foreignKeyName: "comment_votes_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_roles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          permissions: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          permissions?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          permissions?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      guest_post_feelings: {
        Row: {
          feeling: string
          post_id: string
          updated_at: string
          visitor_hash: string
        }
        ComputedFields: never
        Insert: {
          feeling: string
          post_id: string
          updated_at?: string
          visitor_hash: string
        }
        Update: {
          feeling?: string
          post_id?: string
          updated_at?: string
          visitor_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_post_feelings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      homepage_sections: {
        Row: {
          category_id: string
          created_at: string
          id: string
          is_active: boolean
          layout_type: string
          post_limit: number
          sort_order: number
          title: string | null
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          layout_type?: string
          post_limit?: number
          sort_order?: number
          title?: string | null
        }
        Update: {
          category_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          layout_type?: string
          post_limit?: number
          sort_order?: number
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "homepage_sections_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      job_tokens: {
        Row: {
          created_at: string
          name: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          name: string
          token?: string
        }
        Update: {
          created_at?: string
          name?: string
          token?: string
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          alt_text: string | null
          created_at: string
          credit: string | null
          file_path: string | null
          file_url: string
          filename: string | null
          id: string
          mime_type: string | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          credit?: string | null
          file_path?: string | null
          file_url: string
          filename?: string | null
          id?: string
          mime_type?: string | null
          uploaded_by?: string | null
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          credit?: string | null
          file_path?: string | null
          file_url?: string
          filename?: string | null
          id?: string
          mime_type?: string | null
          uploaded_by?: string | null
        }
        Relationships: []
      }
      merged_sources: {
        Row: {
          created_at: string
          post_id: string
          source_name: string | null
          source_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          post_id: string
          source_name?: string | null
          source_url: string
        }
        Update: {
          created_at?: string
          post_id?: string
          source_name?: string | null
          source_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "merged_sources_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      news_sources: {
        Row: {
          category_id: string | null
          created_at: string
          feed_url: string
          id: string
          image_mode: string
          is_active: boolean
          last_fetched_at: string | null
          last_status: string | null
          name: string
          site_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          feed_url: string
          id?: string
          image_mode?: string
          is_active?: boolean
          last_fetched_at?: string | null
          last_status?: string | null
          name: string
          site_url?: string | null
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          feed_url?: string
          id?: string
          image_mode?: string
          is_active?: boolean
          last_fetched_at?: string | null
          last_status?: string | null
          name?: string
          site_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_sources_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      post_author_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: string
          new_author_id: string | null
          new_author_name: string | null
          old_author_id: string | null
          old_author_name: string | null
          post_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_author_id?: string | null
          new_author_name?: string | null
          old_author_id?: string | null
          old_author_name?: string | null
          post_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_author_id?: string | null
          new_author_name?: string | null
          old_author_id?: string | null
          old_author_name?: string | null
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_author_history_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_comments: {
        Row: {
          author_name: string
          body: string
          created_at: string
          dislikes_count: number
          id: string
          is_approved: boolean
          is_staff_reply: boolean
          likes_count: number
          moderated_at: string | null
          moderated_by: string | null
          parent_id: string | null
          post_id: string
          status: string
          tone: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          author_name: string
          body: string
          created_at?: string
          dislikes_count?: number
          id?: string
          is_approved?: boolean
          is_staff_reply?: boolean
          likes_count?: number
          moderated_at?: string | null
          moderated_by?: string | null
          parent_id?: string | null
          post_id: string
          status?: string
          tone?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          dislikes_count?: number
          id?: string
          is_approved?: boolean
          is_staff_reply?: boolean
          likes_count?: number
          moderated_at?: string | null
          moderated_by?: string | null
          parent_id?: string | null
          post_id?: string
          status?: string
          tone?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_corrections: {
        Row: {
          applied_at: string
          correction_text: string
          editor_id: string | null
          id: string
          post_id: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string
          correction_text: string
          editor_id?: string | null
          id?: string
          post_id: string
        }
        Update: {
          applied_at?: string
          correction_text?: string
          editor_id?: string | null
          id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_corrections_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_feelings: {
        Row: {
          count: number
          feeling: string
          post_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          feeling: string
          post_id: string
          updated_at?: string
        }
        Update: {
          count?: number
          feeling?: string
          post_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_feelings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_reactions: {
        Row: {
          likes: number
          post_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          likes?: number
          post_id: string
          updated_at?: string
        }
        Update: {
          likes?: number
          post_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_reads: {
        Row: {
          created_at: string
          id: string
          post_id: string
          scroll_depth: number
          seconds_read: number
          section_reached: string
          session_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          scroll_depth?: number
          seconds_read?: number
          section_reached?: string
          session_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          scroll_depth?: number
          seconds_read?: number
          section_reached?: string
          session_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_reads_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_revisions: {
        Row: {
          content: string | null
          created_at: string
          edited_by: string | null
          excerpt: string | null
          id: string
          post_id: string
          status: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          edited_by?: string | null
          excerpt?: string | null
          id?: string
          post_id: string
          status?: string | null
          title: string
        }
        Update: {
          content?: string | null
          created_at?: string
          edited_by?: string | null
          excerpt?: string | null
          id?: string
          post_id?: string
          status?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_revisions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          attachments: NonNullable<Json>
          audio_status: string
          audio_url: string | null
          author_id: string | null
          author_name: string | null
          category_id: string | null
          content: string | null
          created_at: string
          excerpt: string | null
          id: string
          image_url: string | null
          is_breaking: boolean
          is_featured: boolean
          is_sample: boolean
          manual_views: number
          manual_views_cap: number
          meta_description: string | null
          meta_title: string | null
          optimization_data: NonNullable<Json>
          optimization_status: string
          published_at: string | null
          rejection_note: string | null
          rewritten_at: string | null
          scheduled_at: string | null
          seo_keywords: string[]
          slug: string
          source_name: string | null
          source_url: string | null
          status: string
          title: string
          total_views: number | null
          updated_at: string
          upgrade_attempted_at: string | null
          video_url: string | null
          views: number
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          audio_status?: string
          audio_url?: string | null
          author_id?: string | null
          author_name?: string | null
          category_id?: string | null
          content?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          image_url?: string | null
          is_breaking?: boolean
          is_featured?: boolean
          is_sample?: boolean
          manual_views?: number
          manual_views_cap?: number
          meta_description?: string | null
          meta_title?: string | null
          optimization_data?: NonNullable<Json>
          optimization_status?: string
          published_at?: string | null
          rejection_note?: string | null
          rewritten_at?: string | null
          scheduled_at?: string | null
          seo_keywords?: string[]
          slug: string
          source_name?: string | null
          source_url?: string | null
          status?: string
          title: string
          total_views?: never
          updated_at?: string
          upgrade_attempted_at?: string | null
          video_url?: string | null
          views?: number
        }
        Update: {
          attachments?: NonNullable<Json>
          audio_status?: string
          audio_url?: string | null
          author_id?: string | null
          author_name?: string | null
          category_id?: string | null
          content?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          image_url?: string | null
          is_breaking?: boolean
          is_featured?: boolean
          is_sample?: boolean
          manual_views?: number
          manual_views_cap?: number
          meta_description?: string | null
          meta_title?: string | null
          optimization_data?: NonNullable<Json>
          optimization_status?: string
          published_at?: string | null
          rejection_note?: string | null
          rewritten_at?: string | null
          scheduled_at?: string | null
          seo_keywords?: string[]
          slug?: string
          source_name?: string | null
          source_url?: string | null
          status?: string
          title?: string
          total_views?: never
          updated_at?: string
          upgrade_attempted_at?: string | null
          video_url?: string | null
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "posts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          facebook_url: string | null
          full_name: string | null
          id: string
          phone: string | null
          twitter_url: string | null
          updated_at: string
          website_url: string | null
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          facebook_url?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          twitter_url?: string | null
          updated_at?: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          facebook_url?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          twitter_url?: string | null
          updated_at?: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      reader_feelings: {
        Row: {
          feeling: string
          post_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          feeling: string
          post_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          feeling?: string
          post_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reader_feelings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          permissions: string[]
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          permissions?: string[]
          role: string
          updated_at?: string
        }
        Update: {
          permissions?: string[]
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      saved_searches: {
        Row: {
          alerts_enabled: boolean
          created_at: string
          id: string
          last_seen_at: string
          name: string
          params: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alerts_enabled?: boolean
          created_at?: string
          id?: string
          last_seen_at?: string
          name: string
          params?: string
          user_id: string
        }
        Update: {
          alerts_enabled?: boolean
          created_at?: string
          id?: string
          last_seen_at?: string
          name?: string
          params?: string
          user_id?: string
        }
        Relationships: []
      }
      site_pages: {
        Row: {
          author_id: string | null
          content: string
          created_at: string
          featured_image: string | null
          id: string
          manual_views: number
          scheduled_at: string | null
          seo_description: string | null
          slug: string
          status: string
          title: string
          updated_at: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          content?: string
          created_at?: string
          featured_image?: string | null
          id?: string
          manual_views?: number
          scheduled_at?: string | null
          seo_description?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
          view_count?: number
        }
        Update: {
          author_id?: string | null
          content?: string
          created_at?: string
          featured_image?: string | null
          id?: string
          manual_views?: number
          scheduled_at?: string | null
          seo_description?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
          view_count?: number
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: string | null
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: string | null
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string | null
        }
        Relationships: []
      }
      story_audio_queue: {
        Row: {
          post_id: string
          reason: string
          requested_at: string
          requested_by: string | null
        }
        ComputedFields: never
        Insert: {
          post_id: string
          reason?: string
          requested_at?: string
          requested_by?: string | null
        }
        Update: {
          post_id?: string
          reason?: string
          requested_at?: string
          requested_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "story_audio_queue_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      tts_usage: {
        Row: {
          chars: number
          month: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chars?: number
          month: string
          updated_at?: string
        }
        Update: {
          chars?: number
          month?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_account_status: {
        Row: {
          status: string
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          status?: string
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          status?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_custom_roles: {
        Row: {
          created_at: string
          role_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_custom_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "custom_roles"
            referencedColumns: ["id"]
          },
        ]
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
      web_stories: {
        Row: {
          author_id: string | null
          category: string | null
          cover_image: string | null
          created_at: string
          id: string
          slides: NonNullable<Json>
          sort_order: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          category?: string | null
          cover_image?: string | null
          created_at?: string
          id?: string
          slides?: NonNullable<Json>
          sort_order?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          category?: string | null
          cover_image?: string | null
          created_at?: string
          id?: string
          slides?: NonNullable<Json>
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      article_optimization_ready: {
        Args: {
          _data: Json
          _description: string
          _status: string
          _title: string
        }
        Returns: boolean
      }
      author_profile: {
        Args: { _id: string }
        Returns: {
          avatar_url: string
          bio: string
          facebook_url: string
          id: string
          joined_at: string
          role: string
          twitter_url: string
          username: string
          website_url: string
          youtube_url: string
        }[]
      }
      commenter_history: {
        Args: { _user_id: string }
        Returns: {
          body: string
          created_at: string
          id: string
          likes_count: number
          post_slug: string
          post_title: string
        }[]
      }
      grow_manual_views: { Args: Record<PropertyKey, never>; Returns: number }
      has_permission: {
        Args: { _perm: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hit_rate_limit: {
        Args: { _bucket: string; _max: number; _window_seconds: number }
        Returns: boolean
      }
      increment_post_views: { Args: { _slug: string }; Returns: undefined }
      is_reporter: { Args: { _user_id: string }; Returns: boolean }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      is_trusted_operator: { Args: { _user_id: string }; Returns: boolean }
      is_writer: { Args: { _user_id: string }; Returns: boolean }
      like_post: { Args: { _post_id: string }; Returns: number }
      log_ad_event: {
        Args: {
          _ad_id: string
          _device?: string
          _kind: string
          _slot: string
          _source?: string
        }
        Returns: undefined
      }
      my_permissions: { Args: Record<PropertyKey, never>; Returns: string[] }
      perm_aliases: { Args: { _perm: string }; Returns: string[] }
      post_read_stats:
        | {
            Args: { _days?: number }
            Returns: {
              avg_scroll: number
              avg_seconds: number
              category_np: string
              depth_100: number
              depth_25: number
              depth_50: number
              depth_75: number
              post_id: string
              published_at: string
              reached_comments: number
              reached_end: number
              reached_related: number
              readers: number
              slug: string
              title: string
              total_seconds: number
            }[]
          }
        | {
            Args: { _days: number; _from: string; _to: string }
            Returns: {
              avg_scroll: number
              avg_seconds: number
              category_np: string
              depth_100: number
              depth_25: number
              depth_50: number
              depth_75: number
              post_id: string
              published_at: string
              reached_comments: number
              reached_end: number
              reached_related: number
              readers: number
              slug: string
              title: string
              total_seconds: number
            }[]
          }
      post_view_counts: {
        Args: { _post_id: string }
        Returns: {
          manual_views: number
          total_views: number
          views: number
        }[]
      }
      publish_due_posts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      published_appearance: {
        Args: Record<PropertyKey, never>
        Returns: {
          config: Json
          id: string
          kind: string
          name: string
        }[]
      }
      queue_story_audio: { Args: { _ids: string[] }; Returns: number }
      react_guest_to_post: {
        Args: { _feeling: string; _post_id: string; _visitor_hash: string }
        Returns: undefined
      }
      react_to_post: {
        Args: { _feeling: string; _post_id: string }
        Returns: undefined
      }
      reassign_user_content: {
        Args: { _from: string; _name: string; _to: string }
        Returns: Json
      }
      record_ai_usage: {
        Args: { _engine: string; _tokens: number }
        Returns: undefined
      }
      record_page_view: { Args: { _slug: string }; Returns: undefined }
      record_post_read: {
        Args: {
          _post_id: string
          _scroll_depth: number
          _seconds: number
          _section: string
          _session_id: string
        }
        Returns: undefined
      }
      reserve_article_optimization: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      reserve_tts_chars: {
        Args: { _allowed: number; _chars: number; _month: string }
        Returns: boolean
      }
      resume_trusted_news_import: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      views_cap_for: {
        Args: { _hot: boolean; _id: string; _title: string }
        Returns: number
      }
      vote_comment: {
        Args: { _comment_id: string; _vote: number }
        Returns: undefined
      }
    }
    Enums: {
      app_role:
        | "superadmin"
        | "admin"
        | "editor"
        | "user"
        | "reporter"
        | "writer"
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
      app_role: ["superadmin", "admin", "editor", "user", "reporter", "writer"],
    },
  },
} as const
