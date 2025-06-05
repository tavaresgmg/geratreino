"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

interface UserProfile extends User {
  full_name?: string;
  user_type?: 'personal' | 'client';
}

interface UseUserProfileReturn {
  profile: UserProfile | null;
  loading: boolean;
}

/**
 * Hook compartilhado para gerenciar o perfil do usuário
 * Combina dados de auth.users com public.profiles
 * @returns {UseUserProfileReturn} Objeto contendo profile e loading state
 */
export function useUserProfile(): UseUserProfileReturn {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    const fetchProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          // Buscar dados completos do perfil
          const { data: profileData } = await supabase
            .from("profiles")
            .select("full_name, user_type")
            .eq("id", user.id)
            .single();
          
          // Combinar dados do auth.users com profiles
          setProfile({
            ...user,
            full_name: profileData?.full_name,
            user_type: profileData?.user_type || 'client'
          });
        } else {
          setProfile(null);
        }
      } catch (error) {
        // Em produção, podemos enviar erros para um serviço de monitoramento
        if (process.env.NODE_ENV === 'development') {
          console.error("Error fetching user profile:", error);
        }
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    // Buscar perfil inicial
    fetchProfile();

    // Escutar mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          const { data: profileData } = await supabase
            .from("profiles")
            .select("full_name, user_type")
            .eq("id", session.user.id)
            .single();
          
          setProfile({
            ...session.user,
            full_name: profileData?.full_name,
            user_type: profileData?.user_type || 'client'
          });
        } else {
          setProfile(null);
        }
      }
    );

    // Cleanup subscription
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return { profile, loading };
}