import type { MeetingData } from '@workspace/meetings/utils/meeting-data';

export function MeetingsMessage({ meeting }: { meeting: MeetingData }) {
  return (
    <section className="flex flex-col gap-2 px-2">
      <h2 className="font-medium select-none">Message</h2>
      <p className="text-sm whitespace-pre-wrap text-muted-foreground">{meeting.message || 'Nothing was written when booking.'}</p>
    </section>
  );
}
