import { useEffect, useRef } from 'react';

import { type Editor, EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { BoldIcon, ItalicIcon, ListIcon, ListOrderedIcon } from 'lucide-react';

import type { RichFormat } from '@workspace/tiptap/format';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';
import { cn } from '@workspace/ui/lib/utils';

const buttons = [
  { label: 'Bold', icon: BoldIcon, name: 'bold', toggle: (editor: Editor) => editor.chain().focus().toggleBold().run() },
  { label: 'Italic', icon: ItalicIcon, name: 'italic', toggle: (editor: Editor) => editor.chain().focus().toggleItalic().run() },
  { label: 'Bullets', icon: ListIcon, name: 'bulletList', toggle: (editor: Editor) => editor.chain().focus().toggleBulletList().run() },
  { label: 'Numbers', icon: ListOrderedIcon, name: 'orderedList', toggle: (editor: Editor) => editor.chain().focus().toggleOrderedList().run() }
];

function RichToolbar({ editor }: { editor: Editor }) {
  const active = useEditorState({ editor, selector: ({ editor }) => buttons.filter(({ name }) => editor.isActive(name)).map(({ name }) => name) });

  return (
    <div
      className="flex items-center gap-0.5"
      onMouseDown={(e) => e.preventDefault()} // Keeps the Selection
    >
      {buttons.map(({ label, icon, name, toggle }) => (
        <ToolbarButton
          key={name}
          size="icon-sm"
          icon={icon}
          label={label}
          tabIndex={-1}
          isActive={active.includes(name)}
          onClick={() => toggle(editor)}
        />
      ))}
    </div>
  );
}

interface RichFieldProps {
  label: string;
  value: string;
  placeholder: string;
  format: RichFormat;
  onChange?: (value: string) => void;
  onSave?: (value: string) => void; // When Leaving
  disabled?: boolean;
  tools?: React.ReactNode; // After the Buttons
  action?: React.ReactNode; // End of the Toolbar
  children?: React.ReactNode; // Below the Text
  className?: string;
}

// Small Editor with the Basics
export function RichField({ label, value, placeholder, format, onChange, onSave, disabled = false, tools, action, children, className }: RichFieldProps) {
  const loaded = useRef<{ value: string; text: string }>(undefined);

  // Untouched Values Stay Exact
  function readValue(editor: Editor) {
    const text = format.serialize(editor.getJSON());
    return text === loaded.current?.text ? loaded.current.value : text;
  }

  const editor = useEditor({
    immediatelyRender: false,
    extensions: format.extensions,
    content: format.parse(value),
    editable: !disabled,
    editorProps: {
      attributes: { role: 'textbox', 'aria-label': label, 'aria-multiline': 'true', class: 'rich-text h-full outline-none' }
    },
    onUpdate: ({ editor }) => onChange?.(readValue(editor)),
    onBlur: ({ editor }) => {
      const next = readValue(editor);
      if (next !== value) onSave?.(next);
    }
  });

  const isEmpty = useEditorState({ editor, selector: ({ editor }) => editor?.isEmpty ?? !value });

  // Changes from Outside
  useEffect(() => {
    if (!editor) return;
    const text = format.serialize(editor.getJSON());
    if (text !== value) {
      if (loaded.current && text !== loaded.current.text) return; // Being Written
      editor.chain().setMeta('addToHistory', false).setContent(format.parse(value), { emitUpdate: false }).run();
    }
    loaded.current = { value, text: format.serialize(editor.getJSON()) };
  }, [editor, format, value]);

  useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [editor, disabled]);

  return (
    <div className={cn('flex flex-col rounded-md border text-base shadow-xs transition-colors has-[.ProseMirror-focused]:border-ring has-[.ProseMirror-focused]:ring-3 has-[.ProseMirror-focused]:ring-ring/50 md:text-sm dark:bg-input/30', disabled && 'opacity-50', className)}>
      <div className="flex h-9 items-center justify-between gap-2 border-b px-1">
        <div className="flex items-center gap-0.5">
          {editor && <RichToolbar editor={editor} />}
          {tools}
        </div>
        {action}
      </div>
      <div
        className="relative max-h-96 min-h-20 flex-1 cursor-text overflow-y-auto px-2.5 py-2 leading-relaxed wrap-break-word"
        onClick={() => !editor?.isFocused && editor?.commands.focus()}
      >
        {isEmpty && <p className="pointer-events-none absolute text-muted-foreground select-none">{placeholder}</p>}
        <EditorContent
          editor={editor}
          className="h-full"
        />
      </div>
      {children}
    </div>
  );
}
