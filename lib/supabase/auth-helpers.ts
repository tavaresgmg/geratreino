import { createClient } from './server';
import { NextRequest } from 'next/server';

/**
 * Helper para adicionar user ID aos headers para rate limiting
 * Deve ser chamado no início de APIs autenticadas
 */
export async function setUserIdHeader(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user?.id) {
      // Headers são read-only no Next.js, mas podemos adicionar via clone
      // O middleware irá ler este valor de outra forma
      // Por enquanto, vamos logar apenas para debug
      // TODO: Implementar uma forma melhor de passar user ID para o middleware
    }
  } catch {
    // Silently fail - rate limiting will use IP as fallback
  }
}