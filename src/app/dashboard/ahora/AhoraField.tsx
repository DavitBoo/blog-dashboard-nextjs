import React, { useState } from 'react';
import MediaPickerModal from '@/app/components/MediaPickerModal';
import type { AhoraValue } from '@/utils/ahoraApi';
import type { AhoraFieldConfig } from './ahoraFields';

const MAX_TEXT_LENGTH = 1000;

type AhoraFieldProps = {
  id: string;
  config: AhoraFieldConfig;
  value: AhoraValue;
  onChange: (value: AhoraValue) => void;
};

const ImageField = ({ id, value, onChange }: AhoraFieldProps) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const handleSelect = (url: string) => {
    onChange(url);
    setIsPickerOpen(false);
  };

  return (
    <div className="ahora-image">
      {value && <img src={String(value)} alt="Portada elegida" />}
      <input
        id={id}
        type="url"
        value={String(value)}
        placeholder="https://…"
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        className="btn btn-sm btn-secondary"
        onClick={() => setIsPickerOpen(true)}
      >
        Elegir de la mediateca
      </button>
      <MediaPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelectImage={handleSelect}
      />
    </div>
  );
};

const PercentField = ({ id, value, onChange }: AhoraFieldProps) => (
  <div className="ahora-percent">
    <input
      id={id}
      type="range"
      min={0}
      max={100}
      value={Number(value)}
      onChange={(e) => onChange(Number(e.target.value))}
    />
    <span>{value}%</span>
  </div>
);

// Las líneas vacías se quitan al guardar; aquí se respetan para poder escribir
const ListField = ({ id, value, onChange }: AhoraFieldProps) => (
  <textarea
    id={id}
    rows={3}
    value={(value as string[]).join('\n')}
    onChange={(e) => onChange(e.target.value ? e.target.value.split('\n') : [])}
  />
);

const FieldInput = (props: AhoraFieldProps) => {
  const { id, config, value, onChange } = props;

  if (config.type === 'image') return <ImageField {...props} />;
  if (config.type === 'percent') return <PercentField {...props} />;
  if (config.type === 'list') return <ListField {...props} />;

  const textProps = {
    id,
    value: String(value),
    maxLength: MAX_TEXT_LENGTH,
    placeholder: config.placeholder,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(e.target.value),
  };
  return config.type === 'textarea' ? (
    <textarea rows={3} {...textProps} />
  ) : (
    <input type={config.type} {...textProps} />
  );
};

const AhoraField = (props: AhoraFieldProps) => (
  <div className="ahora-field">
    <label htmlFor={props.id}>
      {props.config.label}
      {props.config.type === 'list' && ' (uno por línea)'}
    </label>
    <FieldInput {...props} />
  </div>
);

export default AhoraField;
