import { useRef } from 'react';
import { pillars } from '@/config/content';
import { useReveal } from '@/hooks/useReveal';
import { asset } from '@/lib/asset';

/** Diferenciais: foto da equipe JF em diagnóstico + os quatro pilares em "painel de instrumentos" */
export function PillarsSection() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <section ref={ref} id="diferenciais" className="band band--pillars">
      <div className="wrap pillars-layout pillars-layout--photo">
        <header className="section-head section-head--left pillars-head" data-reveal>
          <p className="kicker">Diferenciais</p>
          <h2>Cuidado e confiança em cada detalhe</h2>
          <p className="section-head__lead">Ambiente organizado, processo transparente e atenção técnica em cada veículo que entra no box.</p>
        </header>

        <figure className="pillars-photo" data-reveal="1">
          <div className="pillars-photo__frame">
            <picture>
              <source
                type="image/webp"
                srcSet={`${asset('/media/diferenciais/jf-diagnostico-800.webp')} 800w, ${asset('/media/diferenciais/jf-diagnostico-1408.webp')} 1408w`}
                sizes="(max-width: 1080px) 100vw, 46vw"
              />
              <img
                src={asset('/media/diferenciais/jf-diagnostico-1408.jpg')}
                width={1408}
                height={1117}
                loading="lazy"
                decoding="async"
                alt="Profissional da JF Oficina, de macacão preto com o logo da JF, faz o diagnóstico eletrônico de um carro com o capô aberto usando um tablet de scanner, na oficina com o logo da JF na parede"
              />
            </picture>
            <span className="pillars-photo__corner pillars-photo__corner--tl" aria-hidden="true" />
            <span className="pillars-photo__corner pillars-photo__corner--br" aria-hidden="true" />
          </div>
          <figcaption className="pillars-photo__tag">
            <span className="pillars-photo__dot" aria-hidden="true" />
            Diagnóstico automotivo na JF Oficina
          </figcaption>
        </figure>

        <ol className="pillars">
          {pillars.map((p, i) => (
            <li key={p.title} className="pillar" data-reveal={i}>
              <span className="pillar__gauge" style={{ ['--p' as string]: `${(i + 1) * 25}%` }} aria-hidden="true" />
              <div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
