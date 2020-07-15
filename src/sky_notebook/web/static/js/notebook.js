(function () {
  var THEME_KEY = 'sky_notebook_theme';
  var RED_KEY = 'sky_notebook_red_mode';
  var LANG_KEY = 'sky_notebook_lang';
  var VALID = ['system', 'dark', 'light'];
  var VALID_LANGS = ['es', 'en'];

  var I18N = {
    es: {
      brand_sub: 'Vault local · sin conexión',
      nav_label: 'Secciones',
      nav_journal: 'Diario de sesiones',
      nav_targets: 'Objetivos',
      nav_search: 'Buscar',
      lang_label: 'Idioma',
      theme_label: 'Tema',
      theme_system: 'Sistema',
      theme_dark: 'Oscuro',
      theme_light: 'Claro',
      night_label: 'Observación nocturna',
      red_on: 'Luz roja: activa (Shift+R)',
      red_off: 'Luz roja de campo (Shift+R)',
      footer_cc0: '<strong>Dominio público — CC0 1.0 Universal:</strong> obra propia de <code>sky-notebook</code> dedicada al dominio público bajo <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0 1.0 Universal</a> (ver <code>LICENSE</code> en la raíz del repositorio).',
      footer_deps: 'Las dependencias externas de Python declaradas en <code>pyproject.toml</code> conservan sus licencias originales.',
      journal_h1: 'Diario de observación',
      journal_lead: 'Sesiones leídas directamente desde archivos Markdown + YAML en <code>sessions/</code>.',
      journal_empty: 'No se encontraron sesiones en el vault. Iniciá una con <code>sky-notebook start-session</code>.',
      th_session: 'Sesión',
      th_night: 'Noche',
      th_targets: 'Objetivos',
      th_start_utc: 'Inicio (UTC)',
      th_status: 'Estado',
      in_progress: 'en curso',
      targets_h1: 'Catálogo de objetivos',
      targets_lead: 'Objetivos cargados desde <code>targets/</code>.',
      targets_empty: 'No se encontraron objetivos. Creá uno con <code>sky-notebook new-target</code>.',
      th_name: 'Nombre',
      th_aliases: 'Aliases',
      th_coords: 'Coordenadas',
      th_epoch: 'Época',
      back_targets: '&larr; Volver a objetivos',
      dt_ra: 'Ascensión recta (RA)',
      dt_dec: 'Declinación (Dec)',
      dt_epoch_frame: 'Época / Marco',
      target_notes_h2: 'Notas del objetivo',
      back_journal: '&larr; Volver al diario',
      session_prefix: 'Sesión',
      dt_obs_night: 'Noche observacional',
      dt_start: 'Inicio',
      dt_end: 'Fin',
      dt_project: 'Proyecto',
      none_label: 'Ninguno',
      session_narrative_h2: 'Narrativa y notas',
      session_events_h2: 'Cronología de eventos',
      th_type: 'Tipo',
      th_origin: 'Origen',
      th_detail: 'Detalle',
      session_meas_h2: 'Mediciones',
      th_quantity: 'Magnitud',
      th_value: 'Valor',
      th_method: 'Método',
      no_measurements: 'Sin mediciones registradas.',
      session_files_h2: 'Archivos referenciados',
      th_path: 'Ruta',
      no_files: 'Sin archivos referenciados.',
      search_h1: 'Búsqueda en el cuaderno',
      search_lead: 'Índice local reconstruible mediante SQLite FTS5 sobre notas, sesiones y objetivos.',
      search_placeholder: 'Buscar en notas, objetivos, eventos...',
      search_btn: 'Buscar',
      search_results_for: 'resultado(s) para',
      search_no_matches: 'No se encontraron coincidencias.',
      empty_md: 'Sin notas registradas.'
    },
    en: {
      brand_sub: 'Local vault · offline',
      nav_label: 'Sections',
      nav_journal: 'Session log',
      nav_targets: 'Targets',
      nav_search: 'Search',
      lang_label: 'Language',
      theme_label: 'Theme',
      theme_system: 'System',
      theme_dark: 'Dark',
      theme_light: 'Light',
      night_label: 'Night observing',
      red_on: 'Red light: active (Shift+R)',
      red_off: 'Field red light (Shift+R)',
      footer_cc0: '<strong>Public domain — CC0 1.0 Universal:</strong> original work of <code>sky-notebook</code> dedicated to the public domain under <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0 1.0 Universal</a> (see <code>LICENSE</code> at the repository root).',
      footer_deps: 'External Python dependencies listed in <code>pyproject.toml</code> retain their original licenses.',
      journal_h1: 'Observing log',
      journal_lead: 'Sessions read directly from Markdown + YAML files in <code>sessions/</code>.',
      journal_empty: 'No sessions found in the vault. Start one with <code>sky-notebook start-session</code>.',
      th_session: 'Session',
      th_night: 'Night',
      th_targets: 'Targets',
      th_start_utc: 'Start (UTC)',
      th_status: 'Status',
      in_progress: 'in progress',
      targets_h1: 'Target catalog',
      targets_lead: 'Targets loaded from <code>targets/</code>.',
      targets_empty: 'No targets found. Create one with <code>sky-notebook new-target</code>.',
      th_name: 'Name',
      th_aliases: 'Aliases',
      th_coords: 'Coordinates',
      th_epoch: 'Epoch',
      back_targets: '&larr; Back to targets',
      dt_ra: 'Right ascension (RA)',
      dt_dec: 'Declination (Dec)',
      dt_epoch_frame: 'Epoch / Frame',
      target_notes_h2: 'Target notes',
      back_journal: '&larr; Back to log',
      session_prefix: 'Session',
      dt_obs_night: 'Observing night',
      dt_start: 'Start',
      dt_end: 'End',
      dt_project: 'Project',
      none_label: 'None',
      session_narrative_h2: 'Narrative and notes',
      session_events_h2: 'Event timeline',
      th_type: 'Type',
      th_origin: 'Provenance',
      th_detail: 'Detail',
      session_meas_h2: 'Measurements',
      th_quantity: 'Quantity',
      th_value: 'Value',
      th_method: 'Method',
      no_measurements: 'No measurements recorded.',
      session_files_h2: 'Referenced files',
      th_path: 'Path',
      no_files: 'No referenced files.',
      search_h1: 'Search notebook',
      search_lead: 'Local rebuildable SQLite FTS5 index across notes, sessions, and targets.',
      search_placeholder: 'Search notes, targets, events...',
      search_btn: 'Search',
      search_results_for: 'result(s) for',
      search_no_matches: 'No matches found.',
      empty_md: 'No notes recorded.'
    }
  };

  function normalizeLang(lang) {
    return VALID_LANGS.indexOf(lang) !== -1 ? lang : 'es';
  }

  function getLang() {
    try {
      return normalizeLang(document.documentElement.lang || localStorage.getItem(LANG_KEY) || 'es');
    } catch (_) {
      return 'es';
    }
  }

  function t(key) {
    var lang = getLang();
    return (I18N[lang] && I18N[lang][key]) || (I18N.es && I18N.es[key]) || key;
  }

  function applyLang(lang) {
    var clean = normalizeLang(lang);
    document.documentElement.lang = clean;
    try {
      localStorage.setItem(LANG_KEY, clean);
    } catch (_) {}
    document.querySelectorAll('.lang-btn[data-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.dataset.lang === clean ? 'true' : 'false');
    });
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var val = t(el.dataset.i18n);
      if (val) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var val = t(el.dataset.i18nHtml);
      if (val) el.innerHTML = val;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var val = t(el.dataset.i18nPlaceholder);
      if (val) el.setAttribute('placeholder', val);
    });
    syncControls();
    document.dispatchEvent(new CustomEvent('skylangchange', { detail: { lang: clean } }));
  }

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
      redBtn.textContent = active ? t('red_on') : t('red_off');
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
    if (!md) return '<p>' + escapeHtml(t('empty_md')) + '</p>';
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

  window.SkyLang = {
    getLang: getLang,
    setLang: applyLang,
    t: t
  };
  window.SkyTheme = {
    setTheme: setTheme,
    getTheme: getTheme,
    setRedMode: setRedMode,
    toggleRedMode: toggleRedMode
  };
  window.SkyMarkdown = { render: renderMarkdown };

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(getLang());
    document.querySelectorAll('.lang-btn[data-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLang(btn.dataset.lang);
      });
    });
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
