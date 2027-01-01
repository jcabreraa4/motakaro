import type { AgentReasoningDefinition } from 'eve';
import { z } from 'zod';

const reasonings = ['provider-default', 'none', 'minimal', 'low', 'medium', 'high', 'xhigh'] as const satisfies readonly AgentReasoningDefinition[];

export const env = z
  .object({
    // System
    CORS_ORIGINS: z.string().min(1),

    // Clerk
    CLERK_SECRET_KEY: z.string().min(1),
    CLERK_PUBLISHABLE_KEY: z.string().min(1),

    // Convex
    CONVEX_URL: z.url(),

    // OpenRouter
    OPENROUTER_API_KEY: z.string().min(1),
    OPENROUTER_MODEL: z.string().min(1).default('deepseek/deepseek-v4.1-flash-1214'),
    OPENROUTER_TRANSCRIPTION: z.string().min(1).default('elevenlabs/scribe-v3'),
    OPENROUTER_SPEECH: z.string().min(1).default('elevenlabs/eleven-v4-turbo'),
    OPENROUTER_VOICE: z.string().min(1).default('brian'),
    OPENROUTER_AUDIO: z.string().min(1).default('elevenlabs/eleven-v4'),
    OPENROUTER_MUSIC: z.string().min(1).default('google/lyria-4'),
    OPENROUTER_IMAGE: z.string().min(1).default('google/gemini-nano-banana-3'),
    OPENROUTER_VIDEO: z.string().min(1).default('bytedance/seedance-2.6-flash'),
    OPENROUTER_CONTEXT: z.coerce.number().int().positive().default(1048576),
    OPENROUTER_REASONING: z.enum(reasonings).default('provider-default'),

    // Firecrawl
    FIRECRAWL_API_KEY: z.string().min(1),

    // Resend
    RESEND_API_KEY: z.string().min(1),

    // Telegram
    TELEGRAM_BOT_TOKEN: z.string().min(1),

    // Sentry
    SENTRY_DSN: z.url().optional() // Production Only
  })
  .parse(Object.fromEntries(Object.entries(process.env).filter(([, value]) => value))); // Empty Uses Default
