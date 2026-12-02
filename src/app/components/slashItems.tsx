import React from 'react';
import type { Editor } from '@tiptap/react';
import {
  MdChecklist,
  MdDataObject,
  MdFormatListBulleted,
  MdFormatListNumbered,
  MdFormatQuote,
  MdHorizontalRule,
  MdImage,
  MdNotes,
  MdOndemandVideo,
  MdTableChart,
  MdTitle,
  MdViewCarousel,
} from 'react-icons/md';
import { addYoutubeVideo } from './editorActions';
import type { EditorPicker } from './EditorPickers';

export type SlashItem = {
  title: string;
  icon: React.ReactNode;
  keywords: string; // otras formas de buscarlo
  run: (editor: Editor, openPicker: (picker: EditorPicker) => void) => void;
  isHidden?: (editor: Editor) => boolean;
};

const SLASH_ITEMS: SlashItem[] = [
  {
    title: 'Imagen',
    icon: <MdImage />,
    keywords: 'foto mediateca image',
    run: (_editor, openPicker) => openPicker('image'),
  },
  {
    title: 'Carrusel',
    icon: <MdViewCarousel />,
    keywords: 'imagenes fotos galeria carousel',
    run: (_editor, openPicker) => openPicker('carousel'),
  },
  {
    title: 'Título 2',
    icon: <MdTitle />,
    keywords: 'h2 encabezado heading',
    run: (e) => e.chain().focus().setHeading({ level: 2 }).run(),
  },
  {
    title: 'Título 3',
    icon: <MdTitle />,
    keywords: 'h3 encabezado subtitulo heading',
    run: (e) => e.chain().focus().setHeading({ level: 3 }).run(),
  },
  {
    title: 'Párrafo',
    icon: <MdNotes />,
    keywords: 'texto normal paragraph',
    run: (e) => e.chain().focus().setParagraph().run(),
  },
  {
    title: 'Lista con viñetas',
    icon: <MdFormatListBulleted />,
    keywords: 'puntos ul list',
    run: (e) => e.chain().focus().toggleBulletList().run(),
  },
  {
    title: 'Lista numerada',
    icon: <MdFormatListNumbered />,
    keywords: 'numeros ol list',
    run: (e) => e.chain().focus().toggleOrderedList().run(),
  },
  {
    title: 'Lista de tareas',
    icon: <MdChecklist />,
    keywords: 'casillas checklist todo',
    run: (e) => e.chain().focus().toggleTaskList().run(),
  },
  {
    title: 'Cita',
    icon: <MdFormatQuote />,
    keywords: 'quote blockquote',
    run: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  {
    title: 'Código',
    icon: <MdDataObject />,
    keywords: 'bloque programacion code',
    run: (e) => e.chain().focus().toggleCodeBlock().run(),
  },
  {
    title: 'Tabla',
    icon: <MdTableChart />,
    keywords: 'filas columnas table',
    run: (e) => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    isHidden: (e) => e.isActive('table'),
  },
  {
    title: 'Vídeo de YouTube',
    icon: <MdOndemandVideo />,
    keywords: 'video youtube',
    run: addYoutubeVideo,
  },
  {
    title: 'Línea horizontal',
    icon: <MdHorizontalRule />,
    keywords: 'separador divisor hr',
    run: (e) => e.chain().focus().setHorizontalRule().run(),
  },
];

const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Busca por el principio de cualquier palabra, sin distinguir tildes: "/tit" → Título.
// Sin espacios ("/titulo2", "/listanum") también vale. El nombre pesa más que los sinónimos.
export const findSlashItems = (query: string, editor: Editor) => {
  const term = normalize(query);
  const startsWord = (text: string) =>
    normalize(text)
      .split(' ')
      .some((word) => word.startsWith(term));
  const matchesTitle = (item: SlashItem) =>
    startsWord(item.title) || normalize(item.title).replace(/ /g, '').startsWith(term);

  const available = SLASH_ITEMS.filter((item) => !item.isHidden?.(editor));
  const byTitle = available.filter(matchesTitle);
  const byKeyword = available.filter((item) => !matchesTitle(item) && startsWord(item.keywords));
  return [...byTitle, ...byKeyword];
};
