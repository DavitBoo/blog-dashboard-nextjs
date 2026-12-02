import React, { useState } from 'react';
import { NodeViewProps, NodeViewWrapper } from '@tiptap/react';
import CarouselPickerModal from './CarouselPickerModal';

const CarouselComponent: React.FC<NodeViewProps> = ({ node, editor, getPos, deleteNode }) => {
  const [slide, setCurrentIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);

  const images = node.content.content.map((child) => child.attrs.src);

  // Al quitar imágenes, la posición guardada puede quedar fuera
  const currentIndex = Math.min(slide, Math.max(images.length - 1, 0));

  const replaceImages = (urls: string[]) => {
    const { image } = editor.schema.nodes;
    // Reutilizar los nodos existentes conserva su texto alternativo
    const children = urls.map(
      (src) => node.content.content.find((c) => c.attrs.src === src) ?? image.create({ src }),
    );
    const pos = getPos();
    const tr = editor.state.tr.replaceWith(
      pos,
      pos + node.nodeSize,
      node.type.create(node.attrs, children),
    );
    editor.view.dispatch(tr);
  };

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex === images.length - 1 ? 0 : prevIndex + 1));
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? images.length - 1 : prevIndex - 1));
  };

  return (
    <NodeViewWrapper className="carousel-container">
      <div className="carousel" style={{ position: 'relative' }}>
        <button
          type="button"
          className="carousel-button prev"
          onClick={prevSlide}
          style={{ position: 'absolute', left: 0, top: '50%', zIndex: 10 }}
        >
          &lt;
        </button>

        <img
          src={images[currentIndex]}
          alt={`Slide ${currentIndex}`}
          style={{ width: '100%', display: 'block' }}
        />

        <button
          type="button"
          className="carousel-button next"
          onClick={nextSlide}
          style={{ position: 'absolute', right: 0, top: '50%', zIndex: 10 }}
        >
          &gt;
        </button>

        <div
          className="carousel-indicators"
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginTop: '10px',
          }}
        >
          {images.map((_, index) => (
            <button
              type="button"
              key={index}
              onClick={() => setCurrentIndex(index)}
              style={{
                margin: '0 5px',
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: currentIndex === index ? '#000' : '#ccc',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={deleteNode}
        style={{
          position: 'absolute',
          top: '5px',
          right: '5px',
          background: 'red',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '20px',
          height: '20px',
          cursor: 'pointer',
          zIndex: 20,
        }}
      >
        ×
      </button>
      <button type="button" className="btn btn-sm btn-secondary" onClick={() => setIsEditing(true)}>
        Cambiar imágenes
      </button>
      {isEditing && (
        <CarouselPickerModal
          initial={images}
          onClose={() => setIsEditing(false)}
          onConfirm={replaceImages}
        />
      )}
    </NodeViewWrapper>
  );
};

export default CarouselComponent;
