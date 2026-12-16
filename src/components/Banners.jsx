import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/* Banners de promociones creados desde el panel. */
export default function Banners({ banners, onLink }) {
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const count = banners.length;

  const go = (i) => {
    const next = (i + count) % count;
    track.current?.scrollTo({ left: next * track.current.clientWidth, behavior: 'smooth' });
    setIndex(next);
  };

  useEffect(() => {
    if (count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setIndex((i) => {
      const next = (i + 1) % count;
      track.current?.scrollTo({ left: next * track.current.clientWidth, behavior: 'smooth' });
      return next;
    }), 6500);
    return () => clearInterval(t);
  }, [count]);

  if (!count) return null;
  return (
    <section className="banners" aria-label="Promociones">
      <div className="banner-track" ref={track} onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {banners.map((b) => (
          <article className="banner" key={b.id}>
            {b.imagen && <img src={b.imagen} alt="" />}
            <div className="banner-copy">
              {b.titulo && <h2 className="chrome-text">{b.titulo}</h2>}
              {b.texto && <p>{b.texto}</p>}
              {b.boton && <button type="button" className="btn-gold" onClick={() => onLink(b.enlace)}>{b.boton}</button>}
            </div>
          </article>
        ))}
      </div>
      {count > 1 && <>
        <button type="button" className="gallery-arrow gallery-arrow--prev" onClick={() => go(index - 1)} aria-label="Promoción anterior"><ChevronLeft size={20} /></button>
        <button type="button" className="gallery-arrow gallery-arrow--next" onClick={() => go(index + 1)} aria-label="Promoción siguiente"><ChevronRight size={20} /></button>
        <div className="gallery-dots">
          {banners.map((b, i) => <button type="button" key={b.id} className={i === index ? 'active' : ''} onClick={() => go(i)} aria-label={`Ver promoción ${i + 1}`} />)}
        </div>
      </>}
    </section>
  );
}
