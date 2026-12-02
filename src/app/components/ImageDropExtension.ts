import { Extension } from '@tiptap/core';
import { Plugin, PluginKey, type EditorState, type Transaction } from '@tiptap/pm/state';
import { insertPoint } from '@tiptap/pm/transform';
import { Decoration, DecorationSet, type EditorView } from '@tiptap/pm/view';
import { uploadImages } from '@/utils/uploadImages';

type UploadState = { placeholders: DecorationSet; uploading: number; error: string };

type UploadAction =
  | { type: 'start'; id: object; pos: number; count: number }
  | { type: 'finish'; id: object; count: number; error: string };

const uploadKey = new PluginKey<UploadState>('imageDrop');

export const getUploadState = (state: EditorState) => uploadKey.getState(state);

const createPlaceholder = (count: number) => () => {
  const element = document.createElement('span');
  element.className = 'image-upload-placeholder';
  element.textContent = count === 1 ? 'Subiendo imagen…' : `Subiendo ${count} imágenes…`;
  return element;
};

const reducer = (tr: Transaction, prev: UploadState): UploadState => {
  // Al escribir alrededor, el hueco se mueve con el texto
  const placeholders = prev.placeholders.map(tr.mapping, tr.doc);
  const action = tr.getMeta(uploadKey) as UploadAction | undefined;

  if (action?.type === 'start') {
    const widget = Decoration.widget(action.pos, createPlaceholder(action.count), {
      id: action.id,
    });
    return {
      placeholders: placeholders.add(tr.doc, [widget]),
      uploading: prev.uploading + action.count,
      error: '',
    };
  }
  if (action?.type === 'finish') {
    const found = placeholders.find(undefined, undefined, (spec) => spec.id === action.id);
    return {
      placeholders: placeholders.remove(found),
      uploading: prev.uploading - action.count,
      error: action.error,
    };
  }
  return { ...prev, placeholders };
};

// La imagen no entra en el artículo hasta que tiene su dirección definitiva: mientras tanto solo
// hay un hueco visual, que no se guarda ni pasa al borrador automático.
const insertUploaded = async (view: EditorView, files: File[], pos: number) => {
  const id = {};
  view.dispatch(view.state.tr.setMeta(uploadKey, { type: 'start', id, pos, count: files.length }));

  const { urls, errors } = await uploadImages(files);
  if (view.isDestroyed) return;

  const { tr, schema, doc } = view.state;
  const placeholder = uploadKey
    .getState(view.state)
    ?.placeholders.find(undefined, undefined, (spec) => spec.id === id)[0];

  if (urls.length > 0 && placeholder) {
    const images = urls.map((src) => schema.nodes.image.create({ src }));
    const target = placeholder.from;
    tr.insert(insertPoint(doc, target, schema.nodes.image) ?? target, images);
  } else if (urls.length > 0) {
    errors.push('Borraste el sitio de la imagen. La tienes en la mediateca.');
  }

  const error = errors.join(' ');
  view.dispatch(tr.setMeta(uploadKey, { type: 'finish', id, count: files.length, error }));
};

// Word, Excel o Google Docs copian el texto junto a una foto de ese texto: ahí manda el texto
const hasText = (data: DataTransfer) => {
  const html = new DOMParser().parseFromString(data.getData('text/html'), 'text/html');
  return Boolean(html.body.textContent?.trim());
};

const handlePaste = (view: EditorView, event: ClipboardEvent) => {
  const data = event.clipboardData;
  const files = Array.from(data?.files ?? []);
  if (!data || files.length === 0 || hasText(data)) return false;

  view.dispatch(view.state.tr.deleteSelection());
  insertUploaded(view, files, view.state.selection.from);
  return true;
};

const handleDrop = (view: EditorView, event: DragEvent) => {
  const files = Array.from(event.dataTransfer?.files ?? []);
  // view.dragging: se está moviendo algo que ya estaba en el artículo
  if (files.length === 0 || view.dragging) return false;

  event.preventDefault();
  const target = view.posAtCoords({ left: event.clientX, top: event.clientY });
  insertUploaded(view, files, target?.pos ?? view.state.selection.from);
  return true;
};

const ImageDropExtension = Extension.create({
  name: 'imageDrop',

  addProseMirrorPlugins() {
    return [
      new Plugin<UploadState>({
        key: uploadKey,
        state: {
          init: () => ({ placeholders: DecorationSet.empty, uploading: 0, error: '' }),
          apply: reducer,
        },
        props: {
          decorations: (state) => getUploadState(state)?.placeholders,
          handlePaste,
          handleDrop,
        },
      }),
    ];
  },
});

export default ImageDropExtension;
