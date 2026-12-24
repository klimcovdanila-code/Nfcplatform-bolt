(function () {
  'use strict';
  var lines = [];
  var status = document.getElementById('status');
  var report = document.getElementById('report');
  var copyButton = document.getElementById('copy');
  var timer = null;
  var finished = false;

  function add(line) {
    lines.push(line);
    report.textContent = lines.join('\n');
  }
  function finish(title, detail, ok) {
    if (finished) return;
    finished = true;
    if (timer) clearTimeout(timer);
    status.className = 'panel ' + (ok ? 'good' : 'bad');
    status.innerHTML = '';
    var strong = document.createElement('strong');
    strong.textContent = title;
    var p = document.createElement('p');
    p.textContent = detail;
    status.appendChild(strong);
    status.appendChild(p);
  }

  window.addEventListener('error', function (event) {
    add('window.error: ' + (event.message || 'ошибка') + (event.filename ? ' | ' + event.filename : '') + (event.lineno ? ':' + event.lineno : ''));
  });
  window.addEventListener('unhandledrejection', function (event) {
    var reason = event.reason;
    add('unhandledrejection: ' + (reason && reason.stack ? reason.stack : String(reason)));
  });

  copyButton.addEventListener('click', function () {
    var text = [
      'NEXO iPhone runtime diagnostic 1',
      'URL: ' + location.href,
      'User-Agent: ' + navigator.userAgent,
      'Online: ' + navigator.onLine,
      'Report:',
      lines.join('\n')
    ].join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        copyButton.textContent = 'Отчёт скопирован';
      }).catch(function () {
        report.textContent = text;
        copyButton.textContent = 'Выделите текст отчёта и скопируйте';
      });
    } else {
      report.textContent = text;
      copyButton.textContent = 'Выделите текст отчёта и скопируйте';
    }
  });

  async function run() {
    add('Браузер: ' + navigator.userAgent);
    add('Онлайн: ' + navigator.onLine);
    var response = await fetch('/?nexo_runtime_probe=' + Date.now(), { cache: 'no-store' });
    add('Главная страница: HTTP ' + response.status);
    if (!response.ok) throw new Error('Главная вернула HTTP ' + response.status);
    var html = await response.text();
    var match = html.match(/<script[^>]+src=["']([^"']+\.js[^"']*)["'][^>]*type=["']module["'][^>]*>/i)
      || html.match(/<script[^>]+type=["']module["'][^>]+src=["']([^"']+\.js[^"']*)["'][^>]*>/i);
    if (!match) throw new Error('Не удалось найти module JS в HTML главной.');
    var moduleUrl = new URL(match[1], location.origin).href;
    add('Файл приложения: ' + moduleUrl);
    add('Запускаю модуль приложения…');

    // The app's public home route is "/". Set that path before importing the
    // exact production entry module so its router mounts the same public page.
    history.replaceState({}, '', '/');
    timer = setTimeout(function () {
      var root = document.getElementById('root');
      var text = root ? (root.innerText || root.textContent || '').trim() : '';
      add('Таймаут ожидания React: root children=' + (root ? root.childElementCount : 'нет root'));
      add('Текст root: ' + (text.slice(0, 500) || '[пусто]'));
      finish('Приложение не отрисовалось за 15 секунд', 'В отчёте выше указано, на каком этапе остановился запуск.', false);
    }, 15000);

    try {
      await import(moduleUrl);
      add('ES module импортирован без ошибки.');
      await new Promise(function (resolve) { setTimeout(resolve, 1200); });
      var root = document.getElementById('root');
      var renderedText = root ? (root.innerText || root.textContent || '').trim() : '';
      add('React root children: ' + (root ? root.childElementCount : 'нет root'));
      add('Текст React root: ' + (renderedText.slice(0, 700) || '[пусто]'));
      if (root && root.childElementCount > 0 && !/Открываем сайт…/.test(renderedText)) {
        finish('React успешно отрисовал страницу', 'Файл приложения выполняется в этом браузере. Если главная всё ещё зависает, пришлите этот отчёт.', true);
      } else {
        finish('Модуль загрузился, но страница не отрисовалась', 'Скопируйте отчёт — он поможет локализовать сбой.', false);
      }
    } catch (error) {
      add('Ошибка импорта модуля: ' + (error && error.stack ? error.stack : String(error)));
      finish('Safari не смог выполнить файл приложения', 'Причина ошибки приведена в отчёте. Ничего в настройках телефона менять не нужно.', false);
    }
  }

  run().catch(function (error) {
    add('Ошибка проверки: ' + (error && error.stack ? error.stack : String(error)));
    finish('Не удалось выполнить проверку', String(error), false);
  });
})();
