import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Configuração do Redis (ou usa memory store se não tiver Redis)
const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null;

// Rate limiters por tipo de rota
export const rateLimiters = {
  // API OpenAI - mais restritivo por custo
  openai: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(10, '1h'), // 10 requests por hora
        prefix: 'rl:openai',
        analytics: true,
      })
    : null,

  // Stripe checkout - moderado
  stripe: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(20, '1h'), // 20 requests por hora
        prefix: 'rl:stripe',
        analytics: true,
      })
    : null,

  // Auth endpoints - mais permissivo
  auth: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(50, '1h'), // 50 requests por hora
        prefix: 'rl:auth',
        analytics: true,
      })
    : null,

  // API geral - limites padrão
  api: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(100, '1h'), // 100 requests por hora
        prefix: 'rl:api',
        analytics: true,
      })
    : null,
};

// Helper para identificar o tipo de rate limiter baseado na rota
export function getRateLimiter(pathname: string) {
  if (pathname.includes('/api/openai')) {
    return rateLimiters.openai;
  }
  if (pathname.includes('/api/stripe')) {
    return rateLimiters.stripe;
  }
  if (pathname.includes('/auth')) {
    return rateLimiters.auth;
  }
  if (pathname.startsWith('/api/')) {
    return rateLimiters.api;
  }
  return null;
}

// Helper para extrair identificador (user ID ou IP)
export async function getIdentifier(request: Request, userId?: string): Promise<string> {
  // Se temos um userId (de auth), usar ele
  if (userId) {
    return `user:${userId}`;
  }

  // Fallback para IP
  const forwardedFor = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = forwardedFor?.split(',')[0] || realIp || 'anonymous';
  
  return `ip:${ip}`;
}

// Função para calcular Retry-After baseado no reset time
export function getRetryAfter(reset: number): number {
  const now = Date.now();
  const retryAfter = Math.ceil((reset - now) / 1000);
  return Math.max(retryAfter, 1);
}