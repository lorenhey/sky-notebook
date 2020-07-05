(function () {
  var THEME_KEY = 'sky_notebook_theme';
  var RED_KEY = 'sky_notebook_red_mode';
  var VALID = ['system', 'dark', 'light'];

  function normalizeTheme(mode) {
    return VALID.indexOf(mode) !== -1 ? mode : 'system';
  }

  function getTheme() {
    try {
      return normalizeTheme(document.documentElement.dataset.themeMode || localStorage.getItem(THEME_KEY) || 'system');
    } catch (_) {
      return 'system';
    }
  }

  function syncControls() {
    var mode = getTheme();
    document.querySelectorAll('.theme-btn[data-theme]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.dataset.theme === mode ? 'true' : 'false');
    });
    var redBtn = document.getElementById('red-mode-toggle');
    if (redBtn) {
      var active = document.documentElement.classList.contains('red-mode');
      redBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      redBtn.textContent = active ? 'Luz roja: activa (Shift+R)' : 'Luz roja de campo (Shift+R)';
    }
  }

  function setTheme(mode) {
    var clean = normalizeTheme(mode);
    document.documentElement.dataset.themeMode = clean;
    try {
      localStorage.setItem(THEME_KEY, clean);
    } catch (_) {}
    syncControls();
  }

  function setRedMode(enabled) {
    document.documentElement.classList.toggle('red-mode', Boolean(enabled));
    try {
      localStorage.setItem(RED_KEY, enabled ? 'true' : 'false');
    } catch (_) {}
    syncControls();
  }

  function toggleRedMode() {
    setRedMode(!document.documentElement.classList.contains('red-mode'));
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function inlineMd(escaped) {
    return escaped
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }

  function renderMarkdown(md) {
    if (!md) return '<p>Sin notas registradas.</p>';
    var lines = md.replace(/\r\n/g, '\n').split('\n');
    var out = [];
    var inList = false;

    function closeList() {
      if (inList) {
        out.push('</ul>');
        inList = false;
      }
    }

    lines.forEach(function (rawLine) {
      var line = rawLine.trimEnd();
      if (!line.trim()) {
        closeList();
        return;
      }
      if (/^###\s+/.test(line)) {
        closeList();
        out.push('<h3>' + inlineMd(escapeHtml(line.replace(/^###\s+/, ''))) + '</h3>');
      } else if (/^##\s+/.test(line)) {
        closeList();
        out.push('<h2>' + inlineMd(escapeHtml(line.replace(/^##\s+/, ''))) + '</h2>');
      } else if (/^#\s+/.test(line)) {
        closeList();
        out.push('<h1>' + inlineMd(escapeHtml(line.replace(/^#\s+/, ''))) + '</h1>');
      } else if (/^>\s*/.test(line)) {
        closeList();
        out.push('<blockquote>' + inlineMd(escapeHtml(line.replace(/^>\s*/, ''))) + '</blockquote>');
      } else if (/^[-*]\s+/.test(line)) {
        if (!inList) {
          out.push('<ul>');
          inList = true;
        }
        out.push('<li>' + inlineMd(escapeHtml(line.replace(/^[-*]\s+/, ''))) + '</li>');
      } else {
        closeList();
        out.push('<p>' + inlineMd(escapeHtml(line)) + '</p>');
      }
    });
    closeList();
    return out.join('\n');
  }

  window.SkyTheme = {
    setTheme: setTheme,
    getTheme: getTheme,
    setRedMode: setRedMode,
    toggleRedMode: toggleRedMode
  };
  window.SkyMarkdown = { render: renderMarkdown };

  document.addEventListener('DOMContentLoaded', function () {
    syncControls();
    document.querySelectorAll('.theme-btn[data-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setTheme(btn.dataset.theme);
      });
    });
    var redBtn = document.getElementById('red-mode-toggle');
    if (redBtn) {
      redBtn.addEventListener('click', toggleRedMode);
    }
    document.addEventListener('keydown', function (e) {
      var tag = e.target && e.target.tagName;
      if (e.shiftKey && e.key.toLowerCase() === 'r' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        toggleRedMode();
      }
    });
  });
})();
