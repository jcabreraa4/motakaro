// Shared by the Browser and the Server
export const sentryOptions = {
  // One in Ten Requests Is Measured
  tracesSampleRate: 0.1,
  // Files Redirect to R2, Which Rejects the Headers of Sentry
  tracePropagationTargets: [/^\/(?!api\/multimedia\/)/],
  // Never Send IPs, Cookies or Headers
  sendDefaultPii: false
};
