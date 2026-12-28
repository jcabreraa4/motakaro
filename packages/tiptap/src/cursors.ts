import { type Editor, Extension } from '@tiptap/core';
import { type EditorState, Plugin, PluginKey, type Transaction } from '@tiptap/pm/state';
import { Mapping, type StepMap } from '@tiptap/pm/transform';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { getVersion, sendableSteps } from 'prosemirror-collab';

// Positions Only Make Sense in the Version of the Text Where They Were Taken
export interface Cursor {
  id: string;
  name: string;
  anchor: number;
  head: number;
  version: number;
}

interface CursorsState {
  maps: StepMap[]; // One for Each Version Since the Editor Opened
  latest: Cursor[];
  shown: Cursor[];
}

const maxMaps = 1000;
const colors = ['#2563eb', '#db2777', '#15803d', '#c2410c', '#9333ea', '#0e7490', '#dc2626'];

const cursorsKey = new PluginKey<CursorsState>('cursors');

function getColor(name: string) {
  const sum = [...name].reduce((total, letter) => total + letter.codePointAt(0)!, 0);
  return colors[sum % colors.length]!;
}

// Changes That the Server Has Just Confirmed, First the Own Ones and Then the Rest
function getConfirmed(transaction: Transaction, oldState: EditorState, newState: EditorState) {
  const total = getVersion(newState) - getVersion(oldState);
  if (total === 0) return [];
  const waiting = sendableSteps(oldState)?.steps ?? [];
  const rebased: number = transaction.getMeta('rebased') ?? waiting.length - total;
  const own = waiting.slice(0, waiting.length - rebased).map((step) => step.getMap());
  return [...own, ...transaction.mapping.maps.slice(rebased, rebased + total - own.length)];
}

// Where the Cursors Are Now, After the Changes Made Since They Were Sent
export function findCursors(state: EditorState) {
  const { maps, shown } = cursorsKey.getState(state)!;
  const waiting = (sendableSteps(state)?.steps ?? []).map((step) => step.getMap());

  return shown.flatMap((cursor) => {
    const missed = getVersion(state) - cursor.version;
    if (missed > maps.length) return []; // Older Than the Editor
    const mapping = new Mapping([...maps.slice(maps.length - missed), ...waiting]);
    const find = (position: number) => Math.min(mapping.map(position), state.doc.content.size);
    return { ...cursor, anchor: find(cursor.anchor), head: find(cursor.head) };
  });
}

function createCaret(name: string, color: string) {
  const caret = document.createElement('span');
  caret.className = 'text-cursor';
  caret.dataset.name = name;
  caret.style.setProperty('--cursor', color);
  return caret;
}

export const cursorsPlugin = () =>
  new Plugin<CursorsState>({
    key: cursorsKey,
    state: {
      init: () => ({ maps: [], latest: [], shown: [] }),
      apply(transaction, { maps, latest, shown }, oldState, newState) {
        const cursors: Cursor[] = transaction.getMeta(cursorsKey) ?? latest;
        return {
          maps: [...maps, ...getConfirmed(transaction, oldState, newState)].slice(-maxMaps),
          latest: cursors,
          // The Ones Ahead of This Text Stay Where They Were Until It Arrives
          shown: cursors.flatMap((cursor) => (cursor.version <= getVersion(newState) ? cursor : (shown.find(({ id }) => id === cursor.id) ?? [])))
        };
      }
    },
    props: {
      decorations(state) {
        const decorations = findCursors(state).flatMap(({ id, name, anchor, head }) => {
          const color = getColor(name);
          return [Decoration.widget(head, () => createCaret(name, color), { key: `${id}-${name}`, side: 10, ignoreSelection: true }), Decoration.inline(Math.min(anchor, head), Math.max(anchor, head), { class: 'text-selection', style: `--cursor: ${color}` })];
        });
        return DecorationSet.create(state.doc, decorations);
      }
    }
  });

// Shows Where the Others Are Writing
export const Cursors = Extension.create({
  name: 'cursors',
  priority: 1, // After the Sync, Which Knows the Version
  addProseMirrorPlugins: () => [cursorsPlugin()]
});

export function showCursors({ state, view }: Editor, cursors: Cursor[]) {
  view.dispatch(state.tr.setMeta(cursorsKey, cursors));
}

// Changes of the Others Also Move the Own Cursor, but They Already Know It
export function isOwnMove(transaction: Transaction) {
  return (transaction.docChanged || transaction.selectionSet) && transaction.getMeta('rebased') === undefined;
}

// Without Position Until the Server Has the Whole Text
export function readCursor({ state }: Editor) {
  if (sendableSteps(state)) return null;
  const { anchor, head } = state.selection;
  return { anchor, head, version: getVersion(state) };
}
