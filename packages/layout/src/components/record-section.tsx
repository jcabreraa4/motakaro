import { InsetSection } from '@workspace/layout/components/inset-section';
import { Separator } from '@workspace/ui/components/separator';

interface RecordSectionProps {
  aside: React.ReactNode;
  children: React.ReactNode;
}

// Shared by All the Record Pages
export function RecordSection({ aside, children }: RecordSectionProps) {
  return (
    // Adapts to the Section Width, the Chatbot Can Be Open
    <InsetSection className="@container p-0 md:p-0">
      <div className="flex h-full flex-col gap-8 overflow-y-auto p-3 md:p-4 @3xl:flex-row @3xl:gap-0 @3xl:p-0">
        <aside className="flex flex-col gap-8 @3xl:w-96 @3xl:shrink-0 @3xl:gap-6 @3xl:overflow-y-auto @3xl:border-r @3xl:p-6">{aside}</aside>
        <Separator className="@3xl:hidden" />
        <div className="flex flex-col gap-8 @3xl:flex-1 @3xl:overflow-y-auto @3xl:p-8">{children}</div>
      </div>
    </InsetSection>
  );
}
