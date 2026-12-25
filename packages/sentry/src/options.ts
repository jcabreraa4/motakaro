// Shared by the Browser and the Server
export const sentryOptions = {
  // One in Ten Requests Is Measured
  tracesSampleRate: 0.1,
  // Never Send IPs, Cookies or Headers
  sendDefaultPii: false
};
