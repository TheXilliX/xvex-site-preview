const releaseApi = 'https://api.github.com/repos/TheXilliX/xvex-updates/releases';
const latestReleaseUrl = 'https://github.com/TheXilliX/xvex-updates/releases/latest';
let releaseRequest;

function loadLatestRelease() {
  releaseRequest ??= fetch(releaseApi + '/latest', {
    signal: AbortSignal.timeout(8000),
  }).then(response => {
    if (!response.ok) throw new Error('Release unavailable');
    return response.json();
  }).catch(error => {
    releaseRequest = undefined;
    throw error;
  });
  return releaseRequest;
}

export function whatsNew() {
  return `<header class="page-intro"><h1>Что нового</h1><p>Последняя версия X.Vex и предыдущие выпуски.</p></header>
  <section class="narrow guide" aria-labelledby="release-title">
    <h2 id="release-title">Последний выпуск</h2>
    <p data-release-status role="status">Загружаем сведения о выпуске…</p>
    <div class="release-notes" hidden></div>
    <a class="button" href="/download">Скачать X.Vex</a>
  </section>
  <section class="narrow guide" aria-labelledby="archive-title">
    <h2 id="archive-title">Предыдущие выпуски</h2>
    <p data-archive-status role="status">Загружаем выпуски…</p>
    <div class="release-archive"></div>
    <button class="button secondary" type="button" data-load-archive hidden>Показать ещё</button>
  </section>`;
}

const downloadPlatforms = [
  { id: 'windows', pattern: /_x64-setup\.exe$/i, label: 'Скачать для Windows', type: 'Windows x64', archiveLabel: 'Windows EXE' },
  { id: 'android', pattern: /Android-arm64\.apk$/i, label: 'Скачать APK', type: 'Android ARM64', archiveLabel: 'Android APK' },
];
const releaseAsset = (release, platform) => release.assets.find(asset => platform.pattern.test(asset.name));
const version = release => release.tag_name.replace(/^v/, '');

