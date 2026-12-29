import { useRef, useState } from 'react';

import type { UseChatHelpers } from '@ai-sdk/react';
import type { ChatStatus, UIMessage } from 'ai';
import { FileTextIcon, PlusIcon, SendHorizontalIcon, XIcon } from 'lucide-react';
import { toast } from 'sonner';

import { showError } from '@workspace/sentry/utils/show-error';
import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentMedia, AttachmentTitle } from '@workspace/ui/components/attachment';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@workspace/ui/components/input-group';
import { Spinner } from '@workspace/ui/components/spinner';

import { chatbotLimits } from '@/utils/chatbot-limits';

interface ChatbotInputProps {
  status: ChatStatus;
  sendMessage: UseChatHelpers<UIMessage>['sendMessage'];
}

export function ChatbotInput({ status, sendMessage }: ChatbotInputProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState('');
  const [files, setFiles] = useState<File[]>([]);

  const isBusy = status === 'submitted' || status === 'streaming';
  const disabled = isBusy || (!input.trim() && files.length === 0);

  function handleSubmit() {
    // Check Status
    if (disabled) return;

    // Check Limits
    if (input.length > chatbotLimits.userText) {
      toast.error(`Messages are limited to ${chatbotLimits.userText} characters.`);
      return;
    }
    if (files.length > chatbotLimits.files || files.reduce((total, file) => total + file.size, 0) > chatbotLimits.filesSize) {
      toast.error(`Attach up to ${chatbotLimits.files} files, ${chatbotLimits.filesSize / (1024 * 1024)} MB in total.`);
      return;
    }

    // Convert Files
    const transfer = new DataTransfer();
    files.forEach((file) => transfer.items.add(file));

    // Send Message
    sendMessage({ text: input, files: transfer.files }).catch(showError);

    // Clean Inputs
    setInput('');
    setFiles([]);
  }

  return (
    <InputGroup>
      <input
        multiple
        type="file"
        ref={fileRef}
        className="hidden"
        accept={chatbotLimits.fileTypes.join(',')}
        onChange={(e) => {
          // Convert Files
          const selected = Array.from(e.target.files ?? []);
          const allowed = selected.filter((file) => chatbotLimits.fileTypes.includes(file.type));
          if (allowed.length < selected.length) toast.error('Only images and PDFs.');

          // Insert Files
          setFiles((current) => [...current, ...allowed]);

          // Reset Input
          e.target.value = '';
        }}
      />
      {files.length > 0 && (
        <InputGroupAddon
          align="block-start"
          className="flex-wrap"
        >
          {files.map((file, index) => (
            <Attachment
              size="sm"
              key={index}
            >
              <AttachmentMedia>
                <FileTextIcon />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{file.name}</AttachmentTitle>
              </AttachmentContent>
              <AttachmentActions>
                <AttachmentAction
                  aria-label="Remove"
                  onClick={() => setFiles((current) => current.filter((item) => item !== file))}
                >
                  <XIcon />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
          ))}
        </InputGroupAddon>
      )}
      <InputGroupTextarea
        value={input}
        className="min-h-12"
        aria-label="Message"
        placeholder="Ask about our service..."
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
          }
        }}
      />
      <InputGroupAddon
        align="block-end"
        className="flex justify-between"
      >
        <InputGroupButton
          size="icon-sm"
          variant="outline"
          aria-label="Attach Files"
          onClick={() => fileRef.current?.click()}
        >
          <PlusIcon />
        </InputGroupButton>
        <InputGroupButton
          size="icon-sm"
          variant="default"
          aria-label="Send"
          onClick={handleSubmit}
          disabled={disabled}
        >
          {isBusy ? <Spinner /> : <SendHorizontalIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
