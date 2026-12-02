import { Extension } from '@tiptap/core';
import { Plugin, PluginKey, type EditorState } from '@tiptap/pm/state';
import { Suggestion, type SuggestionProps } from '@tiptap/suggestion';
import { findSlashItems, type SlashItem } from './slashItems';

export type SlashProps = SuggestionProps<SlashItem, SlashItem>;

// Puente entre el editor y el menú de React (SlashMenu), que rellena estas funciones
export type SlashBridge = {
  show: (props: SlashProps) => void;
  hide: () => void;
  onKeyDown: (event: KeyboardEvent) => boolean;
  run: (item: SlashItem) => void;
};

export const createSlashBridge = (): SlashBridge => ({
  show: () => {},
  hide: () => {},
  onKeyDown: () => false,
  run: () => {},
});

const typingKey = new PluginKey<boolean>('slashTyping');

// El menú se abre al escribir "/", no al pasar el cursor por una barra que ya estaba en el texto
const typingPlugin = () =>
  new Plugin<boolean>({
    key: typingKey,
    state: { init: () => false, apply: (tr) => tr.docChanged },
  });

const isAllowedAt = (state: EditorState, from: number) => {
  const $from = state.doc.resolve(from);
  if ($from.parent.type.spec.code) return false;
  if (state.doc.rangeHasMark(from, from + 1, state.schema.marks.code)) return false;
  // Solo al empezar el bloque o tras un espacio: "km/h" o "y/o" no abren el menú
  const before = $from.parent.textBetween(0, $from.parentOffset, undefined, ' ');
  return before === '' || /\s$/.test(before);
};

export const createSlashExtension = (bridge: SlashBridge) =>
  Extension.create({
    name: 'slashMenu',
    priority: 1000, // Enter y las flechas son del menú mientras está abierto

    addProseMirrorPlugins() {
      return [
        typingPlugin(),
        Suggestion<SlashItem, SlashItem>({
          editor: this.editor,
          pluginKey: new PluginKey('slashMenu'),
          char: '/',
          allowedPrefixes: null,
          allow: ({ state, range, isActive }) =>
            Boolean(isActive || typingKey.getState(state)) && isAllowedAt(state, range.from),
          items: ({ query, editor }) => findSlashItems(query, editor),
          command: ({ editor, range, props: item }) => {
            editor.chain().focus().deleteRange(range).run();
            bridge.run(item);
          },
          render: () => ({
            onStart: (props) => bridge.show(props),
            onUpdate: (props) => bridge.show(props),
            onExit: () => bridge.hide(),
            onKeyDown: ({ event }) => bridge.onKeyDown(event),
          }),
        }),
      ];
    },
  });
