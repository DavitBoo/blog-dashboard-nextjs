'use client';

import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Image } from '@/interfaces/Image';
import { listImages } from '@/utils/api';
import { FaSpinner, FaImage, FaTimes } from 'react-icons/fa';
import { ImageUpload } from '../dashboard/media/ImageUpload';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (url: string) => void;
  onUploaded?: (urls: string[]) => void;
  title?: string;
  selected?: string[];
  footer?: React.ReactNode;
}

export function MediaPickerModal({
  isOpen,
  onClose,
  onSelectImage,
  onUploaded,
  title = 'Mediateca',
  selected = [],
  footer,
}: MediaPickerModalProps) {
  const [images, setImages] = useState<Image[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const loadImages = async () => {
    try {
      setIsLoading(true);
      const data = await listImages();
      setImages(data.images);
    } catch (error) {
      console.error('Error loading images', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadImages();
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [isOpen]);

  const handleUploadSuccess = (urls: string[]) => {
    onUploaded?.(urls);
    loadImages();
  };

  if (!isOpen) return null;

  // Fuera del <form> del artículo y del área editable, para no interferir con ellos
  return createPortal(
    <dialog ref={dialogRef} className="media-picker-dialog" onClose={onClose}>
      <div className="media-picker-header">
        <h2>{title}</h2>
        <button type="button" onClick={onClose} className="media-picker-close" title="Cerrar">
          <FaTimes />
        </button>
      </div>

      <div className="media-picker-body">
        <div style={{ marginBottom: '20px' }}>
          <ImageUpload onSuccess={handleUploadSuccess} />
        </div>

        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
            <FaSpinner className="animate-spin" style={{ fontSize: '2rem' }} />
          </div>
        ) : images.length === 0 ? (
          <div className="media-picker-empty">
            <FaImage style={{ fontSize: '3rem', marginBottom: '10px' }} />
            <p>No hay imágenes disponibles.</p>
          </div>
        ) : (
          <div className="media-picker-grid">
            {images.map((img) => (
              <div
                key={img.name}
                className={`media-picker-item ${selected.includes(img.url) ? 'selected' : ''}`}
                onClick={() => onSelectImage(img.url)}
                title="Clic para elegir"
              >
                <img src={img.url} alt={img.name} />
              </div>
            ))}
          </div>
        )}
      </div>
      {footer}
    </dialog>,
    document.body,
  );
}

export default MediaPickerModal;
