// Regenerates the project navigation data from the sibling clones:
//
//   static/logos/<name>.<ext>   one logo per project, copied verbatim
//   src/data/projects.json      sections + cards (name, logo, link, one-liner)
//
// Run from the repository root:  npm run sync-projects
//
// A project links to its GitHub Pages site when it has one, and to its GitHub
// repository otherwise. Logos are read from `../<repo>/...`, so the clones have
// to sit next to this repository (the second half of the monorepo layout).

import {execFileSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOGO_DIR = join(ROOT, 'static', 'logos');
const DATA_FILE = join(ROOT, 'src', 'data', 'projects.json');

const GH = 'https://github.com/shijianjs/';
const SITE = 'https://shijianjs.github.io/';

// Repositories that must never appear in the navigation, even if a later sync
// adds them back to SECTIONS. Keep in sync with `BLACKLIST` in
// shijianjs/scripts/gen_cards.py.
// All forks of this account are excluded too: queried live via `gh` below, with
// the current forks listed here as an offline fallback.
const BLACKLIST = new Set([
  'bertie',                // early Erlang/OTP experiment
  'katacoda-scenarios',    // legacy Katacoda scenarios
  'duckdb-community-extensions',
  'kotlin-wrappers',
  'public-image-mirror',
  'quack-rs',
  'siyuan-note-bazaar',
]);

function loadForks() {
  try {
    const out = execFileSync('gh', [
      'repo', 'list', 'shijianjs', '--limit', '200',
      '--json', 'name,isFork', '--jq', '.[] | select(.isFork) | .name',
    ], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']});
    return out.split(/\s+/).filter(Boolean);
  } catch {
    return [];
  }
}

const EXCLUDED = new Set([...BLACKLIST, ...loadForks()]);

// The Iconify `mdi/github` path, used for projects without a logo of their own.
const GITHUB_MARK =
  'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 ' +
  '0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 ' +
  '17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 ' +
  '1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 ' +
  '1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 ' +
  '3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 ' +
  '3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 ' +
  '1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';

const D = 'docs/src/jsMain/resources/static/img';
const K = 'docs/static/img';

// Each project: name, English one-liner, Chinese one-liner, logo file (relative
// to the sibling clone, or null for the GitHub mark), and whether it has a
// GitHub Pages site of its own.
function p(name, en, zh, logo, docs) {
  return {name, en, zh, logo, docs};
}

const SECTIONS = [
  {
    id: 'duckdb',
    en: 'DuckDB extensions',
    zh: 'DuckDB 扩展',
    projects: [
      p('duckfn', 'Write DuckDB extensions in Rust.', '用 Rust 写 DuckDB 扩展。',
        `../duckfn/${K}/duckfn-logo.svg`, true),
      p('duckfn-extension-template', 'Template for duckfn extensions.', 'duckfn 扩展的项目模板。',
        `../duckfn-extension-template/${K}/logo.svg`, true),
      p('duckfn-kuva', 'SVG charts from SQL.', '一条 SQL 出一张 SVG 图。',
        `../duckfn-kuva/${K}/logo.svg`, true),
      p('duckfn-palette', '160 color functions for SQL.', '160 个颜色函数。',
        `../duckfn-palette/${K}/logo.svg`, true),
      p('duckfn-statrs', 'statrs statistics, in SQL.', '把 statrs 统计搬进 SQL。',
        `../duckfn-statrs/${K}/logo.svg`, true),
      p('duckfn-quantstats', 'Backtest metrics in SQL.', 'SQL 里算回测指标。',
        `../duckfn-quantstats/${K}/logo.svg`, true),
      p('duckfn-open', 'Open paths and URLs from SQL.', '在 SQL 里打开路径和 URL。',
        `../duckfn-open/${K}/logo.svg`, true),
    ],
  },
  {
    id: 'ktjs',
    en: 'Kotlin/JS wrappers',
    zh: 'Kotlin/JS 封装',
    projects: [
      p('ktjs-vaadin', 'Vaadin web components in Kotlin.', 'Vaadin 组件的 Kotlin 封装。',
        `../ktjs-vaadin/${D}/ktjs-vaadin-logo.svg`, true),
      p('ktjs-echarts', 'echarts wrappers for Kotlin/JS.', 'echarts 的 Kotlin 封装。',
        `../ktjs-echarts/${D}/ktjs-echarts-logo.svg`, true),
      p('ktjs-iconify', 'Iconify packages in Kotlin/JS.', 'Iconify 的 Kotlin 封装。',
        `../ktjs-iconify/${D}/ktjs-iconify-logo.svg`, true),
      p('ktjs-aggrid', 'AG Grid Community in Kotlin/JS.', 'AG Grid 的 Kotlin 封装。',
        `../ktjs-aggrid/${D}/ktjs-aggrid-logo.svg`, true),
      p('ktjs-anime', 'anime.js animations in Kotlin.', 'anime.js 动画的封装。',
        `../ktjs-anime/${D}/ktjs-anime-logo.svg`, true),
      p('ktjs-anser', 'ANSI to HTML, in Kotlin/JS.', 'ANSI 转 HTML 的封装。',
        `../ktjs-anser/${D}/ktjs-anser-logo.svg`, true),
      p('ktjs-bpmn', 'bpmn-js viewer and modeler.', 'bpmn-js 的 Kotlin 绑定。',
        `../ktjs-bpmn/${D}/ktjs-bpmn-logo.svg`, true),
      p('ktjs-dockview', 'Dockview panels in Kotlin/JS.', 'Dockview 面板的封装。',
        `../ktjs-dockview/${D}/ktjs-dockview-logo.svg`, true),
      p('ktjs-fullcalendar', 'FullCalendar 7 in Kotlin/JS.', 'FullCalendar 的封装。',
        `../ktjs-fullcalendar/${D}/ktjs-fullcalendar-logo.svg`, true),
      p('ktjs-gridstack', 'GridStack dashboard layouts.', 'GridStack 布局的封装。',
        `../ktjs-gridstack/${D}/ktjs-gridstack-logo.svg`, true),
      p('ktjs-gsap', 'GSAP core and free plugins.', 'GSAP 动画的封装。',
        `../ktjs-gsap/${D}/ktjs-gsap-logo.svg`, true),
      p('ktjs-logic-flow', 'LogicFlow flow chart editor.', 'LogicFlow 流程图的绑定。',
        `../ktjs-logic-flow/${D}/ktjs-logic-flow-logo.svg`, true),
      p('ktjs-mermaid', 'mermaid diagrams in Kotlin/JS.', 'mermaid 图表的封装。',
        `../ktjs-mermaid/${D}/ktjs-mermaid-logo.svg`, true),
      p('ktjs-monaco-editor', 'monaco-editor in Kotlin/JS.', 'monaco 编辑器的封装。',
        `../ktjs-monaco-editor/${D}/ktjs-monaco-editor-logo.svg`, true),
      p('ktjs-photoswipe', 'PhotoSwipe 5 image galleries.', 'PhotoSwipe 图库的封装。',
        `../ktjs-photoswipe/${D}/ktjs-photoswipe-logo.svg`, true),
      p('ktjs-sortable', 'SortableJS drag and drop.', 'SortableJS 拖拽的封装。',
        `../ktjs-sortable/${D}/ktjs-sortable-logo.svg`, true),
      p('ktjs-tiptap', 'Tiptap rich text editor.', 'Tiptap 富文本的封装。',
        `../ktjs-tiptap/${D}/ktjs-tiptap-logo.svg`, true),
      p('ktjs-vtable', 'VTable grids in Kotlin/JS.', 'VTable 表格的封装。',
        `../ktjs-vtable/${D}/ktjs-vtable-logo.svg`, true),
      p('ktjs-xterm', 'xterm.js terminals in Kotlin/JS.', 'xterm.js 终端的封装。',
        `../ktjs-xterm/${D}/ktjs-xterm-logo.svg`, true),
      p('ktjs-oop-react', "oop-react's model for Kotlin/JS.", 'oop-react 的 Kotlin 版。',
        `../ktjs-oop-react/${D}/ktjs-oop-react-logo.svg`, false),
    ],
  },
  {
    id: 'ktjs-kits',
    en: 'Kotlin/JS toolkits',
    zh: 'Kotlin/JS 工具链',
    projects: [
      p('ktjs-dom-kit', 'Helpers for Web Components.', '手写 Web Components 的工具。',
        `../ktjs-dom-kit/${D}/ktjs-dom-kit-logo.svg`, true),
      p('ktjs-docusaurus', 'Docusaurus in Kotlin/JS.', '用 Kotlin/JS 写文档站。',
        `../ktjs-docusaurus/${D}/ktjs-docusaurus-logo.svg`, true),
      p('ktjs-wrapper-template', 'Scaffold for a JS wrapper.', 'Kotlin/JS 封装的脚手架。',
        `../ktjs-wrapper-template/${D}/ktjs-wrapper-template-logo.svg`, true),
    ],
  },
  {
    id: 'kmp',
    en: 'Kotlin Multiplatform',
    zh: 'Kotlin Multiplatform',
    projects: [
      p('kmp-duckdb', 'DuckDB and Arrow for Kotlin.', 'Kotlin 里的 DuckDB 与 Arrow。',
        `../kmp-duckdb/${D}/kmp-duckdb-logo.svg`, true),
      p('kmp-hutool', 'Hutool utilities for KMP.', 'Hutool 工具的 KMP 版。',
        `../kmp-hutool/${D}/kmp-hutool-logo.svg`, true),
      p('kmp-reflect', 'Reflection for KMP, via KSP.', 'KMP 的编译期反射。',
        `../kmp-reflect/${D}/kmp-reflect-logo.svg`, true),
    ],
  },
  {
    id: 'siyuan',
    en: 'SiYuan plugins',
    zh: '思源笔记插件',
    projects: [
      p('siyuan-plugin-markmap-view', 'Notes as a markmap mind map.', '笔记转成思维导图。',
        '../siyuan-plugin-markmap-view/icon.png', false),
      p('siyuan-plugin-iconify-emoji', 'Iconify in the emoji picker.', 'emoji 面板里用 Iconify。',
        '../siyuan-plugin-iconify-emoji/icon.png', false),
    ],
  },
  {
    id: 'localai',
    en: 'LocalAI',
    zh: 'LocalAI',
    projects: [
      p('localai-cn-sources', 'Make LocalAI work in China.', '让 LocalAI 在国内可用。',
        '../localai-cn-sources/.idea/icon.svg', true),
      p('localai-unlimited-svg', 'Unlimited-SVG workbench for LocalAI.', 'LocalAI 的 Unlimited-SVG 工作台。',
        '../localai-unlimited-svg/docs/static/img/logo.svg', true),
    ],
  },
  {
    id: 'frontend',
    en: 'Frontend',
    zh: '前端',
    projects: [
      p('oop-react', 'React without hooks.', '不用 hooks 的 React。',
        `../oop-react/${K}/logo.png`, true),
      p('antdv-next-wc', 'Ant Design Vue as elements.', 'Ant Design Vue 的 Web 组件。', null, true),
      p('userscripts', 'Tampermonkey scripts and styles.', '油猴脚本和 Stylus 样式。', null, false),
    ],
  },
  {
    id: 'apps',
    en: 'Apps and tools',
    zh: '应用与工具',
    projects: [
      p('keepass-github-secrets', 'KeePass fields to GitHub.', '把 KeePass 字段推到 GitHub。', null, false),
      p('maven-central-publishing', 'One Maven Central bundle.', '合并成一次 Maven 发布。',
        '../maven-central-publishing/.idea/icon.svg', false),
      p('dev-agent-skills', 'Agent Skills, installed via npx.', '自用的 Agent Skills。', null, false),
    ],
  },
];

const GITHUB_SVG = (fill) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">` +
  `<path fill="${fill}" d="${GITHUB_MARK}"/></svg>\n`;

function main() {
  mkdirSync(LOGO_DIR, {recursive: true});
  mkdirSync(dirname(DATA_FILE), {recursive: true});

  const stale = SECTIONS.flatMap((s) => s.projects.map((p) => p.name))
    .filter((name) => EXCLUDED.has(name));
  if (stale.length) console.log('blacklisted (skipped):', stale.join(', '));

  let count = 0;
  const sections = SECTIONS.map((section) => ({
    id: section.id,
    title: {en: section.en, 'zh-Hans': section.zh},
    projects: section.projects
      .filter((project) => !EXCLUDED.has(project.name))
      .map((project) => {
        let file;
        if (project.logo) {
          const source = join(ROOT, project.logo);
          if (!existsSync(source)) {
            throw new Error(`missing logo for ${project.name}: ${source}`);
          }
          const ext = project.logo.slice(project.logo.lastIndexOf('.')).toLowerCase();
          file = `${project.name}${ext}`;
          copyFileSync(source, join(LOGO_DIR, file));
        } else {
          file = `${project.name}.svg`;
          // Gray, so the mark reads on the light logo chip in both colour modes.
          writeFileSync(join(LOGO_DIR, file), GITHUB_SVG('#6e7781'));
        }
        count += 1;
        return {
          name: project.name,
          logo: `/logos/${file}`,
          href: project.docs ? `${SITE}${project.name}/` : `${GH}${project.name}`,
          description: {en: project.en, 'zh-Hans': project.zh},
        };
      }),
  }));

  writeFileSync(DATA_FILE, JSON.stringify({sections}, null, 2) + '\n');
  console.log(`wrote ${count} projects -> ${DATA_FILE}`);
}

main();
