// Chatbot Limits, shared by the dialog and the API route

export const chatbotLimits = {
  // Conversation
  messages: 30,
  totalText: 200_000,
  bodySize: 4 * 1024 * 1024, // Vercel rejects bodies over 4.5 MB

  // User Messages
  userText: 4_000,
  files: 3,
  filesSize: 2 * 1024 * 1024,
  fileTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf'],

  // Assistant Messages
  assistantText: 32_000,
  outputTokens: 4_000
};
