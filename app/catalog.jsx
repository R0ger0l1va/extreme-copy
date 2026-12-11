'use client';

import { useState } from 'react';
import { assetPath } from './asset-path';
import { Download, Search } from 'lucide-react';

const normalize = (text) => text.toLocaleLowerCase('es').replaceAll('ñ', '\uE000')
  .normalize('NFD').replace(/\p{M}/gu, '');

function interpolate(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key]);
}

export default function Catalog({ config, categories }) {
  const [categoryId, setCategoryId] = useState(categories[0].id);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const category = categories.find(({ id }) => id === categoryId);
  const search = normalize(query.trim());
  const matches = category.items.filter(({ title }) => normalize(title).includes(search));
  const pages = Math.ceil(matches.length / config.pageSize);
  const offset = (page - 1) * config.pageSize;
  const visible = matches.slice(offset, offset + config.pageSize);

  function changePage(nextPage) {
    setPage(nextPage);
    document.getElementById('catalog-results').focus();
  }

  return (
    <section id="catalogo" className="catalog" aria-labelledby="catalog-title">
      <div className="container">
        <div className="catalog-heading">
          <h2 id="catalog-title">{config.title}</h2>
          <a className="button primary" href={assetPath(config.pdf)} download>
            <Download aria-hidden size={18} /> {config.download}
          </a>
        </div>

        <div className="catalog-toolbar">
          <div className="catalog-types" role="group" aria-label={config.categoriesLabel}>
            {categories.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={categoryId === id}
                onClick={() => { setCategoryId(id); setPage(1); }}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="catalog-search">
            <Search aria-hidden size={18} />
            <input
              type="search"
              aria-label={config.searchLabel}
              placeholder={config.searchPlaceholder}
              value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }}
            />
          </label>
        </div>

        <div id="catalog-results" tabIndex={-1} className="catalog-results">
          <h3>{category.label}</h3>
          <p role="status">{interpolate(config.result, { count: matches.length })}</p>
        </div>

        {visible.length === 0 ? <p>{config.empty}</p> : (
          <ul className={category.id === 'novelas' ? 'catalog-names' : 'catalog-covers'}>
            {visible.map(({ image, title }) => (
              <li key={image ?? title}>
                <span>{title}</span>
                {image && <img src={assetPath(image)} alt="" loading="lazy" decoding="async" />}
              </li>
            ))}
          </ul>
        )}

        {pages > 1 && (
          <div className="catalog-pagination">
            <button type="button" disabled={page === 1} onClick={() => changePage(page - 1)}>
              {config.previous}
            </button>
            <span>{interpolate(config.page, { current: page, total: pages })}</span>
            <button type="button" disabled={page === pages} onClick={() => changePage(page + 1)}>
              {config.next}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
