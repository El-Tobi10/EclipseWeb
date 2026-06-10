import { useState } from 'react';
import './FAQ.css';

const faqItems = [
  { q: '¿Qué puedo hacer con Eclipse?', a: 'Navegá el multiverso otaku: sinopsis, personajes, trailers, openings y plataformas para ver anime o leer manga. Todo en un solo lugar ✨' },
  { q: '¿Puedo ver anime desde Eclipse?', a: 'No directamente, pero te llevamos a donde se ve de forma oficial y con una excelente calidad 🖥️🔥' },
  { q: '¿Y los mangas, los puedo leer acá?', a: 'No. Pero te muestra enlaces seguros y legales para hacerlo.' },
  { q: '¿La info se actualiza sola?', a: '¡Sí!, la app consume datos directamente desde MyAnimeList (Jikan API), que mantiene información actualizada.' },
  { q: '¿Puedo armar mi lista de favoritos?', a: '¡Sí! Guardá tus animes y mangas favoritos y volvé a ellos cuando quieras. Los favoritos se guardan en tu navegador.' },
  { q: '¿La app es gratuita?', a: '100% gratis. Lo único que podés necesitar son cuentas en los servicios externos si querés ver/leer desde ahí.' },
  { q: '¿Qué es la API Jikan?', a: 'Jikan es una API no oficial de MyAnimeList que provee información sobre anime, manga y personajes. Es gratuita y de acceso abierto.' },
  { q: '¿Puedo sugerir nuevos títulos?', a: '¡Claro! Podés contribuir al proyecto original en GitHub y ayudarnos a hacer crecer Eclipse con tus favoritos 💌✨' },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="faq-page">
      <h1 className="faq-title">❓ Preguntas Frecuentes</h1>
      <div className="faq-list">
        {faqItems.map((item, i) => (
          <div key={i} className={`faq-item ${open === i ? 'open' : ''}`} onClick={() => setOpen(open === i ? null : i)}>
            <div className="faq-question">
              <span>{item.q}</span>
              <span className="faq-arrow">{open === i ? '▲' : '▼'}</span>
            </div>
            {open === i && <div className="faq-answer">{item.a}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
