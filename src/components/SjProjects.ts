import projects from '../data/projects.json';

type Locale = 'en' | 'zh-Hans';

interface Project {
  name: string;
  logo: string;
  href: string;
  description: Record<Locale, string>;
}

interface Section {
  id: string;
  title: Record<Locale, string>;
  projects: Project[];
}

const SECTIONS = (projects as {sections: Section[]}).sections;

// Docusaurus imports this module in Node while prerendering, where there is no
// `HTMLElement`; an empty base keeps module evaluation safe on the server.
const HTMLElementBase: typeof HTMLElement =
  typeof HTMLElement !== 'undefined'
    ? HTMLElement
    : (class {} as unknown as typeof HTMLElement);

const STYLES = `
:host { display: block; }

.sections {
  max-width: 76rem;
  margin: 0 auto 4rem;
  padding: 0 1.25rem;
}

.section + .section { margin-top: 2.5rem; }

.section-title {
  margin: 0 0 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--ifm-color-emphasis-200);
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(16.5rem, 100%), 1fr));
  gap: 0.75rem;
}

.card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.875rem;
  border: 1px solid var(--duckfn-card-border);
  border-radius: 10px;
  background: var(--duckfn-card-bg);
  color: var(--ifm-font-color-base);
  text-decoration: none;
  transition:
    border-color 0.2s var(--ifm-transition-timing-default),
    box-shadow 0.2s var(--ifm-transition-timing-default),
    transform 0.2s var(--ifm-transition-timing-default);
}

.card:hover {
  border-color: var(--duckfn-blue);
  box-shadow: var(--duckfn-shadow);
  color: var(--ifm-font-color-base);
  text-decoration: none;
}

@media (prefers-reduced-motion: no-preference) {
  .card:hover { transform: translateY(-2px); }
}

.card:focus-visible {
  outline: 2px solid var(--duckfn-blue);
  outline-offset: 2px;
}

.tile {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 10px;
  background: var(--sj-tile-bg);
}

.tile img {
  display: block;
  width: 1.75rem;
  height: 1.75rem;
  object-fit: contain;
}

.body {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.name {
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.desc {
  font-size: 0.8rem;
  line-height: 1.35;
  color: var(--ifm-color-emphasis-700);
}
`;

/**
 * `<sj-projects>` — the home page's project navigation: a card per project,
 * grouped in the same sections as the GitHub profile README.
 *
 * The data comes from `src/data/projects.json` (regenerate with
 * `npm run sync-projects`), so adding a project never touches the markup. A
 * card links to the project's docs site when it has one and to its GitHub
 * repository otherwise; that choice is baked into each `href` by the sync
 * script.
 *
 * `locale` picks the strings: the English page writes `locale="en"`, the
 * Chinese translation `locale="zh-Hans"`.
 */
export class SjProjects extends HTMLElementBase {
  static get observedAttributes(): string[] {
    return ['locale'];
  }

  readonly #container: HTMLElement;
  #rendered: Locale | null = null;

  constructor() {
    super();
    const shadow = this.attachShadow({mode: 'open'});
    const style = document.createElement('style');
    style.textContent = STYLES;
    this.#container = document.createElement('div');
    this.#container.className = 'sections';
    shadow.append(style, this.#container);
  }

  get locale(): Locale {
    return this.getAttribute('locale') === 'zh-Hans' ? 'zh-Hans' : 'en';
  }

  attributeChangedCallback(): void {
    if (this.isConnected) {
      this.#render();
    }
  }

  connectedCallback(): void {
    this.#render();
  }

  #render(): void {
    const locale = this.locale;
    if (this.#rendered === locale) {
      return;
    }
    this.#rendered = locale;
    const fragment = document.createDocumentFragment();
    for (const section of SECTIONS) {
      fragment.append(this.#section(section, locale));
    }
    this.#container.replaceChildren(fragment);
  }

  #section(section: Section, locale: Locale): HTMLElement {
    const root = document.createElement('section');
    root.className = 'section';
    const heading = document.createElement('h2');
    heading.className = 'section-title';
    heading.textContent = section.title[locale];
    const grid = document.createElement('div');
    grid.className = 'grid';
    for (const project of section.projects) {
      grid.append(this.#card(project, locale));
    }
    root.append(heading, grid);
    return root;
  }

  #card(project: Project, locale: Locale): HTMLElement {
    const card = document.createElement('a');
    card.className = 'card';
    card.href = project.href;
    // The cards leave this index for another site, so keep the index open.
    card.target = '_blank';
    card.rel = 'noopener noreferrer';

    const tile = document.createElement('span');
    tile.className = 'tile';
    const logo = document.createElement('img');
    logo.src = project.logo;
    logo.alt = '';
    logo.width = 28;
    logo.height = 28;
    logo.loading = 'lazy';
    tile.append(logo);

    const body = document.createElement('span');
    body.className = 'body';
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = project.name;
    const desc = document.createElement('span');
    desc.className = 'desc';
    desc.textContent = project.description[locale];
    body.append(name, desc);

    card.append(tile, body);
    return card;
  }
}

/** Defines `<sj-projects>`; idempotent and a no-op outside the browser. */
export function registerSjElements(): void {
  if (typeof customElements === 'undefined') {
    return;
  }
  if (!customElements.get('sj-projects')) {
    customElements.define('sj-projects', SjProjects);
  }
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'sj-projects': {locale?: Locale};
    }
  }
}
