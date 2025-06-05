import { updateSession } from "@/lib/supabase/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { getRateLimiter, getIdentifier, getRetryAfter } from "@/lib/rate-limit";
import { createLogger } from "@/lib/logger";

const logger = createLogger('middleware');

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  // Aplicar rate limiting apenas em rotas de API e auth
  if (pathname.startsWith('/api/') || pathname.startsWith('/auth/')) {
    // Excluir rotas internas/admin
    const excludedPaths = [
      '/api/health',
      '/api/internal',
      '/auth/callback',
      '/auth/confirm',
    ];
    
    const isExcluded = excludedPaths.some(path => pathname.startsWith(path));
    
    if (!isExcluded) {
      const rateLimiter = getRateLimiter(pathname);
      
      if (rateLimiter) {
        try {
          // Tentar extrair user ID do cookie do Supabase para APIs autenticadas
          let userId: string | undefined;
          if (pathname.startsWith('/api/')) {
            try {
              const { createClient } = await import('@/lib/supabase/server');
              const supabase = await createClient();
              const { data: { user } } = await supabase.auth.getUser();
              userId = user?.id;
            } catch {
              // Falhar silenciosamente - usar IP como fallback
            }
          }
          
          const identifier = await getIdentifier(request, userId);
          const { success, limit, reset, remaining } = await rateLimiter.limit(identifier);
          
          if (!success) {
            logger.warn({ 
              pathname, 
              identifier, 
              limit, 
              remaining 
            }, 'Rate limit exceeded');
            
            const retryAfter = getRetryAfter(reset);
            
            return new NextResponse(
              JSON.stringify({
                error: 'Too many requests',
                message: 'Please try again later',
                retryAfter,
              }),
              {
                status: 429,
                headers: {
                  'Content-Type': 'application/json',
                  'X-RateLimit-Limit': limit.toString(),
                  'X-RateLimit-Remaining': remaining.toString(),
                  'X-RateLimit-Reset': new Date(reset).toISOString(),
                  'Retry-After': retryAfter.toString(),
                },
              }
            );
          }
          
          // Adicionar headers de rate limit na resposta de sucesso
          const response = await updateSession(request);
          response.headers.set('X-RateLimit-Limit', limit.toString());
          response.headers.set('X-RateLimit-Remaining', remaining.toString());
          response.headers.set('X-RateLimit-Reset', new Date(reset).toISOString());
          
          return response;
        } catch (error) {
          // Se rate limiting falhar, continuar sem bloquear
          logger.error({ error }, 'Rate limiting error');
        }
      }
    }
  }
  
  // Para outras rotas ou se rate limiting falhar, continuar normalmente
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
