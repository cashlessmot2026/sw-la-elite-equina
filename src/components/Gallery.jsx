import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/* Galería deslizable: todas las fotos de una misma gorra viven en una sola tarjeta. */
export default function Gallery({ images, name, large = false, onOpen }) {
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const multiple = images.length > 1;

  const go = (i) => {
    const next = (i + images.length) % images.length;
    const el = track.current;
    if (el) el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
    setIndex(next);
  };

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  };

  return (
    <div className={`gallery lux-stage ${large ? 'gallery--large' : ''}`}>
      <div className="gallery-track" ref={track} onScroll={onScroll}>
        {images.map((src, i) => (
          <button type="button" className="gallery-slide" key={`${i}-${src}`} onClick={onOpen} tabIndex={onOpen ? 0 : -1}
            aria-label={onOpen ? `Ver detalles de ${name}` : undefined}>
            <img src={src} alt={`${name}, foto ${i + 1} de ${images.length}`} loading={i === 0 ? 'eager' : 'lazy'} draggable="false" />
          </button>
        ))}
      </div>
      {multiple && <>
        <button type="button" className="gallery-arrow gallery-arrow--prev" onClick={() => go(index - 1)} aria-label="Foto anterior"><ChevronLeft size={20} /></button>
        <button type="button" className="gallery-arrow gallery-arrow--next" onClick={() => go(index + 1)} aria-label="Foto siguiente"><ChevronRight size={20} /></button>
        <div className="gallery-dots">
          {images.map((src, i) => (
            <button type="button" key={`${i}-${src}`} className={i === index ? 'active' : ''} onClick={() => go(i)} aria-label={`Ver foto ${i + 1}`} />
          ))}
        </div>
        <span className="gallery-count">{index + 1} de {images.length} fotos</span>
      </>}
    </div>
  );
}
