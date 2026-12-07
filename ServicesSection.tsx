import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { serviceSlides } from '@/config/content';
import { waTarget, whatsappLink } from '@/config/site';
import { Icon } from '@/components/ui/Icon';
import { asset } from '@/lib/asset';
import { useReveal } from '@/hooks/useReveal';
import { usePrefersReducedMotion } from '@/hooks/useEnvironment';

/**
 * SERVIÇOS — carrossel 3D: cartão central em destaque, laterais em perspectiva.
 * Navegação por setas, arrastar (mouse/toque), teclado (← →) e indicador.
 */
const N = serviceSlides.length;
const wrap = (i: number) => ((i % N) + N) % N;
/** menor distância circular entre o slide i e a posição atual (pode ser fracionária) */
const offsetOf = (i: number, pos: number) => {
  let d = (i - pos) % N;
  if (d > N / 2) d -= N;
  if (d < -N / 2) d += N;
  return d;
};

export function ServicesSection() {
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  useReveal(ref);

  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState(0); // deslocamento do arrasto, em "cartões"
  const [dragging, setDragging] = useState(false);
  const [spacing, setSpacing] = useState(360);
  const [narrow, setNarrow] = useState(false);
  const dragState = useRef({ x0: 0, t0: 0, moved: false, id: -1 });

  /* ---------- rotação automática (a cada 4 s, em loop) ---------- */
  const AUTOPLAY_MS = 4000;
  const [hover, setHover] = useState(false); // mouse sobre o carrossel
  const [touching, setTouching] = useState(false); // dedo na tela
  const [focused, setFocused] = useState(false); // navegação por teclado dentro do carrossel
  const [visible, setVisible] = useState(false); // seção na tela
  const [pageHidden, setPageHidden] = useState(false);
  const autoplay = !reduced && !hover && !touching && !focused && !dragging && visible && !pageHidden;

  useEffect(() => {
    if (!autoplay) return;
    // reinicia a contagem a cada troca (manual ou automática): sempre 4 s parado em cada serviço
    const t = window.setTimeout(() => setActive((a) => wrap(a + 1)), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [autoplay, active]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    const onVis = () => setPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // após o toque, espera um pouco antes de retomar (o visitante pode estar lendo)
  useEffect(() => {
    if (!touching) return;
    const up = () => window.setTimeout(() => setTouching(false), 2500);
    window.addEventListener('touchend', up, { once: true });
    window.addEventListener('touchcancel', up, { once: true });
    return () => {
      window.removeEventListener('touchend', up);
      window.removeEventListener('touchcancel', up);
    };
  }, [touching]);

  // mede o cartão para calcular o espaçamento entre os slides
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const card = el.querySelector<HTMLElement>('.svc-card');
      const w = card?.offsetWidth || 360;
      const isNarrow = el.clientWidth < 700;
      setNarrow(isNarrow);
      setSpacing(w * (isNarrow ? 0.88 : 0.74));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);

  const go = useCallback((step: number) => setActive((a) => wrap(a + step)), []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    dragState.current = { x0: e.clientX, t0: performance.now(), moved: false, id: e.pointerId };
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging || e.pointerId !== dragState.current.id) return;
    const dx = e.clientX - dragState.current.x0;
    if (Math.abs(dx) > 6 && !dragState.current.moved) {
      dragState.current.moved = true;
      stageRef.current?.setPointerCapture(e.pointerId);
    }
    setDrag(-dx / spacing);
  };
  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging || e.pointerId !== dragState.current.id) return;
    const dx = e.clientX - dragState.current.x0;
    const dt = Math.max(1, performance.now() - dragState.current.t0);
    const velocity = dx / dt; // px/ms
    let step = Math.round(-dx / spacing);
    if (step === 0 && (Math.abs(velocity) > 0.45 || Math.abs(dx) > spacing * 0.18)) step = dx < 0 ? 1 : -1;
    setDragging(false);
    setDrag(0);
    if (step) go(step);
  };
  // após arrastar, ignora o clique que o navegador dispara ao soltar
  const onClickCapture = (e: MouseEvent) => {
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragState.current.moved = false;
    }
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    }
  };

  // brilho metálico que acompanha o mouse no cartão central
  const onCardMove = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  useEffect(() => {
    if (!dragging) return;
    const cancel = () => {
      setDragging(false);
      setDrag(0);
    };
    window.addEventListener('blur', cancel);
    return () => window.removeEventListener('blur', cancel);
  }, [dragging]);

  const pos = active + drag;
  const current = serviceSlides[active];

  return (
    <section ref={ref} id="servicos" className="band band--svc" aria-label="Nossos serviços">
      <div className="svc-bg" aria-hidden="true">
        <span className="svc-bg__grid" />
        <span className="svc-bg__scan" />
      </div>

      <div className="wrap">
        <header className="svc-head" data-reveal>
          <img className="svc-head__logo" src={asset('/brand/jf-logo-520.webp')} alt="JF Oficina e Troca de Óleo" width={260} height={130} loading="lazy" />
          <h2>
            Nossos <span>serviços</span>
          </h2>
          <p>Cuidado completo para o seu veículo, com qualidade e confiança.</p>
        </header>
      </div>

      <div
        className={`svc-carousel ${dragging ? 'is-dragging' : ''} ${reduced ? 'is-reduced' : ''}`}
        role="region"
        aria-roledescription="carrossel"
        aria-label="Serviços da JF Oficina"
        tabIndex={0}
        onKeyDown={onKey}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(false)}
        onTouchStart={() => setTouching(true)}
        onFocus={(e) => e.currentTarget.matches(':focus-within') && e.target.matches(':focus-visible') && setFocused(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocused(false)}
        data-autoplay={autoplay ? 'on' : 'off'}
        data-reveal="1"
      >
        <button type="button" className="svc-arrow svc-arrow--prev" onClick={() => go(-1)} aria-label="Serviço anterior">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>

        <div
          ref={stageRef}
          className="svc-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={onClickCapture}
        >
          {serviceSlides.map((s, i) => {
            const d = offsetOf(i, pos);
            const ad = Math.abs(d);
            const isActive = i === active && !dragging;
            const style: CSSProperties = {
              transform: `translate(-50%, -50%) translateX(${d * spacing}px) translateZ(${-ad * (narrow ? 120 : 220)}px) rotateY(${Math.max(-55, Math.min(55, -d * (narrow ? 22 : 32)))}deg) scale(${1 - Math.min(ad, 2) * 0.07})`,
              zIndex: 100 - Math.round(ad * 10),
              opacity: ad > 2.4 ? 0 : 1 - Math.max(0, ad - 1) * 0.55,
              ['--dim' as string]: Math.min(ad, 1.2).toFixed(3),
            };
            return (
              <article
                key={s.title}
                className={`svc-card ${isActive ? 'is-active' : ''}`}
                style={style}
                aria-roledescription="slide"
                aria-label={`${i + 1} de ${N}: ${s.title}`}
                aria-hidden={i !== active}
                onClick={() => i !== active && setActive(i)}
                onMouseMove={isActive ? onCardMove : undefined}
              >
                <div className="svc-card__photo">
                  <img src={asset(s.photo)} alt={s.alt} width={700} height={552} loading="lazy" decoding="async" draggable={false} />
                </div>
                <div className="svc-card__body">
                  <span className="svc-card__icon">
                    <Icon name={s.icon} />
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <ul className="svc-card__details">
                    {s.details.map((d2) => (
                      <li key={d2}>{d2}</li>
                    ))}
                  </ul>
                  <a
                    className="svc-card__cta"
                    href={whatsappLink(`Olá! Quero saber mais sobre: ${s.title}.`)}
                    target={waTarget}
                    rel="noreferrer"
                    tabIndex={i === active ? 0 : -1}
                  >
                    Saiba mais
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M7 4l6 6-6 6" />
                    </svg>
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <button type="button" className="svc-arrow svc-arrow--next" onClick={() => go(1)} aria-label="Próximo serviço">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="svc-indicator">
        <p className="svc-indicator__label" aria-live={autoplay ? 'off' : 'polite'}>
          <b>{String(active + 1).padStart(2, '0')}</b>
          <span>/ {String(N).padStart(2, '0')}</span>
          <em>{current.title}</em>
        </p>
        <div className="svc-indicator__bars" role="tablist" aria-label="Escolher serviço">
          {serviceSlides.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={s.title}
              className={i === active ? 'is-on' : ''}
              onClick={() => setActive(i)}
            >
              <i />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
