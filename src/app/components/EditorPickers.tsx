import React from 'react';
import type { Editor } from '@tiptap/react';
import MediaPickerModal from './MediaPickerModal';
import CarouselPickerModal from './CarouselPickerModal';

export type EditorPicker = 'image' | 'carousel';

type EditorPickersProps = {
  editor: Editor;
  picker: EditorPicker | null;
  onClose: () => void;
};

// Ventanas de imágenes que abren tanto la barra de botones como el menú "/"
const EditorPickers = ({ editor, picker, onClose }: EditorPickersProps) => {
  const handleImageSelect = (url: string) => {
    const alt = window.prompt('Texto alternativo de la imagen (accesibilidad/SEO):', '') ?? '';
    editor.chain().focus().setImage({ src: url, alt }).run();
    onClose();
  };

  return (
    <>
      <MediaPickerModal
        isOpen={picker === 'image'}
        onClose={onClose}
        onSelectImage={handleImageSelect}
      />
      {picker === 'carousel' && (
        <CarouselPickerModal
          onClose={onClose}
          onConfirm={(images) => editor.chain().focus().insertCarousel({ images }).run()}
        />
      )}
    </>
  );
};

export default EditorPickers;
