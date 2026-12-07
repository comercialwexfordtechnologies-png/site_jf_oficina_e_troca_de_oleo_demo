import { useRef } from 'react';
import { site, waTarget, whatsappLink } from '@/config/site';
import { useReveal } from '@/hooks/useReveal';
import { ContactForm } from '@/components/contact/ContactForm';
import { LocationMap } from '@/components/contact/LocationMap';
import { WhatsAppIcon } from '@/components/whatsapp/WhatsAppWidget';
import { InstagramIcon } from '@/components/ui/InstagramIcon';

/** CONTATO — formulário "Fale com a JF Oficina" sempre visível + dados de atendimento */
export function ContactSection() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const c = site.contact;
  const missing = !c.whatsapp || !c.address || c.hours.length === 0;

  return (
    <section ref={ref} id="contato" className="band band--cta" aria-labelledby="contato-titulo">
      <div className="wrap contact">
        <header className="contact__head" data-reveal>
          <p className="kicker">Contato</p>
          <h2 id="contato-titulo">Fale com a JF Oficina</h2>
          <p>Preencha seus dados e conte como podemos ajudar. Nossa equipe estará pronta para atender você.</p>
        </header>

        <div className="contact__grid">
          <div className="contact__panel" data-reveal="1">
            <ContactForm />
          </div>

          <aside className="contact__aside" data-reveal="2" aria-label="Outros canais de atendimento">
            <dl className="cta__card">
              {c.phoneDisplay && (
                <div>
                  <dt>WhatsApp e telefone</dt>
                  <dd>
                    <a className="contact__phone" href={whatsappLink()} target={waTarget} rel="noreferrer">
                      <WhatsAppIcon />
                      {c.phoneDisplay}
                    </a>
                  </dd>
                </div>
              )}
              {c.address && (
                <div>
                  <dt>Endereço</dt>
                  <dd>{c.address}</dd>
                </div>
              )}
              {c.hours.length > 0 && (
                <div>
                  <dt>Horário de funcionamento</dt>
                  <dd>
                    <ul className="hours-list">
                      {c.hours.map((h) => (
                        <li key={h.days} className={`hours ${h.time === 'Fechado' ? 'hours--closed' : ''}`}>
                          <span>{h.days}</span>
                          <b>{h.time}</b>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
              {c.instagram && (
                <div>
                  <dt>Instagram</dt>
                  <dd>
                    <a className="contact__ig" href={c.instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram da JF Oficina: ${c.instagramHandle} (abre em nova aba)`}>
                      <InstagramIcon />
                      {c.instagramHandle}
                    </a>
                  </dd>
                </div>
              )}
              <div>
                <dt>Como funciona</dt>
                <dd className="contact__steps">
                  <span>1. Preencha o formulário com seus dados.</span>
                  <span>2. O WhatsApp abre com a mensagem pronta.</span>
                  <span>3. Toque em enviar e nossa equipe responde.</span>
                </dd>
              </div>
              {c.mapsUrl && (
                <a className="btn btn--ghost" href={c.mapsUrl} target="_blank" rel="noreferrer">
                  Como chegar
                </a>
              )}
              {import.meta.env.DEV && missing && (
                <p className="dev-note">Preencha endereço e horários em src/config/site.ts (aviso visível só em desenvolvimento).</p>
              )}
            </dl>
          </aside>
        </div>

        <div data-reveal>
          <LocationMap />
        </div>
      </div>
    </section>
  );
}
