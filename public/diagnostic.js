(function () {
  'use strict';
  const errors = [];
  const report = [];
  const row = (id, message, ok) => {
    const node = document.querySelector('#' + id + ' div');
    if (!node) return;
    node.textContent = message;
    node.className = ok === true ? 'ok' : ok === false ? 'bad' : '';
    report.push(message);
  };
  const errorText = () => {
    const node = document.querySelector('#errors pre');
    if (node) node.textContent = errors.length ? errors.join('\n') : 'Ошибок JavaScript/CSP не зарегистрировано.';
  };
  const collectMatches = (source, expression) => {
    const matches = [];
    let match;
    while ((match = expression.exec(source)) !== null) matches.push(match);
    return matches;
  };
  const timeoutFetch = async (url, timeoutMs) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { cache: 'no-store', signal: controller.signal, credentials: 'same-origin' });
    } finally {
      clearTimeout(timer);
    }
  };

  window.addEventListener('error', (event) => {
    errors.push('JS: ' + (event.message || 'ошибка') + (event.filename ? ' — ' + event.filename : ''));
    errorText();
  });
  window.addEventListener('unhandledrejection', (event) => {
    errors.push('Promise: ' + String(event.reason));
    errorText();
  });
  window.addEventListener('securitypolicyviolation', (event) => {
    errors.push('CSP: ' + event.violatedDirective + ' — ' + event.blockedURI);
    errorText();
  });

  async function run() {
    report.length = 0;
    row('js', 'Внешний JavaScript запущен. CSP разрешает скрипт с этого же домена.', true);
    const background = getComputedStyle(document.body).backgroundColor;
    row('css', background === 'rgb(14, 16, 15)' ? 'CSS применён корректно.' : 'Неожиданный стиль страницы: ' + background, background === 'rgb(14, 16, 15)');

    const ua = [
      'User-Agent: ' + navigator.userAgent,
      'Язык: ' + navigator.language,
      'Онлайн: ' + navigator.onLine,
      'Экран: ' + screen.width + '×' + screen.height,
      'Viewport: ' + window.innerWidth + '×' + window.innerHeight,
      'URL: ' + location.href,
      'Время: ' + new Date().toISOString()
    ];
    document.querySelector('#ua pre').textContent = ua.join('\n');

    let html = '';
    try {
      const response = await timeoutFetch('/?nexo_diag=' + Date.now(), 12000);
      html = await response.text();
      row('home', 'Главная: HTTP ' + response.status + '; Content-Type: ' + (response.headers.get('content-type') || 'не указан'), response.ok && /<html|<!doctype/i.test(html));
      if (!response.ok) throw new Error('Главная вернула HTTP ' + response.status);
    } catch (error) {
      row('home', 'Не удалось получить главную страницу: ' + String(error), false);
      row('asset', 'Файлы приложения не проверены, так как HTML главной страницы недоступен.', false);
      errorText();
      return;
    }

    const scriptTags = collectMatches(html, /<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi);
    const styleTags = collectMatches(html, /<link\b[^>]*\brel=["']stylesheet["'][^>]*\bhref=["']([^"']+)["'][^>]*>/gi);
    const assets = scriptTags.map(match => match[1]).filter(src => /\.m?js(?:\?|$)/i.test(src));
    const styles = styleTags.map(match => match[1]).filter(Boolean);
    const checks = [];
    for (const assetPath of assets.slice(0, 4)) {
      try {
        const url = new URL(assetPath, location.origin);
        if (url.origin !== location.origin) {
          checks.push('Внешний JS пропущен: ' + url.origin);
          continue;
        }
        const response = await timeoutFetch(url.pathname + url.search, 12000);
        checks.push((response.ok ? 'OK ' : 'ОШИБКА ') + url.pathname + ' — HTTP ' + response.status + ', ' + (response.headers.get('content-type') || 'тип неизвестен'));
      } catch (error) {
        checks.push('ОШИБКА ' + assetPath + ' — ' + String(error));
      }
    }
    for (const stylePath of styles.slice(0, 3)) {
      try {
        const url = new URL(stylePath, location.origin);
        if (url.origin !== location.origin) continue;
        const response = await timeoutFetch(url.pathname + url.search, 12000);
        checks.push((response.ok ? 'OK ' : 'ОШИБКА ') + url.pathname + ' — HTTP ' + response.status);
      } catch (error) {
        checks.push('ОШИБКА CSS ' + stylePath + ' — ' + String(error));
      }
    }
    if (!assets.length) checks.push('Не удалось найти JS-файлы приложения в HTML главной.');
    if (!styles.length) checks.push('В HTML главной не найден отдельный CSS-файл.');
    const allOk = assets.length > 0 && checks.every(value => value.startsWith('OK ') || value.startsWith('Внешний JS пропущен'));
    const output = checks.join('\n');
    const assetNode = document.querySelector('#asset div');
    assetNode.textContent = output;
    assetNode.className = allOk ? 'ok' : 'bad';
    report.push('Файлы приложения:\n' + output);
    errorText();
  }

  document.querySelector('#retry').addEventListener('click', () => {
    errors.length = 0;
    errorText();
    run().catch(error => {
      errors.push('Диагностика: ' + String(error));
      errorText();
    });
  });
  document.querySelector('#copy').addEventListener('click', async () => {
    const text = [
      'NEXO diagnostic B',
      'URL: ' + location.href,
      'User-Agent: ' + navigator.userAgent,
      'Online: ' + navigator.onLine,
      'Errors: ' + (errors.length ? errors.join(' | ') : 'none'),
      'Report: ' + report.join(' | ')
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      document.querySelector('#copy').textContent = 'Отчёт скопирован';
    } catch (error) {
      const field = document.createElement('textarea');
      field.value = text;
      field.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;width:calc(100% - 16px);height:160px;z-index:10';
      document.body.appendChild(field);
      field.focus();
      field.select();
      document.querySelector('#copy').textContent = 'Выделите текст и скопируйте';
    }
  });
  run().catch(error => {
    errors.push('Диагностика: ' + String(error));
    errorText();
  });
})();