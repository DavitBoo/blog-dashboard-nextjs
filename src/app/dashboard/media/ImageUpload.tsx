'use client';

import { useState, useCallback, useRef } from 'react';
import { ACCEPTED_IMAGES, uploadImages } from '@/utils/uploadImages';
import { Card } from './Card';
import { FiUpload, FiLoader } from 'react-icons/fi';
import { Progress } from './Progress';

interface ImageUploadProps {
  onSuccess: (urls: string[]) => void;
}

export function ImageUpload({ onSuccess }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file selection (both from drop and input)
  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;

      const list = Array.from(files);
      setIsUploading(true);
      setUploadProgress(0);
      setError('');

      const { urls, errors } = await uploadImages(list, (done) =>
        setUploadProgress(Math.round((done / list.length) * 100)),
      );

      setError(errors.join(' '));
      setIsUploading(false);
      setUploadProgress(0);
      if (urls.length > 0) onSuccess(urls);
    },
    [onSuccess],
  );

  // Drag event handlers
  const onDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isUploading) {
        setIsDragActive(true);
      }
    },
    [isUploading],
  );

  const onDragEnter = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isUploading) {
        setIsDragActive(true);
      }
    },
    [isUploading],
  );

  const onDragLeave = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isUploading) {
        setIsDragActive(false);
      }
    },
    [isUploading],
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isUploading) {
        setIsDragActive(false);
        const files = e.dataTransfer.files;
        handleFiles(files);
      }
    },
    [handleFiles, isUploading],
  );

  // File input change handler
  const onFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target;
      // Se vacía al terminar para poder elegir otra vez el mismo archivo
      handleFiles(input.files).finally(() => (input.value = ''));
    },
    [handleFiles],
  );

  // Click to open file picker
  const openFilePicker = useCallback(() => {
    if (fileInputRef.current && !isUploading) {
      fileInputRef.current.click();
    }
  }, [isUploading]);

  return (
    <Card
      onDragOver={onDragOver}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={openFilePicker}
      className={`p-8 border-2 border-dashed cursor-pointer transition-all  ${
        isUploading ? 'pointer-events-none opacity-60' : ''
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_IMAGES}
        multiple
        onChange={onFileInputChange}
        className="hidden"
        disabled={isUploading}
      />
      {error && <p className="error">{error}</p>}
      <div className="d-flex flex-col align-items-center gap-4 text-center">
        {isUploading ? (
          <>
            <FiLoader className="w-12 h-12 animate-spin" />
            <div>
              <Progress value={uploadProgress} />
              <p>Subiendo... {uploadProgress}%</p>
            </div>
          </>
        ) : (
          <>
            <div className="flex align-items-center justify-content-center w-16 h-16">
              <FiUpload className="w-8 h-8" />
            </div>
            <div>
              <p>
                {isDragActive ? 'Suelta las imágenes aquí' : 'Suelta aquí tus imágenes o haz clic'}
              </p>
              <p>
                Sube las imágenes que quieras, pero no te pases, que tengo Supabase versión
                gratuita... you know.
              </p>
            </div>
            <button type="button">Seleccionar archivo</button>
          </>
        )}
      </div>
    </Card>
  );
}
