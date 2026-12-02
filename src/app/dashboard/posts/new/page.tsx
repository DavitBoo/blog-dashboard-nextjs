'use client';

import React, { useEffect, useState } from 'react';
import { ChangeEvent } from 'react';
import { createPost, fetchLabels } from '../../../../utils/api';
import dynamic from 'next/dynamic';
const RichTextEditor = dynamic(() => import('../../../components/RichTextEditor'), {
  ssr: false,
  loading: () => <p>Loading editor...</p>,
});
import BackButton from '../../../components/BackButton';
import { DraftRestored, DraftStatusText } from '../../../components/DraftNotice';
import { usePostDraft, type PostDraftValues } from '@/hooks/usePostDraft';
import DisplayLabelsAdd from './DisplayLabelsAdd/DisplayLabelsAdd';

import { ILabel } from '../../../../interfaces/Label';

const EMPTY_POST: PostDraftValues = {
  title: '',
  content: '',
  metaTitle: '',
  metaDescription: '',
  labels: [],
};

const NewPost = () => {
  const [title, setTitle] = useState('');
  const [cover, setCover] = useState<File | null>(null);
  const [content, setContent] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [labelList, setLabelList] = useState<ILabel[]>([]);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [isPublished, setIsPublished] = useState(false);
  const [coverKey, setCoverKey] = useState(0);
  // El editor solo lee su contenido al montarse: cambiar la clave lo vuelve a montar
  const [editorKey, setEditorKey] = useState(0);

  const applyValues = (values: PostDraftValues) => {
    setTitle(values.title);
    setContent(values.content);
    setMetaTitle(values.metaTitle);
    setMetaDescription(values.metaDescription);
    setSelectedLabels(values.labels);
    setEditorKey((key) => key + 1);
  };

  const draft = usePostDraft({
    id: 'new',
    values: { title, content, metaTitle, metaDescription, labels: selectedLabels },
    baseline: EMPTY_POST,
    version: null,
    onRestore: applyValues,
  });

  useEffect(() => {
    const fetchData = async () => {
      const data = await fetchLabels();
      setLabelList(data);
    };
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      setError('Title and content are required.');
      return;
    }

    try {
      await createPost({
        title,
        content,
        metaTitle,
        metaDescription,
        labels: selectedLabels,
        isPublished,
        cover,
      });
      applyValues(EMPTY_POST);
      setIsPublished(false);
      setCover(null);
      setCoverKey((key) => key + 1);
      setError('');
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError('Failed to create post. Please try again.');
    }
  };

  const handleIsPublishedCheckboxChange = (event: ChangeEvent<HTMLInputElement>) => {
    setIsPublished(event.target.checked);
  };

  return (
    <div className="creator-container">
      {error && <p className="error">{error}</p>}
      {success && <p className="success">Post created successfully!</p>}
      <form onSubmit={handleSubmit}>
        <BackButton />
        <header className="add-article-header">
          <h1 className="add-article-heading">Añadir artículo</h1>
        </header>
        <DraftRestored status={draft.status} onDiscard={() => applyValues(EMPTY_POST)} />
        <div className="labels-container">
          <DisplayLabelsAdd
            labelList={labelList}
            selectedLabels={selectedLabels}
            setSelectedLabels={setSelectedLabels}
          />
        </div>
        <div className="form-field">
          <h2>Imagen destacada</h2>
          <input
            key={coverKey}
            type="file"
            accept="image/*"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                setCover(e.target.files[0]);
              }
            }}
          />
        </div>
        <div className="add-article-title-container">
          <h2>Título</h2>
          <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="form-field">
          <h2>Contentenido</h2>
          <RichTextEditor key={editorKey} value={content} onChange={setContent} />
        </div>
        <div className="form-field">
          <h2>Meta título (SEO)</h2>
          <input type="text" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
        </div>

        <div className="form-field">
          <h2>Meta descripción</h2>
          <textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} />
        </div>
        <div className="create-article-publish-options">
          <div className="checkbox-container">
            <input
              type="checkbox"
              id="publishArticle"
              name="publishArticle"
              checked={isPublished}
              onChange={handleIsPublishedCheckboxChange}
            />
            <label htmlFor="publishArticle">Publicar artículo</label>
          </div>
        </div>
        <DraftStatusText status={draft.status} />
        <button type="submit" className="button">
          Create Post
        </button>
      </form>
    </div>
  );
};

export default NewPost;
