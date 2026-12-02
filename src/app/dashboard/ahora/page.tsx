'use client';

import React, { useEffect, useState } from 'react';
import { fetchAhora, updateAhora, type AhoraResponse, type AhoraValue } from '@/utils/ahoraApi';
import AhoraField from './AhoraField';
import { AHORA_SECTIONS } from './ahoraFields';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-ES', { dateStyle: 'long' });

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Algo ha fallado. Inténtalo de nuevo.';

const useAhoraForm = () => {
  const [ahora, setAhora] = useState<AhoraResponse | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAhora()
      .then(setAhora)
      .catch((e) => setError(errorMessage(e)));
  }, []);

  useEffect(() => {
    if (!isDirty) return;
    const warnOnLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warnOnLeave);
    return () => window.removeEventListener('beforeunload', warnOnLeave);
  }, [isDirty]);

  const setField = (section: string, field: string, value: AhoraValue) => {
    setIsDirty(true);
    setIsSaved(false);
    setAhora((prev) => {
      if (!prev) return prev;
      const values = { ...prev.datos[section], [field]: value };
      return { ...prev, datos: { ...prev.datos, [section]: values } };
    });
  };

  const save = async () => {
    if (!ahora) return;
    setIsSaving(true);
    setError('');
    try {
      setAhora(await updateAhora(ahora.datos));
      setIsDirty(false);
      setIsSaved(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setIsSaving(false);
    }
  };

  return { ahora, isDirty, isSaving, isSaved, error, setField, save };
};

const AhoraPage = () => {
  const { ahora, isDirty, isSaving, isSaved, error, setField, save } = useAhoraForm();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    save();
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Ahora</h1>
        <p className="page-subtitle">
          Lo que se ve en «¿Qué estoy haciendo ahora?». Si dejas un bloque vacío, no se muestra.
        </p>
        {ahora?.updatedAt && <p>Última actualización: {formatDate(ahora.updatedAt)}</p>}
      </div>

      {!ahora && !error && <p>Cargando…</p>}

      {ahora && (
        <form onSubmit={handleSubmit}>
          {/* Al guardar no se puede escribir: la respuesta sustituye al formulario */}
          <fieldset className="ahora-grid" disabled={isSaving}>
            {AHORA_SECTIONS.map(({ key, title, fields }) => (
              <section key={key} className="dashboard-card">
                <h2>{title}</h2>
                {fields.map((config) => (
                  <AhoraField
                    key={config.name}
                    id={`${key}-${config.name}`}
                    config={config}
                    value={ahora.datos[key][config.name]}
                    onChange={(value) => setField(key, config.name, value)}
                  />
                ))}
              </section>
            ))}
          </fieldset>
          <div className="ahora-actions">
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? 'Guardando…' : 'Guardar'}
            </button>
            {isDirty && !isSaving && <span>Hay cambios sin guardar</span>}
            {isSaved && <span role="status">Guardado. Ya se ve en la web.</span>}
          </div>
        </form>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
};

export default AhoraPage;
