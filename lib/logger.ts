import pino from 'pino';

// Configuração baseada no ambiente
// Turbopack tem problemas com pino-pretty, então usar configuração simples
const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  // Configurações de segurança
  redact: {
    paths: [
      'password',
      'email',
      'token',
      'api_key',
      'apiKey',
      'authorization',
      'credit_card',
      'card_number',
      'cvv',
      'ssn',
      '*.password',
      '*.token',
      '*.apiKey',
      '*.api_key',
      'req.headers.authorization',
      'req.headers.cookie',
    ],
    censor: '[REDACTED]',
  },
  // Serializers customizados
  serializers: {
    req: (req) => ({
      method: req.method,
      url: req.url,
      query: req.query,
      // Não logar body em produção por segurança
      ...(process.env.NODE_ENV !== 'production' && { body: req.body }),
    }),
    res: (res) => ({
      statusCode: res.statusCode,
    }),
    error: pino.stdSerializers.err,
  },
});

// Helpers para contextos específicos
export const createLogger = (context: string) => logger.child({ context });

// Export principal
export default logger;

// Tipos para TypeScript
export type Logger = typeof logger;