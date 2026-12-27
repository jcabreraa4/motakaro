import { BoldIcon, ItalicIcon, Redo2Icon, RemoveFormattingIcon, SpellCheckIcon, UnderlineIcon, Undo2Icon } from 'lucide-react';

import { EditorAlign } from '@workspace/tiptap/components/editor-align';
import { EditorColor } from '@workspace/tiptap/components/editor-color';
import { EditorHighlight } from '@workspace/tiptap/components/editor-highlight';
import { EditorImage, type EditorImageFile } from '@workspace/tiptap/components/editor-image';
import { EditorLink } from '@workspace/tiptap/components/editor-link';
import { EditorLists } from '@workspace/tiptap/components/editor-lists';
import { EditorSize } from '@workspace/tiptap/components/editor-size';
import { EditorSpacing } from '@workspace/tiptap/components/editor-spacing';
import { EditorTable } from '@workspace/tiptap/components/editor-table';
import { useTiptap } from '@workspace/tiptap/hooks/use-tiptap';
import { ToolbarButton, ToolbarSeparator } from '@workspace/ui/components/custom/toolbar';

interface EditorToolbarProps {
  images?: EditorImageFile[];
  onImages: () => void; // Loads the Images on the First Opening
}

export function EditorToolbar({ images, onImages }: EditorToolbarProps) {
  const { actions, format } = useTiptap();

  return (
    <>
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
          onOpen={onImages}
        />
        <EditorTable />
        <EditorAlign />
        <EditorSpacing />
        <EditorLists />
      </div>
    </>
  );
}
