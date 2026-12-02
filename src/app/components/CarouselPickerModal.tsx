import React, { useState } from 'react';
import MediaPickerModal from './MediaPickerModal';

type CarouselPickerModalProps = {
  initial?: string[];
  onClose: () => void;
  onConfirm: (images: string[]) => void;
};

// Elige las imágenes de un carrusel. El orden es el de los clics.
const CarouselPickerModal = ({ initial = [], onClose, onConfirm }: CarouselPickerModalProps) => {
  const [images, setImages] = useState(initial);

  const toggle = (url: string) =>
    setImages((prev) => (prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]));

  const confirm = () => {
    onConfirm(images);
    onClose();
  };

  return (
    <MediaPickerModal
      isOpen
      title="Imágenes del carrusel"
      onClose={onClose}
      onSelectImage={toggle}
      onUploaded={(urls) => setImages((prev) => [...prev, ...urls])}
      selected={images}
      footer={
        <div className="carousel-picker-footer">
          <div className="carousel-picker-selection">
            {images.length === 0 && <span>Haz clic en las imágenes, en el orden que quieras.</span>}
            {images.map((url, index) => (
              <button
                key={`${url}-${index}`}
                type="button"
                title="Quitar del carrusel"
                aria-label={`Quitar la imagen ${index + 1} del carrusel`}
                onClick={() => setImages((prev) => prev.filter((_, i) => i !== index))}
              >
                <img src={url} alt="" />
                <span>{index + 1}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={images.length === 0}
            onClick={confirm}
          >
            Usar {images.length} {images.length === 1 ? 'imagen' : 'imágenes'}
          </button>
        </div>
      }
    />
  );
};

export default CarouselPickerModal;
