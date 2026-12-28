// Browser and Server
export const sentryOptions = {
  // One in Ten Requests
  tracesSampleRate: 0.1,
  // R2 Rejects Sentry Headers
  tracePropagationTargets: [/^\/(?!api\/multimedia\/)/],
  // Never Send Personal Data
  sendDefaultPii: false
};
