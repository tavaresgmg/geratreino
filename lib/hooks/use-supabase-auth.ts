"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

interface UserProfile extends User {
  full_name?: string;
  user_type?: 'personal' | 'client';
}

interface UseSupabaseAuthReturn {
  user: UserProfile | null;
  loading: boolean;
}

// Singleton Supabase client
const supabase = createClient();

export function useSupabaseAuth(): UseSupabaseAuthReturn {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    // Check active sessions and sets the user
    const checkUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user && mounted) {
          // Fetch profile data
          const { data: profileData } = await supabase
            .from("profiles")
            .select("full_name, user_type")
            .eq("id", session.user.id)
            .single();
          
          setUser({
            ...session.user,
            full_name: profileData?.full_name,
            user_type: profileData?.user_type || 'client'
          });
        } else if (mounted) {
          setUser(null);
        }
      } catch (error) {
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    checkUser();

    // Listen for changes on auth state (sign in, sign out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user && mounted) {
          // Fetch profile data
          const { data: profileData } = await supabase
            .from("profiles")
            .select("full_name, user_type")
            .eq("id", session.user.id)
            .single();
          
          setUser({
            ...session.user,
            full_name: profileData?.full_name,
            user_type: profileData?.user_type || 'client'
          });
        } else if (mounted) {
          setUser(null);
        }
        
        // Reset loading state on auth change
        if (mounted && event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return { user, loading };
}