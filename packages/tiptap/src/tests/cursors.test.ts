import { EditorState } from '@tiptap/pm/state';
import type { Step } from '@tiptap/pm/transform';
import { collab, getVersion, receiveTransaction, sendableSteps } from 'prosemirror-collab';
import { describe, expect, it } from 'vitest';

import { type Cursor, cursorsPlugin, findCursors } from '../cursors';
import { fromMarkdown, schema } from '../markdown';

const doc = schema.node('doc', null, fromMarkdown('First paragraph.\n\nSecond paragraph.'));

// Changes in the Order of the Server
type Changes = { step: Step; editor: string }[];

class TestEditor {
  state: EditorState;

  constructor(
    private changes: Changes,
    private name: string
  ) {
    this.state = EditorState.create({ doc, plugins: [collab({ clientID: name }), cursorsPlugin()] });
  }

  type(position: number, text: string) {
    this.state = this.state.apply(this.state.tr.insertText(text, position));
  }

  delete(from: number, to: number) {
    this.state = this.state.apply(this.state.tr.delete(from, to));
  }

  receive() {
    const news = this.changes.slice(getVersion(this.state));
    this.state = this.state.apply(
      receiveTransaction(
        this.state,
        news.map(({ step }) => step),
        news.map(({ editor }) => editor),
        { mapSelectionBackward: true }
      )
    );
  }

  send() {
    this.receive();
    for (const step of sendableSteps(this.state)?.steps ?? []) this.changes.push({ step, editor: this.name });
    this.receive();
  }

  show(cursor: Partial<Cursor>) {
    const cursors = [{ id: 'a', name: 'Ada', anchor: 0, head: 0, version: 0, ...cursor }];
    const { key } = this.state.plugins.at(-1)!.spec;
    this.state = this.state.apply(this.state.tr.setMeta(key!, cursors));
  }

  get head() {
    return findCursors(this.state)[0]?.head;
  }
}

function createEditors() {
  const changes: Changes = [];
  return { ada: new TestEditor(changes, 'ada'), grace: new TestEditor(changes, 'grace') };
}

describe('cursors', () => {
  it('moves the cursor with the text that is written before it', () => {
    const { ada, grace } = createEditors();
    grace.show({ head: 7 });
    grace.type(1, 'Hey ');
    expect(grace.head).toBe(11);
    grace.send();
    expect(grace.head).toBe(11);
    ada.type(1, 'Oh ');
    ada.send();
    grace.receive();
    expect(grace.head).toBe(14);
  });

  it('keeps the cursor in its place until the text it belongs to arrives', () => {
    const { ada, grace } = createEditors();
    grace.show({ head: 3 });
    ada.type(3, 'Hello');
    ada.send();
    grace.show({ head: 8, version: 1 });
    expect(grace.head).toBe(3);
    grace.receive();
    expect(grace.head).toBe(8);
  });

  it('does not show cursors older than the editor', () => {
    const { grace } = createEditors();
    grace.show({ head: 3, version: -1 });
    expect(grace.head).toBeUndefined();
  });

  it('never loses its place when both write at the same time', () => {
    let seed = 7;
    const random = (max: number) => (seed = (seed * 48271) % 2147483647) % max;

    for (let round = 0; round < 200; round++) {
      const { ada, grace } = createEditors();
      for (let turn = 0; turn < 12; turn++) {
        const editor = random(2) ? ada : grace;
        const position = 1 + random(12);
        if (random(3)) editor.type(position, 'x'.repeat(1 + random(4)));
        else editor.delete(position, position + 1 + random(3));
        if (random(2)) editor.send();
      }

      // The Mark Is the Place Where the Cursor Must Be
      grace.send();
      ada.send();
      const head = 1 + random(12);
      const version = getVersion(ada.state);
      ada.type(head, '|');
      grace.type(1 + random(12), 'yy');
      if (random(2)) grace.send();
      grace.show({ head, version });
      ada.send();
      grace.send();
      expect(grace.state.doc.textBetween(grace.head! - 1, grace.head!)).toMatch(/[|y]/);
      ada.receive();
      expect(ada.state.doc.eq(grace.state.doc)).toBe(true);
    }
  });
});
