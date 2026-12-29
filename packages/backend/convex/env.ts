import { ConvexError } from 'convex/values';

function getKey(key: string) {
  const keyValue = process.env[key];
  if (!keyValue) throw new ConvexError(`Missing environment variable: ${key}`);
  return keyValue;
}

export const env = {
  // Clerk
  CLERK_ADMINS_JWT_DOMAIN: getKey('CLERK_ADMINS_JWT_DOMAIN'),
  CLERK_ADMINS_WEBHOOK_SECRET: getKey('CLERK_ADMINS_WEBHOOK_SECRET'),

  CLERK_CLIENTS_SECRET_KEY: getKey('CLERK_CLIENTS_SECRET_KEY'),
  CLERK_CLIENTS_JWT_DOMAIN: getKey('CLERK_CLIENTS_JWT_DOMAIN'),
  CLERK_CLIENTS_WEBHOOK_SECRET: getKey('CLERK_CLIENTS_WEBHOOK_SECRET'),

  // Landing
  LANDING_SECRET_KEY: getKey('LANDING_SECRET_KEY'),

  // Calcom
  CALCOM_API_KEY: getKey('CALCOM_API_KEY'),
  CALCOM_WEBHOOK_SECRET: getKey('CALCOM_WEBHOOK_SECRET'),

  // Zernio
  ZERNIO_API_KEY: getKey('ZERNIO_API_KEY'),
  ZERNIO_WEBHOOK_SECRET: getKey('ZERNIO_WEBHOOK_SECRET'),

  // FullEnrich
  FULLENRICH_API_KEY: getKey('FULLENRICH_API_KEY'),

  // OpenRouter
  OPENROUTER_API_KEY: getKey('OPENROUTER_API_KEY'),

  // Resend
  RESEND_API_KEY: getKey('RESEND_API_KEY'),

  // Trigger
  TRIGGER_SECRET_KEY: getKey('TRIGGER_SECRET_KEY'),

  // Cloudflare
  R2_TOKEN: getKey('R2_TOKEN'),
  R2_ACCESS_KEY_ID: getKey('R2_ACCESS_KEY_ID'),
  R2_SECRET_ACCESS_KEY: getKey('R2_SECRET_ACCESS_KEY'),
  R2_ENDPOINT: getKey('R2_ENDPOINT'),

  R2_PUBLIC_BUCKET: getKey('R2_PUBLIC_BUCKET'),
  R2_PUBLIC_DOMAIN: getKey('R2_PUBLIC_DOMAIN'),

  R2_PRIVATE_BUCKET: getKey('R2_PRIVATE_BUCKET')
};
