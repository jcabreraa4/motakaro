import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useQuery } from 'convex/react';
import { BoldIcon, ItalicIcon, PenIcon, PrinterIcon, Redo2Icon, RemoveFormattingIcon, SpellCheckIcon, TrashIcon, UnderlineIcon, Undo2Icon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Document } from '@workspace/backend/schema';
import { extractType } from '@workspace/render/utils/extract-type';
import { EditorAlign } from '@workspace/tiptap/components/editor-align';
import { EditorColor } from '@workspace/tiptap/components/editor-color';
import { EditorHighlight } from '@workspace/tiptap/components/editor-highlight';
import { EditorImage } from '@workspace/tiptap/components/editor-image';
import { EditorLink } from '@workspace/tiptap/components/editor-link';
import { EditorLists } from '@workspace/tiptap/components/editor-lists';
import { EditorSize } from '@workspace/tiptap/components/editor-size';
import { EditorSpacing } from '@workspace/tiptap/components/editor-spacing';
import { EditorTable } from '@workspace/tiptap/components/editor-table';
import { useTiptap } from '@workspace/tiptap/hooks/use-tiptap';
import { ToolbarButton, ToolbarSeparator } from '@workspace/ui/components/custom/toolbar';

import { DocumentsRemove } from '@/components/documents/documents-remove';
import { DocumentsUpdate } from '@/components/documents/documents-update';
import { useLocation } from '@/hooks/use-location';

export function DocumentsToolbar({ document }: { document: Document }) {
  const { push } = useRouter();
  const { base } = useLocation();
  const { actions, format } = useTiptap();

  const [picking, setPicking] = useState(false); // Loads the Images on the First Opening

  const multimedia = useQuery(api.multimedia.list, picking ? { organizationId: document.organizationId } : 'skip');
  const images = multimedia?.filter((file) => extractType(file.type) === 'image').map((file) => ({ id: file._id, name: file.name || 'Untitled File', src: `/api/multimedia/${file._id}`, preview: file.url, hidden: !!file.organizationId && !file.clientVisible }));

  return (
    <section className="flex w-full items-center overflow-x-auto overflow-y-hidden print:hidden">
      <div className="hidden items-center gap-1 lg:flex">
        <DocumentsUpdate document={document}>
          <ToolbarButton
            icon={PenIcon}
            label="Update"
          />
        </DocumentsUpdate>
        <DocumentsRemove
          id={document._id}
          onSuccess={() => push(`${base}/documents` as Route)}
        >
          <ToolbarButton
            icon={TrashIcon}
            label="Delete"
          />
        </DocumentsRemove>
        <ToolbarButton
          icon={PrinterIcon}
          label="Print"
          onClick={() => window.print()}
        />
      </div>
      <ToolbarSeparator className="hidden lg:flex" />
      <div className="flex items-center gap-1">
        <ToolbarButton
          icon={Undo2Icon}
          onClick={actions.undo.execute}
          isActive={actions.undo.canExecute}
        />
        <ToolbarButton
          icon={Redo2Icon}
          onClick={actions.redo.execute}
          isActive={actions.redo.canExecute}
        />
        <ToolbarButton
          icon={SpellCheckIcon}
          onClick={actions.toggleSpellcheck}
          className="hidden lg:flex"
        />
        <ToolbarButton
          icon={RemoveFormattingIcon}
          onClick={actions.unsetAllMarks}
          className="hidden lg:flex"
        />
      </div>
      <ToolbarSeparator />
      <EditorSize />
      <ToolbarSeparator />
      <div className="flex items-center gap-1">
        <ToolbarButton
          icon={BoldIcon}
          isActive={format.bold.isActive}
          onClick={format.bold.toggle}
        />
        <ToolbarButton
          icon={ItalicIcon}
          isActive={format.italic.isActive}
          onClick={format.italic.toggle}
        />
        <ToolbarButton
          icon={UnderlineIcon}
          isActive={format.underline.isActive}
          onClick={format.underline.toggle}
        />
        <EditorColor />
        <EditorHighlight />
      </div>
      <ToolbarSeparator />
      <div className="flex items-center gap-1">
        <EditorLink />
        <EditorImage
          images={images}
          onOpen={() => setPicking(true)}
        />
        <EditorTable />
        <EditorAlign />
        <EditorSpacing />
        <EditorLists />
      </div>
    </section>
  );
}
