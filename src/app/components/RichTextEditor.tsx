'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BubbleMenu, EditorProvider, useCurrentEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Color } from '@tiptap/extension-color';
import TextStyle from '@tiptap/extension-text-style';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Highlight from '@tiptap/extension-highlight';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Youtube from '@tiptap/extension-youtube';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';
import { Table } from '@tiptap/extension-table';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableRow } from '@tiptap/extension-table-row';
import Image from '@tiptap/extension-image';
import CarouselExtension from './CarouselExtension';
import ImageDropExtension, { getUploadState } from './ImageDropExtension';
import EditorPickers, { type EditorPicker } from './EditorPickers';
import EditorToolbar, { ToolbarButton } from './EditorToolbar';
import { createSlashBridge, createSlashExtension, type SlashBridge } from './SlashExtension';
import SlashMenu from './SlashMenu';
import { promptForLink } from './editorActions';
import { MdFormatBold, MdFormatItalic, MdFormatUnderlined, MdLink } from 'react-icons/md';

const lowlight = createLowlight(common);

// Palabras por minuto para estimar el tiempo de lectura
const WORDS_PER_MINUTE = 200;

const EditorControls = ({ bridge }: { bridge: SlashBridge }) => {
  const { editor } = useCurrentEditor();
  const [picker, setPicker] = useState<EditorPicker | null>(null);
  if (!editor) return null;

  return (
    <>
      <EditorToolbar editor={editor} openPicker={setPicker} />
      <SlashMenu editor={editor} bridge={bridge} openPicker={setPicker} />
      <EditorPickers editor={editor} picker={picker} onClose={() => setPicker(null)} />
    </>
  );
};

// Menú flotante sobre el texto seleccionado con los formatos más usados
const SelectionMenu = () => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;

  return (
    <BubbleMenu
      editor={editor}
      tippyOptions={{ duration: 100 }}
      shouldShow={({ editor: e, from, to }) =>
        from !== to && !e.isActive('image') && !e.isActive('codeBlock')
      }
    >
      <div className="bubble-menu">
        <ToolbarButton
          title="Negrita"
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
        >
          <MdFormatBold />
        </ToolbarButton>
        <ToolbarButton
          title="Cursiva"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
        >
          <MdFormatItalic />
        </ToolbarButton>
        <ToolbarButton
          title="Subrayado"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive('underline')}
        >
          <MdFormatUnderlined />
        </ToolbarButton>
        <ToolbarButton
          title="Enlace"
          onClick={() => promptForLink(editor)}
          isActive={editor.isActive('link')}
        >
          <MdLink />
        </ToolbarButton>
      </div>
    </BubbleMenu>
  );
};

const EditorFooter = () => {
  const { editor } = useCurrentEditor();
  if (!editor) return null;

  const words = editor.storage.characterCount.words() as number;
  const characters = editor.storage.characterCount.characters() as number;
  const readingMinutes = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));

  return (
    <div className="editor-footer">
      {words} palabras · {characters} caracteres · ~{readingMinutes} min de lectura
    </div>
  );
};

// Avisa de las subidas y no deja guardar a medias: el artículo se guardaría sin esas imágenes
const UploadNotice = () => {
  const { editor } = useCurrentEditor();
  const ref = useRef<HTMLDivElement>(null);
  const upload = editor && getUploadState(editor.state);
  const isUploading = Boolean(upload?.uploading);

  useEffect(() => {
    const form = ref.current?.closest('form');
    if (!isUploading || !form) return;

    const blockSubmit = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      window.alert('Espera a que terminen de subir las imágenes y vuelve a guardar.');
    };
    const warnOnLeave = (e: BeforeUnloadEvent) => e.preventDefault();

    form.addEventListener('submit', blockSubmit);
    window.addEventListener('beforeunload', warnOnLeave);
    return () => {
      form.removeEventListener('submit', blockSubmit);
      window.removeEventListener('beforeunload', warnOnLeave);
    };
  }, [isUploading]);

  return (
    <div ref={ref} role="status">
      {isUploading && <p className="draft-status">Subiendo imágenes… Espera para guardar.</p>}
      {upload?.error && <p className="error">{upload.error}</p>}
    </div>
  );
};

const extensions = [
  StarterKit.configure({ codeBlock: false }),
  TextStyle,
  Color,
  Underline,
  Link.extend({
    addKeyboardShortcuts() {
      return {
        'Mod-k': () => {
          promptForLink(this.editor);
          return true;
        },
      };
    },
  }).configure({
    openOnClick: false,
    autolink: true,
    defaultProtocol: 'https',
    HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
  }),
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Highlight.configure({ multicolor: true }),
  Subscript,
  Superscript,
  TaskList,
  TaskItem.configure({ nested: true }),
  CodeBlockLowlight.configure({ lowlight }),
  Table.configure({
    resizable: true,
    HTMLAttributes: {
      class: 'rich-text-table',
    },
  }),
  TableRow,
  TableHeader,
  TableCell,
  Image,
  Youtube.configure({ nocookie: true, width: 640, height: 360 }),
  CarouselExtension,
  ImageDropExtension,
  Placeholder.configure({
    placeholder: 'Escribe, pulsa / para insertar bloques, o pega y arrastra imágenes…',
  }),
  CharacterCount,
];

type RichTextEditorProps = {
  value: string;
  onChange: (content: string) => void;
};

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange }) => {
  // Cada editor tiene su propio menú "/"
  const [slash] = useState(() => {
    const bridge = createSlashBridge();
    return { bridge, extensions: [...extensions, createSlashExtension(bridge)] };
  });

  return (
    <div className="rich-text-editor">
      <EditorProvider
        slotBefore={<EditorControls bridge={slash.bridge} />}
        slotAfter={
          <>
            <UploadNotice />
            <EditorFooter />
          </>
        }
        extensions={slash.extensions}
        content={value}
        onUpdate={({ editor }) => onChange(editor.getHTML())}
      >
        <SelectionMenu />
      </EditorProvider>
    </div>
  );
};

export default RichTextEditor;
