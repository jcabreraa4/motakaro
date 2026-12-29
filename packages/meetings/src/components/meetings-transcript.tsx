import type { MeetingData } from '@workspace/meetings/utils/meetings-data';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';

export function MeetingsTranscript({ meeting }: { meeting: MeetingData }) {
  if (!meeting.transcript) return null;

  return (
    <TitledSection title="Transcript">
      <p className="max-h-96 overflow-y-auto text-sm whitespace-pre-wrap text-muted-foreground">{meeting.transcript}</p>
    </TitledSection>
  );
}
