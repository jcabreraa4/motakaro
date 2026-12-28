import { useEffect, useState } from 'react';

import type { Editor, EditorEvents } from '@tiptap/react';
import { useMutation, useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Cursor } from '@workspace/backend/schema';
import { isOwnMove, readCursor, showCursors } from '@workspace/tiptap/cursors';

const interval = 400;

// Shows the Cursors of the Others, and Sends the Own One While It Moves
export function useCursors(editor: Editor | null, target: Cursor['target']) {
  const [sessionId] = useState(() => crypto.getRandomValues(new Uint32Array(4)).join('-')); // `randomUUID` Needs HTTPS

  const cursors = useQuery(api.cursors.list, { target, sessionId });
  const upsertCursor = useMutation(api.cursors.upsert);
  const removeCursor = useMutation(api.cursors.remove);

  useEffect(() => {
    if (editor && cursors) showCursors(editor, cursors);
  }, [editor, cursors]);

  useEffect(() => {
    if (!editor) return;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function sendCursor() {
      timer = undefined;
      const cursor = readCursor(editor!);
      if (cursor) void upsertCursor({ target, sessionId, ...cursor });
      else handleMove();
    }

    function handleMove() {
      timer ??= setTimeout(sendCursor, interval);
    }

    function handleTransaction({ transaction }: EditorEvents['transaction']) {
      if (editor!.isFocused && isOwnMove(transaction)) handleMove();
    }

    editor.on('focus', handleMove);
    editor.on('transaction', handleTransaction);
    return () => {
      clearTimeout(timer);
      editor.off('focus', handleMove);
      editor.off('transaction', handleTransaction);
      void removeCursor({ target, sessionId });
    };
  }, [editor, target, sessionId, upsertCursor, removeCursor]);
}
