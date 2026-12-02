import React from 'react';
import type { DraftStatus } from '@/hooks/usePostDraft';

type DraftNoticeProps = { status: DraftStatus; onDiscard: () => void };

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });

// Aviso del borrador recuperado, al principio del formulario
export const DraftRestored = ({ status, onDiscard }: DraftNoticeProps) => {
  if (!status.restored) return null;

  const handleDiscard = () => {
    if (window.confirm('¿Descartar los cambios sin guardar? No se puede deshacer.')) onDiscard();
  };

  return (
    <div className="draft-notice" role="status">
      <span>
        He recuperado cambios que no habías guardado.
        {status.outdated &&
          ' Ojo: el artículo se guardó después desde otro sitio; si guardas ahora, sustituirás esa versión.'}
      </span>
      <button type="button" className="btn btn-sm btn-secondary" onClick={handleDiscard}>
        Descartar cambios
      </button>
    </div>
  );
};

// Estado del guardado automático, junto al botón de guardar
export const DraftStatusText = ({ status }: { status: DraftStatus }) => {
  if (status.failed) {
    return (
      <p className="error" role="alert">
        No se pudo hacer la copia automática en este navegador. Guarda el artículo.
      </p>
    );
  }
  if (!status.savedAt) return null;
  return (
    <p className="draft-status">
      Copia automática en este navegador: {formatTime(status.savedAt)}. No incluye la portada.
    </p>
  );
};
