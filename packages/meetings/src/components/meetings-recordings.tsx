import type { MeetingData } from '@workspace/meetings/utils/meetings-data';
import { RenderVideo } from '@workspace/render/components/render-video';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';

export function MeetingsRecordings({ meeting }: { meeting: MeetingData }) {
  if (!meeting.recordings?.length) return null;

  return (
    <TitledSection title="Recording">
      {meeting.recordings.map((url) => (
        <div
          key={url}
          className="relative aspect-video"
        >
          <RenderVideo
            controls
            src={url}
          />
        </div>
      ))}
    </TitledSection>
  );
}
