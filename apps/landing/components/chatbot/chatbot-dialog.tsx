'use client';

import { useState } from 'react';

import { useChat } from '@ai-sdk/react';
import { FastLink } from '@fast-link/next';
import { APICallError, DefaultChatTransport } from 'ai';
import type { UIMessage } from 'ai';
import { BotIcon, XIcon } from 'lucide-react';
import { toast } from 'sonner';

import { Motakaro } from '@workspace/branding/components/motakaro';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTrigger } from '@workspace/ui/components/dialog';
import { Separator } from '@workspace/ui/components/separator';

import { ChatbotInput } from '@/components/chatbot/chatbot-input';
import { ChatbotMain } from '@/components/chatbot/chatbot-main';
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
          variant="blackout"
          className="fixed right-5 bottom-5 z-50"
        >
          <BotIcon />
          Assistant
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="flex h-[80vh] w-full flex-col gap-5 px-0 sm:max-w-[80vw]"
      >
        <DialogHeader className="flex h-fit flex-row items-center justify-between px-6">
          <Motakaro />
          <Button
            variant="outline"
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
        <DialogFooter className="flex-col px-6 sm:flex-col">
          <ChatbotInput
            status={status}
            sendMessage={sendMessage}
          />
          <DialogDescription className="text-center text-xs">
            Conversations may be reviewed.{' '}
            <FastLink
              href="/privacy"
              target="_blank"
            >
              Privacy Policy
            </FastLink>
          </DialogDescription>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
