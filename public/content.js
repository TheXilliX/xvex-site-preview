const latestReleaseUrl = 'https://github.com/TheXilliX/xvex-updates/releases/latest';
let releaseRequest;

function loadLatestRelease() {
  releaseRequest ??= fetch('https://api.github.com/repos/TheXilliX/xvex-updates/releases/latest', {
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

export function sync() {
  return `<header class="page-intro"><h1>Синхронизация</h1><p>Продолжай работу на телефоне с того места, где остановился на ПК. X.Vex хранит копию на каждом устройстве и синхронизирует данные через приватный репозиторий GitHub.</p>
    <div class="sync-actions"><a class="button" href="#setup">Как подключить</a><a class="button secondary" href="/privacy">Данные и приватность</a></div>
  </header>
  <section class="narrow guide" id="setup">
    <h2>Подключение на ПК</h2>
    <ol>
      <li>Создай отдельный приватный репозиторий в своём аккаунте GitHub.</li>
      <li>В настройках GitHub создай <a href="https://github.com/settings/personal-access-tokens/new">fine-grained токен</a>. В <strong>Only select repositories</strong> укажи свой репозиторий, а для <strong>Contents</strong> задай <strong>Read and write</strong>.</li>
      <li>Открой существующее хранилище X.Vex. В «Настройки → Синхронизация» укажи репозиторий, токен и ключ синхронизации, затем подключи хранилище и запусти синхронизацию.</li>
    </ol>
    <h2>Подключение на Android</h2>
    <ol>
      <li>Установи X.Vex и открой «Настройки → Синхронизация».</li>
      <li>Укажи тот же репозиторий и тот же ключ синхронизации. Можно использовать отдельный токен с такими же правами.</li>
      <li>Подключи хранилище и дождись завершения синхронизации. Проверь, что на телефоне появилась заметка с ПК.</li>
    </ol>
  </section>
  <section class="narrow faq guide" aria-labelledby="sync-questions"><h2 id="sync-questions">Частые вопросы</h2>
    <details><summary>Что делать, если хранилище не расшифровывается?</summary><p>Проверь, что выбрал правильный репозиторий и ввёл исходный ключ синхронизации без лишних пробелов. Токен GitHub даёт доступ к репозиторию, а ключ нужен для расшифровки.</p></details>
    <details><summary>Что происходит без интернета?</summary><p>Можно читать и редактировать локальные материалы. Для обмена изменениями через GitHub нужна сеть.</p></details>
    <details><summary>Нужен ли аккаунт X.Vex?</summary><p>Для локальной работы достаточно установить приложение. Для синхронизации нужен аккаунт GitHub с доступом к приватному репозиторию.</p></details>
  </section>`;
}

export function privacy() {
  return `<header class="page-intro"><h1>Данные и приватность</h1><p>Где хранятся материалы X.Vex и что передаётся при синхронизации.</p></header>
  <section class="narrow guide">
    <h2>На устройстве</h2><p>Заметки, доски и канбан хранятся локально. Их можно открыть и редактировать без интернета.</p>
    <h2>В GitHub</h2><p>Если включить синхронизацию, X.Vex передаёт зашифрованные данные в выбранный репозиторий GitHub. Используй приватный репозиторий. Доступ к нему управляется через GitHub.</p>
    <h2>Токен и ключ</h2><p>Токен GitHub разрешает приложению читать и записывать данные в репозитории. Ключ синхронизации нужен для расшифровки на твоих устройствах. Сохрани его отдельно: он понадобится для подключения нового устройства.</p>
    <div class="help-links"><a href="/sync">Настроить синхронизацию</a><a href="/help#backup">Резервная копия</a></div>
  </section>`;
}

export function whatsNew() {
  return `<header class="page-intro"><h1>Что нового</h1><p>Изменения в последнем выпуске X.Vex.</p></header>
  <section class="narrow guide" aria-labelledby="release-title">
    <h2 id="release-title">Последний выпуск</h2>
    <p data-release-status role="status">Загружаем сведения о выпуске…</p>
    <div class="release-notes" hidden></div>
    <a class="button" href="/download">Скачать X.Vex</a>
  </section>`;
}

export function showLatestNotes(main) {
  const title = main.querySelector('#release-title');
  const status = main.querySelector('[data-release-status]');
  const notes = main.querySelector('.release-notes');
  loadLatestRelease().then(release => {
    title.textContent = 'Версия ' + release.tag_name.replace(/^v/, '');
    const lines = (release.body || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    let list;
    for (const line of lines) {
      const item = line.match(/^[-*]\s+(.+)/);
      if (item) {
        if (!list) {
          list = document.createElement('ul');
          notes.append(list);
        }
        const bullet = document.createElement('li');
        bullet.textContent = item[1];
        list.append(bullet);
      } else {
        list = undefined;
        const paragraph = document.createElement('p');
        paragraph.textContent = line.replace(/^#{1,6}\s+/, '');
        notes.append(paragraph);
      }
    }
    status.textContent = lines.length ? '' : 'Для этого выпуска описание пока отсутствует.';
    notes.hidden = !lines.length;
  }).catch(() => {
    status.textContent = 'Не удалось загрузить список изменений. Попробуй обновить страницу.';
  });
}

export function download() {
  return `<header class="download-hero"><span class="brand-mark" aria-hidden="true"></span><h1>Скачать X.Vex</h1><p>Для Windows и Android</p></header>
  <div class="platforms narrow">
    <section class="platform"><div><h2>Windows</h2><small id="windows-version">Windows x64 · установщик EXE</small><a class="install-link" href="/help#install">Как установить на Windows</a></div><a id="windows-download" class="button" href="${latestReleaseUrl}">Файлы для Windows</a></section>
    <section class="platform"><div><h2>Android</h2><small id="android-version">Android ARM64 · файл APK</small><a class="install-link" href="/help#install-android">Как установить на Android</a></div><a id="android-download" class="button" href="${latestReleaseUrl}">Файлы для Android</a></section>
    <p class="download-status muted" role="status"></p>
    <div class="help-links"><a href="/whats-new">Что нового</a></div>
  </div>`;
}

export function bindDownloads(main) {
  const platforms = [
    { id: 'windows', pattern: /_x64-setup\.exe$/i, label: 'Скачать для Windows', type: 'Windows x64' },
    { id: 'android', pattern: /Android-arm64\.apk$/i, label: 'Скачать APK', type: 'Android ARM64' },
  ].map(platform => ({
    ...platform,
    link: main.querySelector('#' + platform.id + '-download'),
    version: main.querySelector('#' + platform.id + '-version'),
  }));
  const status = main.querySelector('.download-status');
  loadLatestRelease().then(release => {
    let missingAsset = false;
    for (const platform of platforms) {
      const asset = release.assets.find(item => platform.pattern.test(item.name));
      if (!asset) {
        missingAsset = true;
        continue;
      }
      platform.link.href = asset.browser_download_url;
      platform.link.textContent = platform.label;
      platform.version.textContent = platform.type + ' · версия ' + release.tag_name.replace(/^v/, '');
    }
    if (missingAsset) status.textContent = 'Некоторые файлы могут появиться чуть позже. Доступные файлы можно посмотреть в последнем выпуске.';
  }).catch(() => {
    status.textContent = 'Прямые ссылки временно недоступны. Кнопки откроют файлы последнего выпуска на GitHub.';
  });
}
