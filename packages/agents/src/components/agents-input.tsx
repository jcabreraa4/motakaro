import { type ChangeEvent, type ClipboardEvent, useRef } from 'react';

import type { UseEveAgentReturn } from 'eve/react';
import { PlusIcon, SendHorizontalIcon, SquareIcon } from 'lucide-react';
import { toast } from 'sonner';

import { AgentsPermission, type Permission } from '@workspace/agents/components/agents-permission';
import type { Thread } from '@workspace/agents/components/agents-threads';
import { AgentsUpload } from '@workspace/agents/components/agents-upload';
import { AgentsVoice } from '@workspace/agents/components/agents-voice';
import { AgentsWave } from '@workspace/agents/components/agents-wave';
import { useAgents } from '@workspace/agents/hooks/use-agents';
import { useRecorder } from '@workspace/agents/hooks/use-recorder';
import { useAgentsStore } from '@workspace/agents/store/agents-store';
import { fileLimits } from '@workspace/agents/utils/file-limits';
import { readFile } from '@workspace/agents/utils/read-file';
import type { Branch } from '@workspace/agents/utils/thread-branch';
import { showError } from '@workspace/sentry/utils/show-error';
import { AttachmentGroup } from '@workspace/ui/components/attachment';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@workspace/ui/components/input-group';

interface AgentsInputProps {
  agent: UseEveAgentReturn;
  branch?: Branch;
  permission?: Permission;
  onPermission: (permission: Permission) => Promise<unknown>;
  onSend: (thread: Pick<Thread, 'sessionId' | 'name'> & { source?: string }) => Promise<unknown>;
  onTranscribe: (audio: Blob) => Promise<string>;
}

export function AgentsInput({ agent, branch, permission, onPermission, onSend, onTranscribe }: AgentsInputProps) {
  const { input, setInput, files, setFiles } = useAgents();
  const fileRef = useRef<HTMLInputElement>(null);
  const writtenRef = useRef('');

  const { status, levels, start, stop } = useRecorder({ onTranscribe, onText: handleText });
  const recording = status === 'recording';

  const busy = agent.status === 'busy' || agent.status === 'resuming';
  const disabled = busy || status === 'loading' || (!recording && !input.trim() && files.length === 0);

  function addFiles(selected: File[]) {
    // Check Types
    const allowed = selected.filter((file) => fileLimits.types.includes(file.type));
    if (allowed.length < selected.length) toast.error('Only images, PDFs and audios.');

    // Insert Files
    setFiles([...files, ...allowed]);
  }

  function handleFiles(e: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(e.target.files ?? []));

    // Reset Input
    e.target.value = '';
  }

  // Office Apps Copy Text With a Picture of It, so Text Goes First
  function handlePaste(e: ClipboardEvent<HTMLTextAreaElement>) {
    const pasted = Array.from(e.clipboardData.files);
    if (pasted.length === 0 || e.clipboardData.getData('text/plain')) return;

    e.preventDefault();
    addFiles(pasted);
  }

  async function sendMessage(input: string, files: File[]) {
    const parts = await Promise.all(files.map(async (file) => ({ type: 'file' as const, mediaType: file.type, filename: file.name, data: await readFile(file) })));
    const { sessionId } = await agent.send(input.trim() ? [{ type: 'text', text: input }, ...parts] : parts, {
      clientContext: { page: window.location.pathname, ...(branch && { branch: { sessionId: branch.sessionId, messageId: branch.messageId } }) }
    });
    await onSend({ sessionId, name: branch?.name || input || files[0]!.name, source: branch?.sessionId });
  }

  async function handleSubmit() {
    // Check Status
    if (disabled) return;

    // Finish Recording
    if (recording && !(await stop())) return;
    const { input, files } = useAgentsStore.getState();
    if (!input.trim() && files.length === 0) return;

    // Check Limits
    if (files.length > fileLimits.count || files.reduce((total, file) => total + file.size, 0) > fileLimits.size) {
      toast.error(`Attach up to ${fileLimits.count} files, ${fileLimits.size / (1024 * 1024)} MB in total.`);
      return;
    }

    // Send Message
    sendMessage(input, files).catch(showError);

    // Clean Inputs
    setInput('');
    setFiles([]);
  }

  function handleRecord() {
    writtenRef.current = input;
    return start();
  }

  // Keep What Was Written Before Recording
  function handleText(text: string) {
    setInput(`${writtenRef.current} ${text}`.trim());
  }

  function handleStop() {
    agent.cancel().catch(showError);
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
              <AgentsUpload
                key={index}
                file={file}
                onRemove={() => setFiles(files.filter((item) => item !== file))}
              />
            ))}
          </AttachmentGroup>
        </InputGroupAddon>
      )}
      <InputGroupTextarea
        value={input}
        readOnly={status !== 'idle'}
        className="min-h-12"
        placeholder="Write a message..."
        onChange={(e) => setInput(e.target.value)}
        onPaste={handlePaste}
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
        <div className="flex gap-2">
          <InputGroupButton
            size="icon-sm"
            variant="outline"
            aria-label="Attach Files"
            onClick={() => fileRef.current?.click()}
          >
            <PlusIcon />
          </InputGroupButton>
          <AgentsPermission
            permission={permission}
            onPermission={onPermission}
          />
        </div>
        {recording && <AgentsWave levels={levels} />}
        <div className="flex gap-2">
          <AgentsVoice
            status={status}
            start={handleRecord}
            stop={stop}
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
              variant="motakaro"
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
