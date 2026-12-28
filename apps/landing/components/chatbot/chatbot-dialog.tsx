'use client';

import { useState } from 'react';

import { useChat } from '@ai-sdk/react';
import { APICallError, DefaultChatTransport } from 'ai';
import type { UIMessage } from 'ai';
import { BotIcon, XIcon } from 'lucide-react';
import { toast } from 'sonner';

import { Motakaro } from '@workspace/branding/components/motakaro';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Separator } from '@workspace/ui/components/separator';

import { ChatbotInput } from '@/components/chatbot/chatbot-input';
import { ChatbotMain } from '@/components/chatbot/chatbot-main';
import { Paragraph } from '@/components/layout/app-heading';
import { fitChatbotHistory } from '@/utils/chatbot-history';

const initialMessages: UIMessage[] = [
  {
    id: 'welcome',
    role: 'assistant',
    parts: [{ type: 'text', text: "Hi, I'm Motakaro's AI assistant. How can I help you?" }]
  }
];

export function ChatbotDialog() {
  const [open, setOpen] = useState(false);

  const { status, messages, setMessages, sendMessage } = useChat({
    messages: initialMessages,
    transport: new DefaultChatTransport({
      api: '/api/chatbot',
      prepareSendMessagesRequest: ({ id, messages }) => ({ body: { id, messages: fitChatbotHistory(messages) } })
    }),
    onError: (error) => {
      // Obtain Status
      const code = APICallError.isInstance(error) ? error.statusCode : undefined;

      // Remove Message, or every later request would be rejected too
      if (code === 400 || code === 413) {
        setMessages((current) => (current.at(-1)?.role === 'user' ? current.slice(0, -1) : current));
        toast.error('Your message could not be accepted. Try a shorter one or fewer files.');
        return;
      }

      // Show Error
      if (code === 429) toast.error('Too many messages. Please try again later.');
      else showError(error);
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="fixed right-5 bottom-5 z-50 shadow-lg"
        >
          <BotIcon />
          <Paragraph>Assistant</Paragraph>
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="flex h-[80vh] w-full flex-col gap-5 px-0 sm:max-w-[80vw]"
      >
        <DialogHeader className="flex h-fit flex-row items-center justify-between px-6">
          <DialogTitle>
            <Motakaro />
          </DialogTitle>
          <Button
            variant="outline"
            aria-label="Close"
            onClick={() => setOpen(false)}
          >
            <XIcon />
          </Button>
        </DialogHeader>
        <div className="px-6">
          <Separator />
        </div>
        <ChatbotMain
          status={status}
          messages={messages}
        />
        <DialogFooter className="px-6">
          <ChatbotInput
            status={status}
            sendMessage={sendMessage}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