function appendNotes(container, body) {
  const lines = (body || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  let list;
  for (const line of lines) {
    const item = line.match(/^[-*]\s+(.+)/);
    if (item) {
      if (!list) {
        list = document.createElement('ul');
        container.append(list);
      }
      const bullet = document.createElement('li');
      bullet.textContent = item[1];
      list.append(bullet);
    } else {
      list = undefined;
      const paragraph = document.createElement('p');
      paragraph.textContent = line.replace(/^#{1,6}\s+/, '');
      container.append(paragraph);
    }
  }
  return lines.length > 0;
}

function appendRelease(container, release) {
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  const published = new Date(release.published_at);
  summary.textContent = 'Версия ' + version(release) + (Number.isFinite(+published)
    ? ' · ' + published.toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow' }) : '');
  details.append(summary);
  if (!appendNotes(details, release.body)) {
    const note = document.createElement('p');
    note.textContent = 'Описание выпуска отсутствует.';
    details.append(note);
  }
  const links = document.createElement('div');
  links.className = 'help-links';
  for (const platform of downloadPlatforms) {
    const asset = releaseAsset(release, platform);
    if (!asset) continue;
    const link = document.createElement('a');
    link.href = asset.browser_download_url;
    link.textContent = platform.archiveLabel;
    links.append(link);
  }
  if (links.childElementCount) details.append(links);
  container.append(details);
}

function bindArchive(main, latest) {
  const status = main.querySelector('[data-archive-status]');
  const container = main.querySelector('.release-archive');
  const more = main.querySelector('[data-load-archive]');
  const shown = new Set();
  const limit = 10;
  let page = 1;
  async function load() {
    more.disabled = true;
    try {
      const current = await latest;
      const response = await fetch(releaseApi + '?per_page=' + limit + '&page=' + page, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error('Archive unavailable');
      const releases = await response.json();
      for (const release of releases) {
        if (release.draft || release.prerelease || release.tag_name === current?.tag_name || shown.has(release.tag_name)) continue;
        appendRelease(container, release);
        shown.add(release.tag_name);
      }
      page += 1;
      status.textContent = shown.size || releases.length === limit ? '' : 'Предыдущих выпусков пока нет.';
      more.hidden = releases.length < limit;
      more.textContent = 'Показать ещё';
    } catch {
      status.textContent = 'Не удалось загрузить список выпусков.';
      more.hidden = false;
      more.textContent = 'Повторить';
    } finally {
      more.disabled = false;
    }
  }
  more.onclick = load;
  void load();
}

export function showLatestNotes(main) {
  const title = main.querySelector('#release-title');
  const status = main.querySelector('[data-release-status]');
  const notes = main.querySelector('.release-notes');
  const latest = loadLatestRelease().then(release => {
    title.textContent = 'Версия ' + version(release);
    notes.hidden = !appendNotes(notes, release.body);
    status.textContent = notes.hidden ? 'Для этого выпуска описание пока отсутствует.' : '';
    return release;
  }).catch(() => {
    status.textContent = 'Не удалось загрузить сведения о последнем выпуске.';
    return null;
  });
  bindArchive(main, latest);
}

export function bindStatus(main, preview) {
  const release = main.querySelector('[data-release-health]');
  const account = main.querySelector('[data-account-health]');
  loadLatestRelease().then(
    () => { release.textContent = 'Доступны'; },
    () => { release.textContent = 'Не удалось получить данные'; },
  );
  if (preview) {
    account.textContent = 'Публичный сервис готовится';
    return;
  }
  fetch('/api/status', { signal: AbortSignal.timeout(5000) }).then(response => {
    account.textContent = response.ok ? 'Сервер отвечает' : 'Сервер недоступен';
  }).catch(() => { account.textContent = 'Сервер недоступен'; });
}

export function download() {
  return `<header class="download-hero"><span class="brand-mark" aria-hidden="true"></span><h1>Скачать X.Vex</h1><p>Для Windows и Android</p></header>
  <div class="platforms narrow"><h2>Все платформы</h2>
    <section class="platform"><div><h2>Windows</h2><small id="windows-version">Windows x64 · установщик EXE</small><a class="install-link" href="/help#install">Как установить на Windows</a></div><a id="windows-download" class="button" href="${latestReleaseUrl}">Файлы для Windows</a></section>
    <section class="platform"><div><h2>Android</h2><small id="android-version">Android ARM64 · файл APK</small><small>В Google Play и RuStore пока недоступно</small><a class="install-link" href="/help#install-android">Как установить на Android</a></div><a id="android-download" class="button" href="${latestReleaseUrl}">Файлы для Android</a></section>
    <section class="platform platform-unavailable"><h2>iPhone и iPad</h2><small>Пока недоступно</small></section>
    <section class="platform platform-unavailable"><h2>macOS</h2><small>Пока недоступно</small></section>
    <section class="platform platform-unavailable"><h2>Linux</h2><small>Пока недоступно</small></section>
    <p class="download-status muted" role="status"></p>
    <div class="help-links"><a href="/whats-new">Что нового</a></div>
  </div>`;
}

export function bindDownloads(main) {
  const platforms = downloadPlatforms.map(platform => ({
    ...platform,
    link: main.querySelector('#' + platform.id + '-download'),
    version: main.querySelector('#' + platform.id + '-version'),
  }));
  const status = main.querySelector('.download-status');
  loadLatestRelease().then(release => {
    let missingAsset = false;
    for (const platform of platforms) {
      const asset = releaseAsset(release, platform);
      if (!asset) {
        missingAsset = true;
        continue;
      }
      platform.link.href = asset.browser_download_url;
      platform.link.textContent = platform.label;
      platform.version.textContent = platform.type + ' · версия ' + version(release);
    }
    if (missingAsset) status.textContent = 'Некоторые файлы могут появиться чуть позже. Доступные файлы можно посмотреть в последнем выпуске.';
  }).catch(() => {
    status.textContent = 'Прямые ссылки временно недоступны. Кнопки откроют файлы последнего выпуска на GitHub.';
  });
}
