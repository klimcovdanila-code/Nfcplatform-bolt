(function () {
  'use strict';
  var lines = [];
  var status = document.getElementById('status');
  var report = document.getElementById('report');
  var copyButton = document.getElementById('copy');
  var timer = null;
  var finished = false;
  var moduleLoaded = false;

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
  function errorText(value) {
    return value && value.stack ? value.stack : String(value);
  }
  function rootState() {
    var root = document.getElementById('root');
    var value = root ? (root.innerText || root.textContent || '').trim() : '';
    return 'root children=' + (root ? root.childElementCount : 'нет root') +
      '; text=' + (value.slice(0, 400) || '[пусто]');
  }
  function logResources() {
    try {
      var entries = performance.getEntriesByType('resource');
      var selected = [];
      for (var i = 0; i < entries.length; i++) {
        var item = entries[i];
        if (/\.js(?:[?#]|$)|\.css(?:[?#]|$)/i.test(item.name) || item.name.indexOf('/assets/') !== -1) {
          selected.push(item);
        }
      }
      add('Ресурсы браузера: ' + selected.length);
      for (var j = Math.max(0, selected.length - 12); j < selected.length; j++) {
        var e = selected[j];
        add('resource ' + e.initiatorType + ' ' + e.name +
          ' | ' + Math.round(e.duration) + ' ms' +
          ' | transfer=' + (e.transferSize || 0) +
          ' | encoded=' + (e.encodedBodySize || 0));
      }
    } catch (error) {
      add('Resource Timing: ' + errorText(error));
    }
  }
  function fetchAsset(url, label) {
    var started = performance.now();
    return fetch(url, { cache: 'no-store' }).then(function (response) {
      return response.arrayBuffer().then(function (body) {
        add(label + ': HTTP ' + response.status + ', bytes=' + body.byteLength +
          ', ' + Math.round(performance.now() - started) + ' ms');
        return response.ok;
      });
    }).catch(function (error) {
      add(label + ': ОШИБКА запроса: ' + errorText(error));
      return false;
    });
  }

  window.addEventListener('error', function (event) {
    add('window.error: ' + (event.message || 'ошибка') +
      (event.filename ? ' | ' + event.filename : '') +
      (event.lineno ? ':' + event.lineno : ''));
  });
  window.addEventListener('unhandledrejection', function (event) {
    add('unhandledrejection: ' + errorText(event.reason));
  });
  window.addEventListener('securitypolicyviolation', function (event) {
    add('CSP violation: ' + event.violatedDirective + ' | ' + event.blockedURI);
  });

  var originalConsoleError = console.error;
  console.error = function () {
    var parts = [];
    for (var i = 0; i < arguments.length; i++) parts.push(errorText(arguments[i]));
    add('console.error: ' + parts.join(' | ').slice(0, 1200));
    originalConsoleError.apply(console, arguments);
  };

  copyButton.addEventListener('click', function () {
    var text = [
      'NEXO iPhone runtime diagnostic 3',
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
    add('Диагностика: загрузка приложения обычным script type=module, не через import().');

    var response = await fetch('/?nexo_runtime_probe=' + Date.now(), { cache: 'no-store' });
    add('Главная страница: HTTP ' + response.status);
    if (!response.ok) throw new Error('Главная вернула HTTP ' + response.status);
    var html = await response.text();

    var scriptMatch = html.match(/<script[^>]+src=["']([^"']+\.js[^"']*)["'][^>]*type=["']module["'][^>]*>/i) ||
      html.match(/<script[^>]+type=["']module["'][^>]+src=["']([^"']+\.js[^"']*)["'][^>]*>/i);
    if (!scriptMatch) throw new Error('Не удалось найти module JS в HTML главной.');
    var moduleUrl = new URL(scriptMatch[1], location.origin).href;
    var cssMatch = html.match(/<link[^>]+href=["']([^"']+\.css[^"']*)["'][^>]*rel=["']stylesheet["'][^>]*>/i) ||
      html.match(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+\.css[^"']*)["'][^>]*>/i);
    var cssUrl = cssMatch ? new URL(cssMatch[1], location.origin).href : null;

    add('Файл приложения: ' + moduleUrl);
    add('CSS приложения: ' + (cssUrl || 'не найден'));
    await fetchAsset(moduleUrl, 'Проверка JS');
    if (cssUrl) await fetchAsset(cssUrl, 'Проверка CSS');

    history.replaceState({}, '', '/');

    if (cssUrl) {
      add('Подключаю CSS приложения перед модулем (как на главной)…');
      await new Promise(function (resolve) {
        var link = document.createElement('link');
        var settled = false;
        var guard = setTimeout(function () {
          if (!settled) {
            settled = true;
            add('CSS load event: таймаут ожидания 8 секунд');
            resolve();
          }
        }, 8000);
        link.rel = 'stylesheet';
        link.href = cssUrl;
        link.crossOrigin = 'anonymous';
        link.onload = function () {
          if (settled) return;
          settled = true;
          clearTimeout(guard);
          add('CSS load event: успешно');
          resolve();
        };
        link.onerror = function () {
          if (settled) return;
          settled = true;
          clearTimeout(guard);
          add('CSS load event: ОШИБКА');
          resolve();
        };
        document.head.appendChild(link);
      });
    }

    add('Запускаю module script…');
    timer = setTimeout(function () {
      add('Таймаут ожидания module script (20 секунд). ' + rootState());
      logResources();
      finish('Safari не завершил запуск приложения', 'В отчёте указаны ответы JS/CSS, событие загрузки модуля и сетевые ресурсы.', false);
    }, 20000);

    var script = document.createElement('script');
    script.type = 'module';
    script.crossOrigin = 'anonymous';
    script.src = moduleUrl;
    script.onload = function () {
      moduleLoaded = true;
      add('Module script: событие load получено.');
      setTimeout(function () {
        add('Состояние после запуска: ' + rootState());
        logResources();
        if (document.getElementById('root') && document.getElementById('root').childElementCount > 0) {
          finish('React успешно отрисовал страницу', 'Сам production-модуль загрузился и отрисовался в этом браузере.', true);
        } else {
          finish('Модуль загружен, но React не отрисовал страницу', 'Скопируйте отчёт: модуль выполнился, но root остался пустым.', false);
        }
      }, 1200);
    };
    script.onerror = function () {
      add('Module script: событие error получено.');
      logResources();
      finish('Ошибка загрузки или выполнения модуля', 'Подробности загрузки JS находятся в отчёте.', false);
    };
    document.head.appendChild(script);
  }

  run().catch(function (error) {
    add('Ошибка проверки: ' + errorText(error));
    logResources();
    finish('Не удалось выполнить проверку', String(error), false);
  });
})();
