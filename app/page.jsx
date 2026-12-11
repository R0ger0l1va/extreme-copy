import Image from 'next/image';
import { assetPath } from './asset-path';
import {
  ArrowDown, ArrowRight, ArrowUpRight, Database, HardDrive,
  MessageCircle, Phone, Smartphone,
} from 'lucide-react';
import site from '../content/site.json';
import categories from '../content/catalog.json';
import Catalog from './catalog';

const serviceIcons = {
  'hard-drive': HardDrive,
  database: Database,
  phone: Smartphone,
};

function Brand() {
  return (
    <a className="brand" href="#inicio">
      {site.brand.first}<span>{site.brand.accent}</span>
    </a>
  );
}

export default function Home() {
  const { accessibility, navigation, hero, services, contact, brand } = site;
  const whatsappUrl = `https://wa.me/${contact.whatsapp.number}`;

  return (
    <>
      <a className="skip" href="#contenido">{accessibility.skip}</a>
      <header id="inicio" className="header">
        <div className="container header-inner">
          <Brand />
          <nav aria-label={accessibility.navigation}>
            {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          </nav>
        </div>
      </header>

      <main id="contenido">
        <section className="container hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">{hero.eyebrow}</p>
            <h1 id="hero-title">{hero.title}<br /><em>{hero.accent}</em></h1>
            <p className="description">{hero.description}</p>
            <div className="actions">
              <a className="button primary" href={whatsappUrl}>
                <MessageCircle aria-hidden size={19} />{hero.action}<ArrowUpRight aria-hidden size={16} />
              </a>
              <a className="button secondary" href="#servicios">{hero.secondary}<ArrowDown aria-hidden size={16} /></a>
            </div>
          </div>
          <div className="hero-image">
            <Image {...hero.image} src={assetPath(hero.image.src)} sizes="(max-width: 760px) 94vw, 52vw" preload />
          </div>
        </section>

        <section id="servicios" className="services" aria-labelledby="services-title">
          <div className="container">
            <h2 id="services-title">{services.title}</h2>
            <div className="cards">
              {services.items.map(({ icon, title, description }) => {
                const Icon = serviceIcons[icon];
                return (
                  <article className="card" key={title}>
                    {Icon && <span className="icon"><Icon aria-hidden size={25} /></span>}
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <Catalog config={site.catalog} categories={categories} />

        <section id="contacto" className="container contact" aria-labelledby="contact-title">
          <div>
            <h2 id="contact-title">{contact.title}</h2>
            <p className="description">{contact.description}</p>
          </div>
          <div className="contact-links">
            <a href={whatsappUrl}>
              <MessageCircle aria-hidden />
              <span><small>{contact.whatsapp.label} · {contact.whatsapp.name}</small>{contact.whatsapp.displayNumber}</span>
              <ArrowUpRight aria-hidden size={19} />
            </a>
            <a href={`tel:${contact.phone.number}`}>
              <Phone aria-hidden />
              <span><small>{contact.phone.label} · {contact.phone.name}</small>{contact.phone.displayNumber}</span>
              <ArrowRight aria-hidden size={19} />
            </a>
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-inner"><Brand /><p>{brand.tagline}</p></div>
      </footer>
    </>
  );
}
