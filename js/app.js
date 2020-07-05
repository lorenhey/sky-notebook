/**
 * sky-notebook - Controlador de interfaz estática
 * Gestiona tema (Sistema / Oscuro / Claro) + Luz roja de campo, diario de sesiones,
 * planificador Alt-Az, catálogo de objetivos, cálculo óptico y editor Markdown/YAML.
 */

(function () {
  const THEME_STORAGE_KEY = 'sky_notebook_theme';
  const RED_STORAGE_KEY = 'sky_notebook_red_mode';
  const VALID_THEMES = ['system', 'dark', 'light'];

  function normalizeTheme(mode) {
    return VALID_THEMES.includes(mode) ? mode : 'system';
  }

  function applyTheme(mode) {
    const clean = normalizeTheme(mode);
    document.documentElement.dataset.themeMode = clean;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, clean);
    } catch (_) {}
    syncThemeControls();
  }

  function getTheme() {
    return normalizeTheme(document.documentElement.dataset.themeMode || localStorage.getItem(THEME_STORAGE_KEY) || 'system');
  }

  function applyRedMode(enabled) {
    document.documentElement.classList.toggle('red-mode', Boolean(enabled));
    try {
      localStorage.setItem(RED_STORAGE_KEY, enabled ? 'true' : 'false');
    } catch (_) {}
    syncThemeControls();
  }

  function toggleRedMode() {
    applyRedMode(!document.documentElement.classList.contains('red-mode'));
  }

  function syncThemeControls() {
    const mode = getTheme();
    document.querySelectorAll('.theme-btn[data-theme]').forEach(btn => {
      btn.setAttribute('aria-pressed', btn.dataset.theme === mode ? 'true' : 'false');
    });
    const redBtn = document.getElementById('red-mode-toggle');
    if (redBtn) {
      const isRed = document.documentElement.classList.contains('red-mode');
      redBtn.setAttribute('aria-pressed', isRed ? 'true' : 'false');
      redBtn.textContent = isRed ? 'Luz roja: activa (Shift+R)' : 'Luz roja de campo (Shift+R)';
    }
  }

  window.SkyTheme = {
    setTheme: applyTheme,
    getTheme,
    setRedMode: applyRedMode,
    toggleRedMode
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatOutcome(outcome) {
    const map = {
      successful: 'exitosa',
      partial: 'parcial',
      failed: 'fallida',
      in_progress: 'en curso'
    };
    return map[outcome] || outcome || 'UNKNOWN';
  }

  function formatUtcTime(iso) {
    if (!iso) return 'UNKNOWN';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return escapeHtml(iso);
    const hh = String(d.getUTCHours()).padStart(2, '0');
    const mm = String(d.getUTCMinutes()).padStart(2, '0');
    return `${hh}:${mm} UTC`;
  }

  function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return 'UNKNOWN';
    if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MiB`;
    if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
    return `${bytes} B`;
  }

  function renderInlineMarkdown(escapedLine) {
    return escapedLine
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }

  function simpleMarkdownToHtml(md) {
    if (!md) return '<p class="status-line">Sin narrativa registrada.</p>';
    const lines = md.replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let inList = false;

    function closeList() {
      if (inList) {
        out.push('</ul>');
        inList = false;
      }
    }

    lines.forEach(rawLine => {
      const line = rawLine.trimEnd();
      if (!line.trim()) {
        closeList();
        return;
      }
      if (/^###\s+/.test(line)) {
        closeList();
        out.push(`<h3>${renderInlineMarkdown(escapeHtml(line.replace(/^###\s+/, '')))}</h3>`);
      } else if (/^##\s+/.test(line)) {
        closeList();
        out.push(`<h2>${renderInlineMarkdown(escapeHtml(line.replace(/^##\s+/, '')))}</h2>`);
      } else if (/^#\s+/.test(line)) {
        closeList();
        out.push(`<h1>${renderInlineMarkdown(escapeHtml(line.replace(/^#\s+/, '')))}</h1>`);
      } else if (/^>\s*/.test(line)) {
        closeList();
        out.push(`<blockquote>${renderInlineMarkdown(escapeHtml(line.replace(/^>\s*/, '')))}</blockquote>`);
      } else if (/^[-*]\s+/.test(line)) {
        if (!inList) {
          out.push('<ul>');
          inList = true;
        }
        out.push(`<li>${renderInlineMarkdown(escapeHtml(line.replace(/^[-*]\s+/, '')))}</li>`);
      } else {
        closeList();
        out.push(`<p>${renderInlineMarkdown(escapeHtml(line))}</p>`);
      }
    });
    closeList();
    return out.join('\n');
  }

  function downloadFile(filename, text) {
    const el = document.createElement('a');
    el.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    el.setAttribute('download', filename);
    el.style.display = 'none';
    document.body.appendChild(el);
    el.click();
    document.body.removeChild(el);
  }

  function todayIsoDate() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    let vault = VaultStore.loadVault();
    let currentSessionId = vault.sessions[0] ? vault.sessions[0].id : null;
    let currentTargetId = 'ngc3372';
    let currentSiteId = 'casleo';
    let currentRigId = 'rig_triplet80';
    let plannerDateStr = todayIsoDate();

    // Controles de tema y modo luz roja
    syncThemeControls();
    document.querySelectorAll('.theme-btn[data-theme]').forEach(btn => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
    });

    const redModeBtn = document.getElementById('red-mode-toggle');
    if (redModeBtn) {
      redModeBtn.addEventListener('click', toggleRedMode);
    }

    document.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName;
      if (e.shiftKey && e.key.toLowerCase() === 'r' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        toggleRedMode();
      }
    });

    // Navegación lateral de secciones
    const tabButtons = document.querySelectorAll('.nav-tab-btn[data-tab]');
    const tabContents = document.querySelectorAll('.tab-content');

    function switchTab(tabId) {
      tabButtons.forEach(btn => {
        const active = btn.dataset.tab === tabId;
        btn.classList.toggle('active-tab', active);
        btn.setAttribute('aria-current', active ? 'page' : 'false');
      });

      tabContents.forEach(sec => {
        sec.hidden = sec.id !== `tab-${tabId}`;
      });

      if (tabId === 'journal') renderJournal();
      else if (tabId === 'planner') renderPlanner();
      else if (tabId === 'targets') renderTargets();
      else if (tabId === 'rigs') renderOpticalCalc();
      else if (tabId === 'editor') renderEditor();
    }

    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // --- 1. DIARIO DE OBSERVACIÓN ---
    function renderJournal() {
      const listContainer = document.getElementById('journal-sessions-list');
      const detailContainer = document.getElementById('session-detail-view');
      if (!listContainer || !detailContainer) return;

      const rowsHtml = vault.sessions.map(sess => {
        const isSelected = sess.id === currentSessionId;
        const targetsText = (sess.targets || []).map(t => t.toUpperCase()).join(', ') || 'UNKNOWN';
        const siteObj = vault.sites.find(s => s.id === sess.site);
        return `
          <tr class="clickable-row ${isSelected ? 'is-selected' : ''}" data-session-id="${escapeHtml(sess.id)}">
            <td class="mono nowrap">${escapeHtml(sess.id)}</td>
            <td class="mono nowrap">${escapeHtml(sess.observing_night)}</td>
            <td class="mono nowrap">${escapeHtml(targetsText)}</td>
            <td>${escapeHtml(sess.project || 'Observación general')}</td>
            <td>${escapeHtml(siteObj ? siteObj.name : (sess.site || 'UNKNOWN'))}</td>
            <td class="mono nowrap">${escapeHtml(formatOutcome(sess.outcome))}</td>
          </tr>
        `;
      }).join('');

      listContainer.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Sesión</th>
                <th>Noche</th>
                <th>Objetivos</th>
                <th>Proyecto</th>
                <th>Sitio</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml || '<tr><td colspan="6">No hay sesiones registradas.</td></tr>'}
            </tbody>
          </table>
        </div>
      `;

      listContainer.querySelectorAll('tr[data-session-id]').forEach(row => {
        row.addEventListener('click', () => {
          currentSessionId = row.dataset.sessionId;
          renderJournal();
        });
      });

      const currentSession = vault.sessions.find(s => s.id === currentSessionId) || vault.sessions[0];
      if (currentSession) {
        currentSessionId = currentSession.id;
        renderSessionDetail(currentSession, detailContainer);
      } else {
        detailContainer.innerHTML = '<p class="status-line">Seleccioná o creá una sesión para ver su registro.</p>';
      }

      // Poblar selects del formulario de nueva sesión
      const nsTarget = document.getElementById('ns-target');
      const nsSite = document.getElementById('ns-site');
      const nsRig = document.getElementById('ns-rig');
      const nsDate = document.getElementById('ns-night');
      if (nsDate && !nsDate.value) nsDate.value = todayIsoDate();

      if (nsTarget) {
        const prev = nsTarget.value;
        nsTarget.innerHTML = vault.targets.map(t =>
          `<option value="${escapeHtml(t.id)}">${escapeHtml(t.id.toUpperCase())} — ${escapeHtml(t.name)}</option>`
        ).join('');
        if (prev) nsTarget.value = prev;
      }
      if (nsSite && nsSite.children.length === 0) {
        nsSite.innerHTML = vault.sites.map(s =>
          `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`
        ).join('');
      }
      if (nsRig && nsRig.children.length === 0) {
        nsRig.innerHTML = vault.rigs.map(r =>
          `<option value="${escapeHtml(r.id)}">${escapeHtml(r.name)}</option>`
        ).join('');
      }
    }

    function renderSessionDetail(session, container) {
      const siteObj = vault.sites.find(s => s.id === session.site);
      const rigObj = vault.rigs.find(r => r.id === session.rig);

      const eventsRows = (session.events || []).map(ev => `
        <tr>
          <td class="mono nowrap">${formatUtcTime(ev.timestamp)}</td>
          <td class="mono nowrap">${escapeHtml(ev.event_type)}</td>
          <td class="mono nowrap">${escapeHtml(ev.provenance || 'manual')}</td>
          <td>${escapeHtml(ev.content)}</td>
        </tr>
      `).join('');

      const measurementsRows = (session.measurements || []).map(m => `
        <tr>
          <td>${escapeHtml(m.quantity)}</td>
          <td class="mono num">${escapeHtml(m.value)} ${escapeHtml(m.unit || '')}${m.uncertainty ? ' ± ' + escapeHtml(m.uncertainty) : ''}</td>
          <td class="mono nowrap">${escapeHtml(m.method || 'UNKNOWN')}</td>
        </tr>
      `).join('');

      const filesRows = (session.files || []).map(f => `
        <tr>
          <td class="mono">${escapeHtml(f.path)}</td>
          <td class="mono nowrap">${escapeHtml(f.type || 'UNKNOWN')}</td>
          <td class="mono num">${formatBytes(f.size_bytes)}</td>
        </tr>
      `).join('');

      const renderedNarrative = simpleMarkdownToHtml(session.markdown_narrative);

      container.innerHTML = `
        <div class="record-header">
          <div>
            <h3>Registro ${escapeHtml(session.id)} — Noche ${escapeHtml(session.observing_night)}</h3>
            <p class="record-subtitle">${escapeHtml(session.project || 'Observación general')}</p>
          </div>
          <div>
            <button type="button" id="export-session-md-btn" class="btn btn-small">Descargar .md</button>
            <button type="button" id="open-in-editor-btn" class="btn btn-small">Editar Markdown/YAML</button>
          </div>
        </div>

        <dl class="meta-dl">
          <div>
            <dt>Inicio / Fin (UTC)</dt>
            <dd>${formatUtcTime(session.start_time)} — ${session.end_time ? formatUtcTime(session.end_time) : 'en curso'}</dd>
          </div>
          <div>
            <dt>Objetivos</dt>
            <dd>${escapeHtml((session.targets || []).map(t => t.toUpperCase()).join(', ') || 'UNKNOWN')}</dd>
          </div>
          <div>
            <dt>Estado</dt>
            <dd>${escapeHtml(formatOutcome(session.outcome))}</dd>
          </div>
          <div>
            <dt>Sitio</dt>
            <dd>${escapeHtml(siteObj ? siteObj.name : (session.site || 'UNKNOWN'))}</dd>
          </div>
          <div>
            <dt>Tren instrumental (snapshot)</dt>
            <dd>${escapeHtml(rigObj ? rigObj.name : (session.rig || 'UNKNOWN'))}</dd>
          </div>
          <div>
            <dt>Cielo y ambiente</dt>
            <dd>${session.sqm_measured ? 'SQM ' + escapeHtml(session.sqm_measured) : (siteObj ? 'Bortle ' + siteObj.bortle : 'UNKNOWN')} · Seeing ${session.seeing_arcsec ? escapeHtml(session.seeing_arcsec) + '"' : 'UNKNOWN'}${session.temperature_c != null ? ' · ' + escapeHtml(session.temperature_c) + ' °C' : ''}${session.humidity_pct != null ? ' · HR ' + escapeHtml(session.humidity_pct) + '%' : ''}</dd>
          </div>
        </dl>

        <h3>Narrativa de campo</h3>
        <div class="narrative-box markdown-body">
          ${renderedNarrative}
        </div>

        <form id="inline-note-form" class="inline-note-form">
          <label for="inline-note-input" class="sr-only">Nota rápida con marca temporal UTC</label>
          <input type="text" id="inline-note-input" placeholder="Agregar nota de campo con hora UTC (ej.: Reenfoque tras cambio de meridiano, HFR 1,5 px)..." />
          <button type="submit" id="inline-note-btn" class="btn btn-primary">Registrar nota</button>
        </form>

        <h3>Cronología de eventos</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Hora</th>
                <th>Tipo</th>
                <th>Origen</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              ${eventsRows || '<tr><td colspan="4">Sin eventos registrados.</td></tr>'}
            </tbody>
          </table>
        </div>

        <h3>Mediciones de la sesión</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Magnitud</th>
                <th class="num">Valor</th>
                <th>Método</th>
              </tr>
            </thead>
            <tbody>
              ${measurementsRows || '<tr><td colspan="3">Sin mediciones cargadas.</td></tr>'}
            </tbody>
          </table>
        </div>

        <h3>Referencias de archivos</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ruta relativa</th>
                <th>Tipo</th>
                <th class="num">Tamaño</th>
              </tr>
            </thead>
            <tbody>
              ${filesRows || '<tr><td colspan="3">Sin archivos FITS u otros adjuntos vinculados.</td></tr>'}
            </tbody>
          </table>
        </div>
      `;

      const noteForm = container.querySelector('#inline-note-form');
      const noteInput = container.querySelector('#inline-note-input');
      noteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = noteInput.value.trim();
        if (!val) return;
        const nowIso = new Date().toISOString();
        session.events = session.events || [];
        session.events.push({
          timestamp: nowIso,
          event_type: 'field_note',
          content: val,
          provenance: 'manual'
        });
        session.markdown_narrative = (session.markdown_narrative || '') + `\n\n> ${formatUtcTime(nowIso)} — ${val}`;
        VaultStore.saveVault(vault);
        renderJournal();
      });

      container.querySelector('#export-session-md-btn').addEventListener('click', () => {
        downloadFile(`${session.id}.md`, VaultStore.sessionToMarkdown(session));
      });

      container.querySelector('#open-in-editor-btn').addEventListener('click', () => {
        const editorSelect = document.getElementById('editor-session-select');
        switchTab('editor');
        if (editorSelect) {
          editorSelect.value = session.id;
          editorSelect.dispatchEvent(new Event('change'));
        }
      });
    }

    // Formulario de nueva sesión + restauración de ejemplos
    const newSessionForm = document.getElementById('new-session-form');
    if (newSessionForm) {
      newSessionForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('ns-id').value.trim();
        const night = document.getElementById('ns-night').value || todayIsoDate();
        const project = document.getElementById('ns-project').value.trim();
        const target = document.getElementById('ns-target').value;
        const site = document.getElementById('ns-site').value;
        const rig = document.getElementById('ns-rig').value;
        if (!id) return;

        const nowIso = new Date().toISOString();
        const newSess = {
          id,
          observing_night: night,
          start_time: nowIso,
          end_time: null,
          timezone: 'UTC-03:00',
          outcome: 'in_progress',
          project: project || 'Observación de campo',
          targets: target ? [target] : [],
          site,
          rig,
          events: [
            {
              timestamp: nowIso,
              event_type: 'setup',
              content: 'Inicio de sesión registrado en el cuaderno.',
              provenance: 'manual'
            }
          ],
          files: [],
          measurements: [],
          markdown_narrative: `# Sesión ${id} — Noche ${night}\n\nObjetivo principal: ${target ? target.toUpperCase() : 'UNKNOWN'}.\n\n## Notas iniciales\nPendiente de registro en campo.`
        };
        vault.sessions.unshift(newSess);
        currentSessionId = id;
        VaultStore.saveVault(vault);
        newSessionForm.reset();
        const detailsEl = document.getElementById('new-session-details');
        if (detailsEl) detailsEl.open = false;
        renderJournal();
      });
    }

    const resetBtn = document.getElementById('reset-vault-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        vault = VaultStore.resetVault();
        currentSessionId = vault.sessions[0] ? vault.sessions[0].id : null;
        renderJournal();
        renderTargets();
        renderEditor();
      });
    }

    // --- 2. PLANIFICADOR ALT-AZ ---
    let plannerBound = false;
    function renderPlanner() {
      const targetSelect = document.getElementById('planner-target-select');
      const siteSelect = document.getElementById('planner-site-select');
      const dateInput = document.getElementById('planner-date-input');
      const chartContainer = document.getElementById('altaz-chart-container');
      const targetInfoContainer = document.getElementById('planner-target-info');

      if (!targetSelect || !siteSelect || !chartContainer) return;

      const prevTarget = currentTargetId;
      targetSelect.innerHTML = '';
      vault.targets.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = `${t.id.toUpperCase()} — ${t.name}`;
        if (t.id === prevTarget) opt.selected = true;
        targetSelect.appendChild(opt);
      });

      if (siteSelect.children.length === 0) {
        vault.sites.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.id;
          opt.textContent = `${s.name} (Bortle ${s.bortle})`;
          if (s.id === currentSiteId) opt.selected = true;
          siteSelect.appendChild(opt);
        });
      }

      if (dateInput && !dateInput.value) {
        dateInput.value = plannerDateStr;
      }

      if (!plannerBound) {
        plannerBound = true;
        targetSelect.addEventListener('change', () => {
          currentTargetId = targetSelect.value;
          updatePlannerChart();
        });
        siteSelect.addEventListener('change', () => {
          currentSiteId = siteSelect.value;
          updatePlannerChart();
        });
        if (dateInput) {
          dateInput.addEventListener('change', () => {
            plannerDateStr = dateInput.value || todayIsoDate();
            updatePlannerChart();
          });
        }
      }

      function updatePlannerChart() {
        const target = vault.targets.find(t => t.id === currentTargetId) || vault.targets[0];
        const site = vault.sites.find(s => s.id === currentSiteId) || vault.sites[0];
        const parts = (plannerDateStr || todayIsoDate()).split('-').map(Number);
        const obsDate = parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2], 22, 0, 0) : new Date();

        const raDeg = AstroCalc.parseRA(target.ra);
        const decDeg = AstroCalc.parseDec(target.dec);
        const trajectory = AstroCalc.generateNightTrajectory(raDeg, decDeg, site, obsDate);
        const moon = AstroCalc.getMoonInfo(obsDate);

        AltAzPlotter.render(chartContainer, trajectory, target, site, plannerDateStr);

        if (targetInfoContainer) {
          targetInfoContainer.innerHTML = `
            <dl class="meta-dl">
              <div>
                <dt>Ascensión recta (J2000)</dt>
                <dd>${AstroCalc.formatRA(raDeg)} (${raDeg.toFixed(3)}°)</dd>
              </div>
              <div>
                <dt>Declinación (J2000)</dt>
                <dd>${AstroCalc.formatDec(decDeg)} (${decDeg.toFixed(3)}°)</dd>
              </div>
              <div>
                <dt>Máximo nocturno (18:00–06:00)</dt>
                <dd>${trajectory.nightPeakAltitude}° a las ${trajectory.nightPeakTime}</dd>
              </div>
              <div>
                <dt>Culminación teórica (90° − |φ − δ|)</dt>
                <dd>${trajectory.transitCulmination}°</dd>
              </div>
              <div>
                <dt>Ventana óptima (a ≥ 30°, X ≤ 2,0)</dt>
                <dd>${trajectory.optimalHours} h en ventana nocturna</dd>
              </div>
              <div>
                <dt>Fase lunar estimada</dt>
                <dd>${escapeHtml(moon.phaseName)} (${moon.illuminationPercent} %, edad ${moon.ageDays.toFixed(1)} d)</dd>
              </div>
            </dl>
          `;
        }
      }

      updatePlannerChart();
    }

    // --- 3. CATÁLOGO DE OBJETIVOS ---
    function renderTargets() {
      const container = document.getElementById('targets-catalog-grid');
      if (!container) return;

      const rowsHtml = vault.targets.map(t => `
        <tr>
          <td class="mono nowrap"><strong>${escapeHtml(t.id.toUpperCase())}</strong></td>
          <td>
            <strong>${escapeHtml(t.name)}</strong>
            ${t.notes ? `<div class="status-line">${escapeHtml(t.notes)}</div>` : ''}
          </td>
          <td>${escapeHtml(t.object_type || 'UNKNOWN')}</td>
          <td class="mono nowrap">${escapeHtml(t.ra || 'UNKNOWN')}</td>
          <td class="mono nowrap">${escapeHtml(t.dec || 'UNKNOWN')}</td>
          <td class="mono num">${t.magnitude != null ? escapeHtml(t.magnitude) : 'UNKNOWN'}</td>
          <td class="nowrap">
            <button type="button" class="btn btn-small plan-target-btn" data-tid="${escapeHtml(t.id)}">Planificar</button>
            <button type="button" class="btn btn-small export-target-btn" data-tid="${escapeHtml(t.id)}">.md</button>
          </td>
        </tr>
      `).join('');

      container.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre y notas</th>
                <th>Tipo</th>
                <th>RA (J2000)</th>
                <th>Dec (J2000)</th>
                <th class="num">Mag</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      `;

      container.querySelectorAll('.plan-target-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          currentTargetId = btn.dataset.tid;
          switchTab('planner');
        });
      });

      container.querySelectorAll('.export-target-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = vault.targets.find(x => x.id === btn.dataset.tid);
          if (target) downloadFile(`${target.id}.md`, VaultStore.targetToMarkdown(target));
        });
      });

      const newTargetForm = document.getElementById('new-target-form');
      if (newTargetForm && !newTargetForm.dataset.bound) {
        newTargetForm.dataset.bound = 'true';
        newTargetForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const id = document.getElementById('nt-id').value.trim().toLowerCase();
          const name = document.getElementById('nt-name').value.trim();
          const ra = document.getElementById('nt-ra').value.trim();
          const dec = document.getElementById('nt-dec').value.trim();
          const type = document.getElementById('nt-type').value.trim();
          const notes = document.getElementById('nt-notes').value.trim();
          if (!id || !name) return;

          vault.targets.push({
            id,
            name,
            aliases: [id.toUpperCase()],
            object_type: type || 'Objeto celeste',
            ra: ra || '00h00m00s',
            dec: dec || '+00d00m00s',
            epoch: 'J2000',
            is_moving: false,
            magnitude: null,
            notes: notes || ''
          });
          VaultStore.saveVault(vault);
          renderTargets();
          newTargetForm.reset();
        });
      }
    }

    // --- 4. CÁLCULO ÓPTICO Y TREN INSTRUMENTAL ---
    let calcBound = false;
    function renderOpticalCalc() {
      const apertureInput = document.getElementById('calc-aperture');
      const focalInput = document.getElementById('calc-focal');
      const pixelInput = document.getElementById('calc-pixel');
      const widthInput = document.getElementById('calc-width');
      const heightInput = document.getElementById('calc-height');
      const rigSelect = document.getElementById('calc-rig-preset-select');
      const resultsContainer = document.getElementById('optical-results-container');

      if (!apertureInput || !focalInput || !pixelInput || !resultsContainer) return;

      if (rigSelect && rigSelect.children.length === 0) {
        vault.rigs.forEach(r => {
          const opt = document.createElement('option');
          opt.value = r.id;
          opt.textContent = r.name;
          if (r.id === currentRigId) opt.selected = true;
          rigSelect.appendChild(opt);
        });
      }

      function recalculate() {
        const D = parseFloat(apertureInput.value) || 80;
        const f = parseFloat(focalInput.value) || 600;
        const p = parseFloat(pixelInput.value) || 3.76;
        const w = parseFloat(widthInput.value) || 6248;
        const h = parseFloat(heightInput.value) || 4176;

        const m = AstroCalc.calculateOpticalMetrics(D, f, p, w, h);
        const scale = parseFloat(m.imageScaleArcsec);

        let samplingNote = 'Muestreo equilibrado para seeing habitual entre 2,0" y 3,5" FWHM.';
        if (scale < 0.7) {
          samplingNote = 'Sobremuestreo: requiere seeing excelente (< 1,8" FWHM) y guiado sub-arcosegundo; considerar binning 2×2 en cielos turbulentos.';
        } else if (scale > 2.5) {
          samplingNote = 'Submuestreo: adecuado para campos amplios y mosaicos; las estrellas puntuales ocupan pocos píxeles.';
        }

        resultsContainer.innerHTML = `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Parámetro óptico</th>
                  <th class="num">Valor calculado</th>
                  <th>Referencia / notas</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Relación focal (f/D)</td>
                  <td class="mono num">f/${m.focalRatio}</td>
                  <td>Apertura ${D} mm, focal ${f} mm</td>
                </tr>
                <tr>
                  <td>Escala de placa (s)</td>
                  <td class="mono num">${m.imageScaleArcsec} "/px</td>
                  <td>206,265 × p / f</td>
                </tr>
                <tr>
                  <td>Campo visual (FOV)</td>
                  <td class="mono num">${m.fovXArcmin}′ × ${m.fovYArcmin}′</td>
                  <td>Sensor físico ${m.sensorWidthMm} × ${m.sensorHeightMm} mm</td>
                </tr>
                <tr>
                  <td>Límite de Dawes (θ<sub>D</sub>)</td>
                  <td class="mono num">${m.dawesLimitArcsec}"</td>
                  <td>116 / D (mm); Rayleigh (550 nm): ${m.rayleighArcsec}"</td>
                </tr>
                <tr>
                  <td>Capacidad colectora</td>
                  <td class="mono num">${m.lightGrasp}×</td>
                  <td>Relativa a pupila adaptada de 7 mm</td>
                </tr>
                <tr>
                  <td>Seeing de Nyquist (2,5 px/FWHM)</td>
                  <td class="mono num">${(scale * 2.5).toFixed(1)}" FWHM</td>
                  <td>Referencia de muestreo crítico (2,0–3,0 px/FWHM)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="verdict-note"><strong>Diagnóstico de muestreo:</strong> ${escapeHtml(samplingNote)}</p>
        `;
      }

      if (!calcBound) {
        calcBound = true;
        if (rigSelect) {
          rigSelect.addEventListener('change', () => {
            const selectedRig = vault.rigs.find(r => r.id === rigSelect.value);
            if (selectedRig) {
              currentRigId = selectedRig.id;
              apertureInput.value = selectedRig.aperture_mm;
              focalInput.value = selectedRig.focal_length_mm;
              pixelInput.value = selectedRig.pixel_pitch_um;
              widthInput.value = selectedRig.sensor_width_px;
              heightInput.value = selectedRig.sensor_height_px;
              recalculate();
            }
          });
        }
        [apertureInput, focalInput, pixelInput, widthInput, heightInput].forEach(inp => {
          inp.addEventListener('input', recalculate);
        });
      }

      recalculate();
    }

    // --- 5. EDITOR MARKDOWN + YAML ---
    let editorBound = false;
    function renderEditor() {
      const editorSessionSelect = document.getElementById('editor-session-select');
      const editorTextarea = document.getElementById('editor-raw-textarea');
      const editorPreview = document.getElementById('editor-live-preview');
      const saveBtn = document.getElementById('editor-save-btn');
      const downloadBtn = document.getElementById('editor-download-btn');
      const statusEl = document.getElementById('editor-status');

      if (!editorSessionSelect || !editorTextarea || !editorPreview) return;

      const prevId = editorSessionSelect.value || currentSessionId;
      editorSessionSelect.innerHTML = '';
      vault.sessions.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = `${s.id} (${s.observing_night})`;
        if (s.id === prevId) opt.selected = true;
        editorSessionSelect.appendChild(opt);
      });

      function updatePreview() {
        const val = editorTextarea.value;
        const match = val.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/);
        const mdContent = match ? match[1].trim() : val;
        editorPreview.innerHTML = simpleMarkdownToHtml(mdContent);
      }

      function loadEditorContent() {
        const sess = vault.sessions.find(s => s.id === editorSessionSelect.value) || vault.sessions[0];
        if (sess) {
          editorTextarea.value = VaultStore.sessionToMarkdown(sess);
          updatePreview();
          if (statusEl) statusEl.textContent = `Cargado: ${sess.id}.md`;
        }
      }

      if (!editorBound) {
        editorBound = true;
        editorSessionSelect.addEventListener('change', loadEditorContent);
        editorTextarea.addEventListener('input', updatePreview);

        saveBtn.addEventListener('click', () => {
          const sess = vault.sessions.find(s => s.id === editorSessionSelect.value);
          if (!sess) return;
          const val = editorTextarea.value;
          const match = val.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/);
          sess.markdown_narrative = match ? match[1].trim() : val;
          VaultStore.saveVault(vault);
          renderJournal();
          if (statusEl) {
            statusEl.textContent = `Guardado en almacenamiento local (${AstroCalc.formatTime24(new Date())})`;
          }
        });

        downloadBtn.addEventListener('click', () => {
          const sess = vault.sessions.find(s => s.id === editorSessionSelect.value);
          if (sess) downloadFile(`${sess.id}.md`, editorTextarea.value);
        });
      }

      loadEditorContent();
    }

    // Carga inicial
    renderJournal();
    renderPlanner();
    renderTargets();
    renderOpticalCalc();
    renderEditor();
  });
})();
