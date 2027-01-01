import { InsetSection } from '@workspace/layout/components/inset-section';
import { Separator } from '@workspace/ui/components/separator';

interface RecordSectionProps {
  title: string;
  image?: React.ReactNode; // Before the Title
  details: React.ReactNode; // Name Goes First
  actions?: React.ReactNode;
  note?: React.ReactNode; // First on the Right
  children: React.ReactNode;
}

// Used by Record Pages
export function RecordSection({ title, image, details, actions, note, children }: RecordSectionProps) {
  return (
    // Adapts to Section Width
    <InsetSection className="@container p-0 md:p-0">
      <div className="flex h-full flex-col gap-8 overflow-y-auto p-3 md:p-4 @3xl:flex-row @3xl:gap-0 @3xl:p-0">
        <aside className="flex flex-col gap-6 @3xl:w-96 @3xl:shrink-0 @3xl:overflow-y-auto @3xl:border-r @3xl:p-6">
          <div className="flex min-h-11 shrink-0 items-center gap-4">
            {image}
            <h1 className="line-clamp-2 min-w-0 text-2xl font-semibold wrap-break-word">{title}</h1>
          </div>
          <div className="flex flex-col gap-0.5">{details}</div>
          {actions}
        </aside>
        <Separator className="@3xl:hidden" />
        <div className="flex flex-col gap-8 @3xl:min-w-0 @3xl:flex-1 @3xl:overflow-y-auto @3xl:p-8">
          {note}
          {children}
        </div>
      </div>
    </InsetSection>
  );
}
