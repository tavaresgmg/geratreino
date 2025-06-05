import type { NextConfig } from "next";

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' *.supabase.co;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: *.supabase.co *.supabase.in;
  font-src 'self' data:;
  connect-src 'self' *.supabase.co *.supabase.in wss://*.supabase.co api.stripe.com;
  media-src 'self' *.supabase.co *.supabase.in;
  frame-src 'self' *.stripe.com;
  worker-src 'self' blob:;
`;

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: ContentSecurityPolicy.replace(/\s{2,}/g, ' ').trim()
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin'
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains'
  }
];

const nextConfig: NextConfig = {
  // Configurações de compilação e otimização
  reactStrictMode: true,
  poweredByHeader: false,
  
  // Temporariamente ignorar erros de ESLint no build (remover após corrigir)
  eslint: {
    ignoreDuringBuilds: process.env.FORCE_BUILD === 'true',
  },
  
  // Configuração de imagens
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.in',
        pathname: '/storage/v1/object/public/**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60,
  },
  
  // Headers de segurança
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
  
  // Redirects úteis
  async redirects() {
    return [
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
      {
        source: '/login',
        destination: '/auth/login',
        permanent: true,
      },
      {
        source: '/signup',
        destination: '/auth/sign-up',
        permanent: true,
      },
    ];
  },
  
  // Configurações experimentais
  experimental: {
    // Melhor tree shaking
    optimizePackageImports: ['lucide-react', '@radix-ui/react-*'],
  },
  
  // Configuração de compilação
  compiler: {
    // Remove console.logs em produção (redundante com nosso logger, mas útil)
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },
  
  
  // Configuração de ambiente
  env: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },
  
  // Configurações de output
  output: 'standalone',
  
  // Configuração de trailing slash
  trailingSlash: false,
};

export default nextConfig;
