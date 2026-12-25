import { type ChangeEvent, useRef } from 'react';

import type { UseEveAgentReturn } from 'eve/react';
import { PlusIcon, SendHorizontalIcon, SquareIcon } from 'lucide-react';
import { toast } from 'sonner';

import { AgentsFile } from '@workspace/agents/components/agents-file';
import type { Thread } from '@workspace/agents/components/agents-threads';
import { AgentsVoice } from '@workspace/agents/components/agents-voice';
import { useAgents } from '@workspace/agents/hooks/use-agents';
import { useAgentsStore } from '@workspace/agents/store/agents-store';
import { fileLimits } from '@workspace/agents/utils/file-limits';
import { readFile } from '@workspace/agents/utils/read-file';
import { AttachmentGroup } from '@workspace/ui/components/attachment';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@workspace/ui/components/input-group';

interface AgentsInputProps {
  agent: UseEveAgentReturn;
  onSend: (thread: Pick<Thread, 'sessionId' | 'name'>) => Promise<unknown>;
  onTranscribe: (audio: Blob) => Promise<string>;
}

export function AgentsInput({ agent, onSend, onTranscribe }: AgentsInputProps) {
  const { input, setInput, files, setFiles } = useAgents();
  const fileRef = useRef<HTMLInputElement>(null);

  const busy = agent.status === 'busy' || agent.status === 'resuming';
  const disabled = busy || (!input.trim() && files.length === 0);

  function handleFiles(e: ChangeEvent<HTMLInputElement>) {
    // Check Types
    const selected = Array.from(e.target.files ?? []);
    const allowed = selected.filter((file) => fileLimits.types.includes(file.type));
    if (allowed.length < selected.length) toast.error('Only images and pdfs can be attached.');

    // Insert Files
    setFiles([...files, ...allowed]);

    // Reset Input
    e.target.value = '';
  }

  async function sendMessage() {
    const parts = await Promise.all(files.map(async (file) => ({ type: 'file' as const, mediaType: file.type, filename: file.name, data: await readFile(file) })));
    const { sessionId } = await agent.send(input.trim() ? [{ type: 'text', text: input }, ...parts] : parts);
    await onSend({ sessionId, name: input || files[0]!.name });
  }

  function handleSubmit() {
    // Check Status
    if (disabled) return;

    // Check Limits
    if (files.length > fileLimits.count || files.reduce((total, file) => total + file.size, 0) > fileLimits.size) {
      toast.error(`Attach up to ${fileLimits.count} files, ${fileLimits.size / (1024 * 1024)} MB in total.`);
      return;
    }

    // Send Message
    sendMessage().catch(() => toast.error('An internal error has occurred.'));

    // Clean Inputs
    setInput('');
    setFiles([]);
  }

  // Keep What Was Written While Recording
  function handleText(text: string) {
    const written = useAgentsStore.getState().input.trim();
    setInput(written ? `${written} ${text}` : text);
  }

  function handleStop() {
    agent.cancel().catch(() => toast.error('An internal error has occurred.'));
  }

  return (
    <InputGroup>
      <input
        multiple
        type="file"
        ref={fileRef}
        className="hidden"
        accept={fileLimits.types.join(',')}
        onChange={handleFiles}
      />
      {files.length > 0 && (
        <InputGroupAddon align="block-start">
          <AttachmentGroup>
            {files.map((file, index) => (
              <AgentsFile
                key={index}
                name={file.name}
                type={file.type}
                onRemove={() => setFiles(files.filter((item) => item !== file))}
              />
            ))}
          </AttachmentGroup>
        </InputGroupAddon>
      )}
      <InputGroupTextarea
        value={input}
        className="min-h-12"
        placeholder="Write a message..."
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
        <div className="flex gap-2">
          <AgentsVoice
            onTranscribe={onTranscribe}
            onText={handleText}
          />
          {busy ? (
            <InputGroupButton
              size="icon-sm"
              variant="outline"
              aria-label="Stop"
              onClick={handleStop}
            >
              <SquareIcon />
            </InputGroupButton>
          ) : (
            <InputGroupButton
              size="icon-sm"
              variant="default"
              aria-label="Send"
              onClick={handleSubmit}
              disabled={disabled}
            >
              <SendHorizontalIcon />
            </InputGroupButton>
          )}
        </div>
      </InputGroupAddon>
    </InputGroup>
  );
}
