export type AhoraFieldConfig = {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'url' | 'image' | 'list' | 'percent';
  placeholder?: string;
};

export type AhoraSectionConfig = { key: string; title: string; fields: AhoraFieldConfig[] };

// Los nombres de los campos son los que acepta el backend (utils/ahoraData.ts)
export const AHORA_SECTIONS: AhoraSectionConfig[] = [
  {
    key: 'reading',
    title: '📖 Leyendo',
    fields: [
      { name: 'title', label: 'Título', type: 'text' },
      { name: 'author', label: 'Autor', type: 'text' },
      { name: 'cover', label: 'Portada', type: 'image' },
    ],
  },
  {
    key: 'language',
    title: '🌍 Idioma',
    fields: [
      { name: 'name', label: 'Idioma', type: 'text' },
      { name: 'level', label: 'Nivel', type: 'text', placeholder: 'B2' },
      { name: 'platform', label: 'Cómo lo aprendo', type: 'textarea' },
    ],
  },
  {
    key: 'music',
    title: '🎵 Escuchando',
    fields: [
      { name: 'song', label: 'Canción', type: 'text' },
      { name: 'artist', label: 'Artista', type: 'text' },
      { name: 'youtubeUrl', label: 'Enlace de YouTube', type: 'url' },
    ],
  },
  {
    key: 'project',
    title: '🛠️ Proyecto actual',
    fields: [
      { name: 'name', label: 'Nombre', type: 'text' },
      { name: 'description', label: 'Descripción', type: 'textarea' },
      { name: 'skills', label: 'Habilidades', type: 'list' },
      { name: 'progress', label: 'Progreso', type: 'percent' },
    ],
  },
  {
    key: 'learning',
    title: '💻 Aprendiendo',
    fields: [
      { name: 'currentFocus', label: 'En qué estoy', type: 'text' },
      { name: 'technologies', label: 'Temas', type: 'list' },
    ],
  },
  {
    key: 'fitness',
    title: '💪 Calistenia',
    fields: [{ name: 'focus', label: 'Enfoque actual', type: 'list' }],
  },
  {
    key: 'hiking',
    title: '⛰️ Último monte',
    fields: [
      { name: 'lastMountain', label: 'Monte', type: 'text' },
      { name: 'location', label: 'Lugar', type: 'text' },
      { name: 'elevation', label: 'Altura', type: 'text', placeholder: '1.120 m' },
      { name: 'date', label: 'Fecha', type: 'text', placeholder: '30 Ago 2025' },
    ],
  },
  {
    key: 'experiments',
    title: '🧪 Experimentos',
    fields: [
      { name: 'focus', label: 'Con qué experimento', type: 'textarea' },
      { name: 'current', label: 'Actual', type: 'list' },
      { name: 'recent', label: 'Reciente', type: 'text' },
    ],
  },
];
