import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          phone: string | null;
          created_at: string;
        };
        Insert: {
          email: string;
          name: string;
          phone?: string | null;
        };
        Update: {
          name?: string;
          phone?: string | null;
        };
      };
      children: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          age_group: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          name: string;
          age_group: string;
        };
        Update: {
          name?: string;
          age_group?: string;
        };
      };
      extracurricular_classes: {
        Row: {
          id: string;
          name: string;
          instructor: string | null;
          day_of_week: string;
          start_time: string;
          end_time: string;
          location: string;
          age_groups: string[];
          capacity: number;
          created_at: string;
        };
      };
      registrations: {
        Row: {
          id: string;
          user_id: string;
          child_id: string;
          class_id: string;
          status: string;
          registered_at: string;
        };
        Insert: {
          user_id: string;
          child_id: string;
          class_id: string;
          status?: string;
        };
      };
    };
  };
};
