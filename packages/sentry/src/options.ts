// Browser and Server
export const sentryOptions = {
  // One in Ten Requests
  tracesSampleRate: 0.1,
  // R2 Rejects Traces
  tracePropagationTargets: [/^\/(?!api\/multimedia\/)/],
  // Without Personal Data
  sendDefaultPii: false
};
