import type { MeetingData } from '@workspace/meetings/utils/meetings-data';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';

export function MeetingsMessage({ meeting }: { meeting: MeetingData }) {
  return (
    <TitledSection title="Message">
      <p className="text-sm wrap-break-word whitespace-pre-wrap text-muted-foreground">{meeting.message || 'Nothing was written when booking.'}</p>
    </TitledSection>
  );
}
