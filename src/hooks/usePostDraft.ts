import { useCallback, useEffect, useRef, useState } from 'react';

// Solo el texto y las etiquetas: la portada es un archivo (no cabe en localStorage) y publicar es
// una decisión que no debe recuperarse sola.
export type PostDraftValues = {
  title: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  labels: string[];
};

type StoredDraft = { values: PostDraftValues; savedAt: string; version: string | null };

export type DraftStatus = {
  savedAt: string | null; // última copia guardada en este navegador
  restored: boolean;
  outdated: boolean; // el artículo cambió en el servidor después de empezar este borrador
  failed: boolean;
};

type Options = {
  id: string;
  values: PostDraftValues;
  baseline: PostDraftValues | null; // lo guardado en el servidor; null mientras carga
  version: string | null; // updatedAt del artículo sobre el que se edita
  onRestore: (values: PostDraftValues) => void;
};

const SAVE_DELAY_MS = 800;
const NO_DRAFT: DraftStatus = { savedAt: null, restored: false, outdated: false, failed: false };

const serialize = (v: PostDraftValues) =>
  JSON.stringify([
    v.title,
    v.content,
    v.metaTitle ?? '',
    v.metaDescription ?? '',
    [...v.labels].sort((a, b) => a.localeCompare(b)),
  ]);

const isDraft = (draft: StoredDraft | null): draft is StoredDraft =>
  typeof draft?.values?.title === 'string' &&
  typeof draft.values.content === 'string' &&
  Array.isArray(draft.values.labels);

const readDraft = (key: string): StoredDraft | null => {
  try {
    const draft = JSON.parse(localStorage.getItem(key) ?? 'null');
    return isDraft(draft) ? draft : null;
  } catch {
    return null;
  }
};

const writeDraft = (key: string, draft: StoredDraft) => {
  try {
    localStorage.setItem(key, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
};

const removeDraft = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* sin acceso a localStorage tampoco hay borrador que quitar */
  }
};

// Copia el formulario en este navegador mientras se escribe y lo recupera al volver.
export const usePostDraft = ({ id, values, baseline, version, onRestore }: Options) => {
  const key = `post-draft:${id}`;
  const [status, setStatus] = useState<DraftStatus>(NO_DRAFT);
  const [ready, setReady] = useState(false);
  const pending = useRef<(() => void) | null>(null);
  const draftVersion = useRef<string | null>(null);
  const restore = useRef(onRestore);
  restore.current = onRestore;

  const flush = useCallback(() => {
    pending.current?.();
    pending.current = null;
  }, []);

  useEffect(() => {
    if (!baseline || ready) return;
    draftVersion.current = version;
    const draft = readDraft(key);
    if (draft && serialize(draft.values) !== serialize(baseline)) {
      draftVersion.current = draft.version;
      restore.current(draft.values);
      setStatus({
        savedAt: draft.savedAt,
        restored: true,
        outdated: draft.version !== version,
        failed: false,
      });
    }
    setReady(true);
  }, [baseline, key, ready, version]);

  const current = serialize(values);
  const saved = baseline && serialize(baseline);

  useEffect(() => {
    if (!ready) return;
    if (current === saved) {
      pending.current = null;
      removeDraft(key);
      setStatus(NO_DRAFT);
      return;
    }
    pending.current = () => {
      const savedAt = new Date().toISOString();
      const ok = writeDraft(key, { values, savedAt, version: draftVersion.current });
      setStatus((prev) => ({ ...prev, savedAt: ok ? savedAt : prev.savedAt, failed: !ok }));
    };
    const timer = setTimeout(flush, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
    // `current` ya resume `values`, que es un objeto nuevo en cada render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, current, saved, key, flush]);

  // Al cerrar la pestaña o salir de la página no se espera al temporizador
  useEffect(() => {
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [flush]);

  // Tras guardar, lo siguiente que se escriba parte de la versión nueva del servidor
  const markSaved = (newVersion: string | null) => {
    draftVersion.current = newVersion;
    setStatus((prev) => ({ ...prev, restored: false, outdated: false }));
  };

  return { status, markSaved };
};
