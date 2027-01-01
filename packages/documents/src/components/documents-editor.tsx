import { useEffect } from 'react';

import { useTiptapSync } from '@convex-dev/prosemirror-sync/tiptap';
import { EditorContent, useEditor } from '@tiptap/react';

import { api } from '@workspace/backend/_generated/api';
import type { Cursor } from '@workspace/backend/schema';
import { useCursors } from '@workspace/documents/hooks/use-cursors';
import { editorExtensions } from '@workspace/tiptap/components/editor-video';
import { Cursors } from '@workspace/tiptap/cursors';
import { useTiptap } from '@workspace/tiptap/hooks/use-tiptap';

interface DocumentsEditorProps {
  id: Cursor['target'];
}

// Documents and Resources
export function DocumentsEditor({ id }: DocumentsEditorProps) {
  const { setTiptap } = useTiptap();

  const realtime = useTiptapSync(api.prosemirror, id);

  useEffect(() => {
    if (realtime.isLoading || realtime.initialContent !== null || !realtime.create) return;
    void realtime.create({ type: 'doc', content: [] });
  }, [realtime]);

  const editor = useEditor(
    {
      content: realtime.initialContent ?? undefined,
      onCreate({ editor }) {
        setTiptap(editor);
      },
      onDestroy() {
        setTiptap(null);
      },
      onUpdate({ editor }) {
        setTiptap(editor);
      },
      onSelectionUpdate({ editor }) {
        setTiptap(editor);
      },
      onTransaction({ editor }) {
        setTiptap(editor);
      },
      onFocus({ editor }) {
        setTiptap(editor);
      },
      onBlur({ editor }) {
        setTiptap(editor);
      },
      onContentError({ editor }) {
        setTiptap(editor);
      },
      editorProps: {
        attributes: {
          class: 'focus:outline-none min-h-263.5 xl:px-14 xl:py-10'
        }
      },
      extensions: realtime.extension ? [...editorExtensions, realtime.extension, Cursors] : editorExtensions,
      immediatelyRender: false,
      editable: !realtime.isLoading && realtime.initialContent !== null
    },
    [id, realtime.extension, realtime.initialContent]
  );

  useCursors(editor, id);

  return (
    <section className="h-full overflow-x-hidden overflow-y-auto">
      <div className="mx-auto min-h-263.5 w-full rounded-md p-2 xl:max-w-204 xl:border xl:p-0">{!realtime.isLoading && <EditorContent editor={editor} />}</div>
    </section>
  );
}
