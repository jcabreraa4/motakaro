import { PrinterIcon } from 'lucide-react';

import { EditorToolbar } from '@workspace/tiptap/components/editor-toolbar';
import { ToolbarButton, ToolbarSeparator } from '@workspace/ui/components/custom/toolbar';

interface TextToolbarProps extends React.ComponentProps<typeof EditorToolbar> {
  children: React.ReactNode; // Buttons of the Record
}

// For the Documents and the Resources, Which Are Written the Same Way
export function TextToolbar({ media, children }: TextToolbarProps) {
  return (
    <section className="flex w-full items-center overflow-x-auto overflow-y-hidden print:hidden">
      <div className="hidden items-center gap-1 lg:flex">
        {children}
        <ToolbarButton
          icon={PrinterIcon}
          label="Print"
          onClick={() => window.print()}
        />
      </div>
      <ToolbarSeparator className="hidden lg:flex" />
      <EditorToolbar media={media} />
    </section>
  );
}
