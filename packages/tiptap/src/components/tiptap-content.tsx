import type { JSONContent } from '@tiptap/core';
import { renderToReactElement } from '@tiptap/static-renderer/pm/react';

import { extensions } from '@workspace/tiptap/extensions';

// Shows a Text in the Server, Without the Editor
export function TiptapContent({ content }: { content: string }) {
  return <div className="tiptap [&>:first-child]:mt-0">{renderToReactElement({ extensions, content: JSON.parse(content) as JSONContent })}</div>;
}
