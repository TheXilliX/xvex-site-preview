import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {resourcePages, resourceTitles} from '../public/resources.js';
const base='/xvex-site-preview';
await mkdir('dist',{recursive:true});await cp('public','dist',{recursive:true});
let html=await readFile('public/index.html','utf8');
html=html.replace('<html lang="ru">', `<html lang="ru" data-site-base="${base}">`);
html=html.replace(/(href|src)="\/(?!\/)/g,`$1="${base}/`);
html=html.replace('<title>',`<script src="${base}/pages-runtime.js"></script><title>`);
await writeFile('dist/index.html',html);await writeFile('dist/404.html',html);
const publicPages = ['download','help','whats-new','sync','login','register','account','connect','admin','confirm-email','forgot-password','reset-password','confirm-email-change','confirm-password-change','confirm-account-delete'];
for (const path of [...publicPages.map(page => '/' + page), ...Object.keys(resourcePages)]) {
  const content = resourcePages[path]?.().replace(/(href|src)="\/(?!\/)/g, `$1="${base}/`);
  const page = content ? html.replace('<title>X.Vex</title>', `<title>${resourceTitles[path]} · X.Vex</title>`)
    .replace('<main id="main" class="wrap"></main>', `<main id="main" class="wrap">${content}</main>`) : html;
  await mkdir('dist' + path, {recursive:true});
  await writeFile('dist' + path + '/index.html', page);
}
let css=await readFile('public/style.css','utf8');css=css.replace(/url\((["']?)\/assets\//g,`url($1${base}/assets/`);await writeFile('dist/style.css',css);
await writeFile('dist/pages-runtime.js', `(() => {
  const base = ${JSON.stringify(base)};
  const selector = '[href],[src]';
  const prefix = element => {
    for (const attribute of ['href', 'src']) {
      const value = element.getAttribute(attribute);
      if (value === '/download/windows') {
        element.setAttribute(attribute, 'https://github.com/TheXilliX/xvex-updates/releases/latest');
      } else if (value?.startsWith('/') && !value.startsWith('//') && value !== base && !value.startsWith(base + '/')) {
        element.setAttribute(attribute, base + value);
      }
    }
  };
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches(selector)) prefix(node);
        node.querySelectorAll(selector).forEach(prefix);
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  const request = window.fetch.bind(window);
  window.fetch = (url, args) => String(url).startsWith('/api/')
    ? Promise.resolve(new Response(JSON.stringify({ error: 'Это публичный предпросмотр сайта. Для аккаунтов и синхронизации нужен сервер.' }), {
      status: 503,
      headers: { 'content-type': 'application/json' },
    }))
    : request(url, args);
})();`);
