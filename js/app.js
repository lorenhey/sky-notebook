/**
 * sky-notebook - Controlador de interfaz estática / Static UI controller
 * Gestiona idioma (ES / EN), tema (Sistema / Oscuro / Claro) + Luz roja de campo,
 * diario de sesiones, planificador Alt-Az, catálogo de objetivos, cálculo óptico y editor Markdown/YAML.
 */

(function () {
  const THEME_STORAGE_KEY = 'sky_notebook_theme';
  const RED_STORAGE_KEY = 'sky_notebook_red_mode';
  const LANG_STORAGE_KEY = 'sky_notebook_lang';
  const VALID_THEMES = ['system', 'dark', 'light'];
  const VALID_LANGS = ['es', 'en'];

  const I18N = {
    es: {
      doc_title: 'sky-notebook — Cuaderno de observación astronómica',
      brand_desc: 'Cuaderno científico de observación astronómica y trabajo de campo.',
      nav_label: 'Secciones',
      tab_journal: 'Diario de observación',
      tab_planner: 'Planificador Alt-Az',
      tab_targets: 'Catálogo de objetivos',
      tab_rigs: 'Cálculo óptico',
      tab_editor: 'Editor Markdown / YAML',
      tab_reference: 'Referencia y CLI',
      lang_label: 'Idioma',
      theme_label: 'Tema',
      theme_system: 'Sistema',
      theme_dark: 'Oscuro',
      theme_light: 'Claro',
      night_label: 'Observación nocturna',
      red_on: 'Luz roja: activa (Shift+R)',
      red_off: 'Luz roja de campo (Shift+R)',
      red_title: 'Preservar adaptación a la oscuridad (atajo Shift+R)',
      link_github: 'Repositorio en GitHub',
      link_license: 'Licencia (CC0 1.0)',
      journal_h1: 'Diario de observación',
      btn_reset: 'Restaurar ejemplos',
      journal_lead: 'Registros de sesión en texto plano (narrativa en Markdown con metadatos estructurados en YAML). Los cambios hechos en esta vista se guardan localmente en el navegador y pueden exportarse a <code>.md</code>.',
      new_session_summary: 'Nueva sesión de observación',
      lbl_ns_id: 'ID de sesión',
      lbl_ns_night: 'Noche observacional',
      lbl_ns_project: 'Proyecto',
      ph_ns_project: 'Seguimiento de banda estrecha',
      lbl_ns_target: 'Objetivo principal',
      lbl_ns_site: 'Sitio',
      lbl_ns_rig: 'Tren instrumental',
      btn_create_session: 'Crear sesión',
      planner_h1: 'Planificador de altitud y masa de aire',
      planner_lead: 'Trayectoria horizontal en coordenadas locales (18:00 a 06:00, formato 24 h), masa de aire según Rozenberg (1966) y referencia de ventana óptima (altitud <em>a</em> &ge; 30°, masa de aire <em>X</em> &le; 2,0).',
      planner_legend: 'Parámetros de cálculo',
      lbl_planner_target: 'Objetivo celeste',
      lbl_planner_site: 'Sitio observacional',
      lbl_planner_date: 'Noche de observación',
      planner_caption: 'Desplazá el cursor sobre la carta para leer hora local, altitud, acimut y masa de aire. La franja sombreada indica <em>a</em> &ge; 30° (<em>X</em> &le; 2,0); la línea discontinua roja señala el horizonte geométrico (0°).',
      targets_h1: 'Catálogo de objetivos celestes',
      targets_lead: 'Objetivos con coordenadas ecuatoriales J2000, clasificación morfológica y notas de observación. Cada ficha se exporta en formato Markdown + YAML compatible con el vault local.',
      new_target_summary: 'Registrar nuevo objetivo',
      lbl_nt_id: 'Identificador único',
      lbl_nt_name: 'Nombre común',
      ph_nt_name: 'Galaxia Molinillo Austral',
      lbl_nt_ra: 'Ascensión recta (RA)',
      lbl_nt_dec: 'Declinación (Dec)',
      lbl_nt_type: 'Tipo de objeto',
      ph_nt_type: 'Galaxia espiral barrada',
      lbl_nt_notes: 'Notas de captura',
      ph_nt_notes: 'Buena señal en LRGB + H-alfa',
      btn_save_target: 'Guardar objetivo',
      rigs_h1: 'Cálculo óptico y muestreo del sensor',
      rigs_lead: 'Relación focal, escala de placa, límites de difracción y campo visual (FOV) para documentar el tren instrumental en el snapshot de cada sesión.',
      rigs_legend: 'Configuración del tren óptico',
      lbl_rig_preset: 'Preset de instrumental',
      lbl_aperture: 'Apertura útil <em>D</em> (mm)',
      lbl_focal: 'Distancia focal <em>f</em> (mm)',
      lbl_pixel: 'Tamaño de píxel <em>p</em> (µm)',
      lbl_sensor_w: 'Ancho del sensor (px)',
      lbl_sensor_h: 'Alto del sensor (px)',
      rigs_formulas_h3: 'Relaciones empleadas',
      editor_h1: 'Editor Markdown y frontmatter YAML',
      editor_lead: 'Edición directa del archivo de sesión en texto plano con vista previa en vivo y exportación directa a <code>.md</code>.',
      lbl_editor_session: 'Sesión',
      btn_save_changes: 'Guardar cambios',
      btn_download_md: 'Descargar .md',
      lbl_editor_source: 'Fuente (YAML + Markdown)',
      lbl_editor_preview: 'Vista previa de la narrativa',
      ref_h1: 'Referencia técnica y CLI en Python',
      ref_lead: 'Modelos físicos utilizados por el planificador y resumen de los comandos de la herramienta local <code>sky-notebook</code>.',
      ref_airmass_h2: '1. Masa de aire atmosférica',
      ref_airmass_p1: 'La masa de aire relativa <span class="math-var">X</span> expresa la longitud del camino óptico atmosférico respecto del cenit (<span class="math-var">X</span><sub>cenit</sub> = 1). Para una altitud aparente <span class="math-var">a</span> en grados, el planificador aplica la aproximación de Rozenberg (1966):',
      ref_airmass_p2: 'Como criterio práctico de adquisición y fotometría diferencial, conviene trabajar con <span class="math-var">X</span> &le; 2,0 (<span class="math-var">a</span> &ge; 30°), reduciendo la extinción atmosférica, la dispersión cromática diferencial y el deterioro del seeing a baja altura.',
      ref_nyquist_h2: '2. Muestreo espacial (Nyquist)',
      ref_nyquist_p1: 'La escala de placa <span class="math-var">s</span> relaciona el tamaño físico de píxel <span class="math-var">p</span> (en µm) y la distancia focal <span class="math-var">f</span> (en mm) con la FWHM atmosférica esperada:',
      ref_nyquist_p2: 'Valores superiores a FWHM / 2 producen submuestreo (adecuado para gran campo); valores menores a FWHM / 3,5 producen sobremuestreo sin resolución efectiva adicional y menor relación señal/ruido por píxel.',
      ref_snr_h2: '3. Relación señal/ruido en detectores CCD/CMOS',
      ref_snr_p1: 'Para una apertura fotométrica de <span class="math-var">n</span><sub>pix</sub> píxeles y tiempo de integración <span class="math-var">t</span>:',
      ref_snr_p2: 'Donde <span class="math-var">N</span><sub>*</sub> es la tasa de fotoelectrones de la fuente, <span class="math-var">B</span><sub>cielo</sub> el flujo de fondo de cielo por píxel (dependiente del SQM local), <span class="math-var">D</span> la corriente oscura y &sigma;<sub>lectura</sub> el ruido de lectura.',
      ref_cli_h2: '4. Uso local con la CLI y servidor sin conexión',
      ref_cli_p1: 'El repositorio incluye un paquete en Python que administra el cuaderno como archivos Markdown + YAML versionables con Git, más un índice reconstruible en SQLite FTS5 (<code>.sky-notebook/index.db</code>) y una interfaz local en FastAPI:',
      footer_cc0: '<strong>Dominio público — CC0 1.0 Universal:</strong> el código propio, las plantillas, la documentación y los registros de ejemplo de <code>sky-notebook</code> se dedican al dominio público bajo <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0 1.0 Universal</a> (<a href="LICENSE">texto legal completo en <code>LICENSE</code></a>).',
      footer_deps: 'Las dependencias externas de Python declaradas en <code>pyproject.toml</code> (Astropy, FastAPI, Jinja2, Pydantic, python-frontmatter, Typer, Uvicorn) conservan sus licencias originales.',
      // Dynamic strings
      no_narrative: 'Sin narrativa registrada.',
      outcome_successful: 'exitosa',
      outcome_partial: 'parcial',
      outcome_failed: 'fallida',
      outcome_in_progress: 'en curso',
      general_obs: 'Observación general',
      th_session: 'Sesión',
      th_night: 'Noche',
      th_targets: 'Objetivos',
      th_project: 'Proyecto',
      th_site: 'Sitio',
      th_status: 'Estado',
      no_sessions: 'No hay sesiones registradas.',
      select_session: 'Seleccioná o creá una sesión para ver su registro.',
      record_prefix: 'Registro',
      night_word: 'Noche',
      btn_edit_md: 'Editar Markdown/YAML',
      dt_start_end: 'Inicio / Fin (UTC)',
      dt_rig_snap: 'Tren instrumental (snapshot)',
      dt_sky_env: 'Cielo y ambiente',
      hr_abbr: 'HR',
      h3_narrative: 'Narrativa de campo',
      sr_quick_note: 'Nota rápida con marca temporal UTC',
      ph_quick_note: 'Agregar nota de campo con hora UTC (ej.: Reenfoque tras cambio de meridiano, HFR 1,5 px)...',
      btn_add_note: 'Registrar nota',
      h3_events: 'Cronología de eventos',
      th_time: 'Hora',
      th_type: 'Tipo',
      th_origin: 'Origen',
      th_detail: 'Detalle',
      no_events: 'Sin eventos registrados.',
      h3_measurements: 'Mediciones de la sesión',
      th_quantity: 'Magnitud',
      th_value: 'Valor',
      th_method: 'Método',
      no_measurements: 'Sin mediciones cargadas.',
      h3_files: 'Referencias de archivos',
      th_rel_path: 'Ruta relativa',
      th_size: 'Tamaño',
      no_files: 'Sin archivos FITS u otros adjuntos vinculados.',
      dt_ra_j2000: 'Ascensión recta (J2000)',
      dt_dec_j2000: 'Declinación (J2000)',
      dt_night_peak: 'Máximo nocturno (18:00–06:00)',
      at_time: 'a las',
      dt_culmination: 'Culminación teórica (90° − |φ − δ|)',
      dt_opt_window: 'Ventana óptima (a ≥ 30°, X ≤ 2,0)',
      opt_window_suffix: 'h en ventana nocturna',
      dt_moon_phase: 'Fase lunar estimada',
      moon_age: 'edad',
      moon_new: 'Luna nueva',
      moon_waxing_crescent: 'Creciente cóncava',
      moon_first_quarter: 'Cuarto creciente',
      moon_waxing_gibbous: 'Creciente gibosa',
      moon_full: 'Luna llena',
      moon_waning_gibbous: 'Menguante gibosa',
      moon_last_quarter: 'Cuarto menguante',
      moon_waning_crescent: 'Menguante cóncava',
      btn_plan: 'Planificar',
      th_name_notes: 'Nombre y notas',
      th_actions: 'Acciones',
      default_obj_type: 'Objeto celeste',
      sampling_balanced: 'Muestreo equilibrado para seeing habitual entre 2,0" y 3,5" FWHM.',
      sampling_over: 'Sobremuestreo: requiere seeing excelente (< 1,8" FWHM) y guiado sub-arcosegundo; considerar binning 2×2 en cielos turbulentos.',
      sampling_under: 'Submuestreo: adecuado para campos amplios y mosaicos; las estrellas puntuales ocupan pocos píxeles.',
      th_opt_param: 'Parámetro óptico',
      th_calc_val: 'Valor calculado',
      th_ref_notes: 'Referencia / notas',
      opt_fratio: 'Relación focal (f/D)',
      opt_fratio_ref: 'Apertura {D} mm, focal {f} mm',
      opt_scale: 'Escala de placa (s)',
      opt_fov: 'Campo visual (FOV)',
      opt_fov_ref: 'Sensor físico {w} × {h} mm',
      opt_dawes: 'Límite de Dawes (θ<sub>D</sub>)',
      opt_dawes_ref: '116 / D (mm); Rayleigh (550 nm): {r}"',
      opt_grasp: 'Capacidad colectora',
      opt_grasp_ref: 'Relativa a pupila adaptada de 7 mm',
      opt_nyquist: 'Seeing de Nyquist (2,5 px/FWHM)',
      opt_nyquist_ref: 'Referencia de muestreo crítico (2,0–3,0 px/FWHM)',
      sampling_diag_label: 'Diagnóstico de muestreo:',
      editor_loaded: 'Cargado: ',
      editor_saved: 'Guardado en almacenamiento local',
      new_sess_project_default: 'Observación de campo',
      new_sess_event_init: 'Inicio de sesión registrado en el cuaderno.',
      new_sess_md_title: 'Sesión',
      new_sess_md_target: 'Objetivo principal:',
      new_sess_md_notes_h2: 'Notas iniciales',
      new_sess_md_pending: 'Pendiente de registro en campo.'
    },
    en: {
      doc_title: 'sky-notebook — Astronomical observing log',
      brand_desc: 'Scientific notebook for astronomical observation and field work.',
      nav_label: 'Sections',
      tab_journal: 'Observing log',
      tab_planner: 'Alt-Az planner',
      tab_targets: 'Target catalog',
      tab_rigs: 'Optical calculator',
      tab_editor: 'Markdown / YAML editor',
      tab_reference: 'Reference & CLI',
      lang_label: 'Language',
      theme_label: 'Theme',
      theme_system: 'System',
      theme_dark: 'Dark',
      theme_light: 'Light',
      night_label: 'Night observing',
      red_on: 'Red light: active (Shift+R)',
      red_off: 'Field red light (Shift+R)',
      red_title: 'Preserve dark adaptation (shortcut Shift+R)',
      link_github: 'GitHub repository',
      link_license: 'License (CC0 1.0)',
      journal_h1: 'Observing log',
      btn_reset: 'Reset examples',
      journal_lead: 'Plain-text session logs (Markdown narrative with structured YAML metadata). Changes made in this view are stored locally in the browser and can be exported to <code>.md</code>.',
      new_session_summary: 'New observing session',
      lbl_ns_id: 'Session ID',
      lbl_ns_night: 'Observing night',
      lbl_ns_project: 'Project',
      ph_ns_project: 'Narrowband monitoring',
      lbl_ns_target: 'Primary target',
      lbl_ns_site: 'Site',
      lbl_ns_rig: 'Optical train',
      btn_create_session: 'Create session',
      planner_h1: 'Altitude and airmass planner',
      planner_lead: 'Horizontal trajectory in local coordinates (18:00 to 06:00, 24 h format), Rozenberg (1966) airmass, and optimal observing window reference (altitude <em>a</em> &ge; 30°, airmass <em>X</em> &le; 2.0).',
      planner_legend: 'Calculation parameters',
      lbl_planner_target: 'Celestial target',
      lbl_planner_site: 'Observing site',
      lbl_planner_date: 'Observing night',
      planner_caption: 'Move the cursor over the chart to inspect local time, altitude, azimuth, and airmass. The shaded band marks <em>a</em> &ge; 30° (<em>X</em> &le; 2.0); the red dashed line marks the geometric horizon (0°).',
      targets_h1: 'Celestial target catalog',
      targets_lead: 'Targets with J2000 equatorial coordinates, morphological classification, and observing notes. Each entry exports as Markdown + YAML compatible with the local vault.',
      new_target_summary: 'Add new target',
      lbl_nt_id: 'Unique ID',
      lbl_nt_name: 'Common name',
      ph_nt_name: 'Southern Pinwheel Galaxy',
      lbl_nt_ra: 'Right ascension (RA)',
      lbl_nt_dec: 'Declination (Dec)',
      lbl_nt_type: 'Object type',
      ph_nt_type: 'Barred spiral galaxy',
      lbl_nt_notes: 'Capture notes',
      ph_nt_notes: 'Strong signal in LRGB + H-alpha',
      btn_save_target: 'Save target',
      rigs_h1: 'Optical calculations and sensor sampling',
      rigs_lead: 'Focal ratio, plate scale, diffraction limits, and field of view (FOV) to document the optical train in each session snapshot.',
      rigs_legend: 'Optical train configuration',
      lbl_rig_preset: 'Equipment preset',
      lbl_aperture: 'Effective aperture <em>D</em> (mm)',
      lbl_focal: 'Focal length <em>f</em> (mm)',
      lbl_pixel: 'Pixel pitch <em>p</em> (µm)',
      lbl_sensor_w: 'Sensor width (px)',
      lbl_sensor_h: 'Sensor height (px)',
      rigs_formulas_h3: 'Formulas used',
      editor_h1: 'Markdown and YAML frontmatter editor',
      editor_lead: 'Direct plain-text editing of session files with live preview and one-click export to <code>.md</code>.',
      lbl_editor_session: 'Session',
      btn_save_changes: 'Save changes',
      btn_download_md: 'Download .md',
      lbl_editor_source: 'Source (YAML + Markdown)',
      lbl_editor_preview: 'Narrative preview',
      ref_h1: 'Technical reference and Python CLI',
      ref_lead: 'Physical models used by the planner and command summary for the local <code>sky-notebook</code> tool.',
      ref_airmass_h2: '1. Atmospheric airmass',
      ref_airmass_p1: 'Relative airmass <span class="math-var">X</span> expresses the atmospheric optical path length relative to the zenith (<span class="math-var">X</span><sub>zenith</sub> = 1). For an apparent altitude <span class="math-var">a</span> in degrees, the planner uses the Rozenberg (1966) approximation:',
      ref_airmass_p2: 'As a practical criterion for imaging and differential photometry, working at <span class="math-var">X</span> &le; 2.0 (<span class="math-var">a</span> &ge; 30°) reduces atmospheric extinction, differential chromatic dispersion, and low-altitude seeing degradation.',
      ref_nyquist_h2: '2. Spatial sampling (Nyquist)',
      ref_nyquist_p1: 'Plate scale <span class="math-var">s</span> relates physical pixel size <span class="math-var">p</span> (in µm) and focal length <span class="math-var">f</span> (in mm) to expected atmospheric FWHM:',
      ref_nyquist_p2: 'Values above FWHM / 2 produce undersampling (suitable for wide-field imaging); values below FWHM / 3.5 produce oversampling without additional effective resolution and lower per-pixel SNR.',
      ref_snr_h2: '3. Signal-to-noise ratio in CCD/CMOS detectors',
      ref_snr_p1: 'For a photometric aperture of <span class="math-var">n</span><sub>pix</sub> pixels and integration time <span class="math-var">t</span>:',
      ref_snr_p2: 'Where <span class="math-var">N</span><sub>*</sub> is the source photoelectron rate, <span class="math-var">B</span><sub>cielo</sub> is sky background flux per pixel (dependent on local SQM), <span class="math-var">D</span> is dark current, and &sigma;<sub>lectura</sub> is read noise.',
      ref_cli_h2: '4. Local usage with CLI and offline server',
      ref_cli_p1: 'The repository includes a Python package that manages the notebook as Git-friendly Markdown + YAML files, plus a rebuildable SQLite FTS5 index (<code>.sky-notebook/index.db</code>) and a local FastAPI viewer:',
      footer_cc0: '<strong>Public domain — CC0 1.0 Universal:</strong> original code, templates, documentation, and example logs of <code>sky-notebook</code> are dedicated to the public domain under <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0 1.0 Universal</a> (<a href="LICENSE">full legal text in <code>LICENSE</code></a>).',
      footer_deps: 'External Python dependencies listed in <code>pyproject.toml</code> (Astropy, FastAPI, Jinja2, Pydantic, python-frontmatter, Typer, Uvicorn) retain their original licenses.',
      // Dynamic strings
      no_narrative: 'No narrative recorded.',
      outcome_successful: 'successful',
      outcome_partial: 'partial',
      outcome_failed: 'failed',
      outcome_in_progress: 'in progress',
      general_obs: 'General observing',
      th_session: 'Session',
      th_night: 'Night',
      th_targets: 'Targets',
      th_project: 'Project',
      th_site: 'Site',
      th_status: 'Status',
      no_sessions: 'No sessions recorded.',
      select_session: 'Select or create a session to view its record.',
      record_prefix: 'Record',
      night_word: 'Night',
      btn_edit_md: 'Edit Markdown/YAML',
      dt_start_end: 'Start / End (UTC)',
      dt_rig_snap: 'Optical train (snapshot)',
      dt_sky_env: 'Sky and environment',
      hr_abbr: 'RH',
      h3_narrative: 'Field narrative',
      sr_quick_note: 'Quick note with UTC timestamp',
      ph_quick_note: 'Add field note with UTC timestamp (e.g., Refocus after meridian flip, HFR 1.5 px)...',
      btn_add_note: 'Log note',
      h3_events: 'Event timeline',
      th_time: 'Time',
      th_type: 'Type',
      th_origin: 'Provenance',
      th_detail: 'Detail',
      no_events: 'No events recorded.',
      h3_measurements: 'Session measurements',
      th_quantity: 'Quantity',
      th_value: 'Value',
      th_method: 'Method',
      no_measurements: 'No measurements recorded.',
      h3_files: 'File references',
      th_rel_path: 'Relative path',
      th_size: 'Size',
      no_files: 'No FITS files or attachments linked.',
      dt_ra_j2000: 'Right ascension (J2000)',
      dt_dec_j2000: 'Declination (J2000)',
      dt_night_peak: 'Nightly peak (18:00–06:00)',
      at_time: 'at',
      dt_culmination: 'Theoretical culmination (90° − |φ − δ|)',
      dt_opt_window: 'Optimal window (a ≥ 30°, X ≤ 2.0)',
      opt_window_suffix: 'h in night window',
      dt_moon_phase: 'Estimated lunar phase',
      moon_age: 'age',
      moon_new: 'New moon',
      moon_waxing_crescent: 'Waxing crescent',
      moon_first_quarter: 'First quarter',
      moon_waxing_gibbous: 'Waxing gibbous',
      moon_full: 'Full moon',
      moon_waning_gibbous: 'Waning gibbous',
      moon_last_quarter: 'Last quarter',
      moon_waning_crescent: 'Waning crescent',
      btn_plan: 'Plan',
      th_name_notes: 'Name and notes',
      th_actions: 'Actions',
      default_obj_type: 'Celestial object',
      sampling_balanced: 'Balanced sampling for typical seeing between 2.0" and 3.5" FWHM.',
      sampling_over: 'Oversampling: requires excellent seeing (< 1.8" FWHM) and sub-arcsecond guiding; consider 2×2 binning under turbulent skies.',
      sampling_under: 'Undersampling: well suited for wide fields and mosaics; point stars span only a few pixels.',
      th_opt_param: 'Optical parameter',
      th_calc_val: 'Calculated value',
      th_ref_notes: 'Reference / notes',
      opt_fratio: 'Focal ratio (f/D)',
      opt_fratio_ref: 'Aperture {D} mm, focal length {f} mm',
      opt_scale: 'Plate scale (s)',
      opt_fov: 'Field of view (FOV)',
      opt_fov_ref: 'Physical sensor {w} × {h} mm',
      opt_dawes: 'Dawes limit (θ<sub>D</sub>)',
      opt_dawes_ref: '116 / D (mm); Rayleigh (550 nm): {r}"',
      opt_grasp: 'Light-gathering power',
      opt_grasp_ref: 'Relative to 7 mm dark-adapted pupil',
      opt_nyquist: 'Nyquist seeing (2.5 px/FWHM)',
      opt_nyquist_ref: 'Critical sampling reference (2.0–3.0 px/FWHM)',
      sampling_diag_label: 'Sampling assessment:',
      editor_loaded: 'Loaded: ',
      editor_saved: 'Saved to local storage',
      new_sess_project_default: 'Field observing',
      new_sess_event_init: 'Session started in notebook.',
      new_sess_md_title: 'Session',
      new_sess_md_target: 'Primary target:',
      new_sess_md_notes_h2: 'Initial notes',
      new_sess_md_pending: 'Pending field notes.'
    }
  };

  function normalizeLang(lang) {
    return VALID_LANGS.includes(lang) ? lang : 'es';
  }

  function getLang() {
    try {
      return normalizeLang(document.documentElement.lang || localStorage.getItem(LANG_STORAGE_KEY) || 'es');
    } catch (_) {
      return 'es';
    }
  }

  function t(key) {
    const lang = getLang();
    return (I18N[lang] && I18N[lang][key]) || (I18N.es && I18N.es[key]) || key;
  }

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
      redBtn.textContent = isRed ? t('red_on') : t('red_off');
    }
  }

  function applyStaticTranslations(lang) {
    const clean = normalizeLang(lang);
    document.documentElement.lang = clean;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, clean);
    } catch (_) {}
    document.title = t('doc_title');
    document.querySelectorAll('.lang-btn[data-lang]').forEach(btn => {
      btn.setAttribute('aria-pressed', btn.dataset.lang === clean ? 'true' : 'false');
    });
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const val = t(el.dataset.i18n);
      if (val) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const val = t(el.dataset.i18nHtml);
      if (val) el.innerHTML = val;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const val = t(el.dataset.i18nPlaceholder);
      if (val) el.setAttribute('placeholder', val);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const val = t(el.dataset.i18nTitle);
      if (val) el.setAttribute('title', val);
    });
    syncThemeControls();
  }

  let onLangChangeCallbacks = [];

  function setLang(lang) {
    applyStaticTranslations(lang);
    onLangChangeCallbacks.forEach(fn => fn(getLang()));
  }

  window.SkyLang = {
    getLang,
    setLang,
    t
  };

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
    const key = outcome ? `outcome_${outcome}` : '';
    if (key && I18N.es[key]) return t(key);
    return outcome || 'UNKNOWN';
  }

  function formatMoonPhase(moon) {
    if (moon && moon.phaseKey) {
      const key = `moon_${moon.phaseKey}`;
      if (I18N.es[key]) return t(key);
    }
    return moon ? moon.phaseName : '';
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
    if (!md) return `<p class="status-line">${escapeHtml(t('no_narrative'))}</p>`;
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

    // Controles de idioma, tema y modo luz roja
    applyStaticTranslations(getLang());
    document.querySelectorAll('.lang-btn[data-lang]').forEach(btn => {
      btn.addEventListener('click', () => setLang(btn.dataset.lang));
    });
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
            <td>${escapeHtml(sess.project || t('general_obs'))}</td>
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
                <th>${escapeHtml(t('th_session'))}</th>
                <th>${escapeHtml(t('th_night'))}</th>
                <th>${escapeHtml(t('th_targets'))}</th>
                <th>${escapeHtml(t('th_project'))}</th>
                <th>${escapeHtml(t('th_site'))}</th>
                <th>${escapeHtml(t('th_status'))}</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml || `<tr><td colspan="6">${escapeHtml(t('no_sessions'))}</td></tr>`}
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
        detailContainer.innerHTML = `<p class="status-line">${escapeHtml(t('select_session'))}</p>`;
      }

      // Poblar selects del formulario de nueva sesión
      const nsTarget = document.getElementById('ns-target');
      const nsSite = document.getElementById('ns-site');
      const nsRig = document.getElementById('ns-rig');
      const nsDate = document.getElementById('ns-night');
      if (nsDate && !nsDate.value) nsDate.value = todayIsoDate();

      if (nsTarget) {
        const prev = nsTarget.value;
        nsTarget.innerHTML = vault.targets.map(tItem =>
          `<option value="${escapeHtml(tItem.id)}">${escapeHtml(tItem.id.toUpperCase())} — ${escapeHtml(tItem.name)}</option>`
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
            <h3>${escapeHtml(t('record_prefix'))} ${escapeHtml(session.id)} — ${escapeHtml(t('night_word'))} ${escapeHtml(session.observing_night)}</h3>
            <p class="record-subtitle">${escapeHtml(session.project || t('general_obs'))}</p>
          </div>
          <div>
            <button type="button" id="export-session-md-btn" class="btn btn-small">${escapeHtml(t('btn_download_md'))}</button>
            <button type="button" id="open-in-editor-btn" class="btn btn-small">${escapeHtml(t('btn_edit_md'))}</button>
          </div>
        </div>

        <dl class="meta-dl">
          <div>
            <dt>${escapeHtml(t('dt_start_end'))}</dt>
            <dd>${formatUtcTime(session.start_time)} — ${session.end_time ? formatUtcTime(session.end_time) : escapeHtml(t('outcome_in_progress'))}</dd>
          </div>
          <div>
            <dt>${escapeHtml(t('th_targets'))}</dt>
            <dd>${escapeHtml((session.targets || []).map(x => x.toUpperCase()).join(', ') || 'UNKNOWN')}</dd>
          </div>
          <div>
            <dt>${escapeHtml(t('th_status'))}</dt>
            <dd>${escapeHtml(formatOutcome(session.outcome))}</dd>
          </div>
          <div>
            <dt>${escapeHtml(t('th_site'))}</dt>
            <dd>${escapeHtml(siteObj ? siteObj.name : (session.site || 'UNKNOWN'))}</dd>
          </div>
          <div>
            <dt>${escapeHtml(t('dt_rig_snap'))}</dt>
            <dd>${escapeHtml(rigObj ? rigObj.name : (session.rig || 'UNKNOWN'))}</dd>
          </div>
          <div>
            <dt>${escapeHtml(t('dt_sky_env'))}</dt>
            <dd>${session.sqm_measured ? 'SQM ' + escapeHtml(session.sqm_measured) : (siteObj ? 'Bortle ' + siteObj.bortle : 'UNKNOWN')} · Seeing ${session.seeing_arcsec ? escapeHtml(session.seeing_arcsec) + '"' : 'UNKNOWN'}${session.temperature_c != null ? ' · ' + escapeHtml(session.temperature_c) + ' °C' : ''}${session.humidity_pct != null ? ' · ' + escapeHtml(t('hr_abbr')) + ' ' + escapeHtml(session.humidity_pct) + '%' : ''}</dd>
          </div>
        </dl>

        <h3>${escapeHtml(t('h3_narrative'))}</h3>
        <div class="narrative-box markdown-body">
          ${renderedNarrative}
        </div>

        <form id="inline-note-form" class="inline-note-form">
          <label for="inline-note-input" class="sr-only">${escapeHtml(t('sr_quick_note'))}</label>
          <input type="text" id="inline-note-input" placeholder="${escapeHtml(t('ph_quick_note'))}" />
          <button type="submit" id="inline-note-btn" class="btn btn-primary">${escapeHtml(t('btn_add_note'))}</button>
        </form>

        <h3>${escapeHtml(t('h3_events'))}</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('th_time'))}</th>
                <th>${escapeHtml(t('th_type'))}</th>
                <th>${escapeHtml(t('th_origin'))}</th>
                <th>${escapeHtml(t('th_detail'))}</th>
              </tr>
            </thead>
            <tbody>
              ${eventsRows || `<tr><td colspan="4">${escapeHtml(t('no_events'))}</td></tr>`}
            </tbody>
          </table>
        </div>

        <h3>${escapeHtml(t('h3_measurements'))}</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('th_quantity'))}</th>
                <th class="num">${escapeHtml(t('th_value'))}</th>
                <th>${escapeHtml(t('th_method'))}</th>
              </tr>
            </thead>
            <tbody>
              ${measurementsRows || `<tr><td colspan="3">${escapeHtml(t('no_measurements'))}</td></tr>`}
            </tbody>
          </table>
        </div>

        <h3>${escapeHtml(t('h3_files'))}</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('th_rel_path'))}</th>
                <th>${escapeHtml(t('th_type'))}</th>
                <th class="num">${escapeHtml(t('th_size'))}</th>
              </tr>
            </thead>
            <tbody>
              ${filesRows || `<tr><td colspan="3">${escapeHtml(t('no_files'))}</td></tr>`}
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
          project: project || t('new_sess_project_default'),
          targets: target ? [target] : [],
          site,
          rig,
          events: [
            {
              timestamp: nowIso,
              event_type: 'setup',
              content: t('new_sess_event_init'),
              provenance: 'manual'
            }
          ],
          files: [],
          measurements: [],
          markdown_narrative: `# ${t('new_sess_md_title')} ${id} — ${t('night_word')} ${night}\n\n${t('new_sess_md_target')} ${target ? target.toUpperCase() : 'UNKNOWN'}.\n\n## ${t('new_sess_md_notes_h2')}\n${t('new_sess_md_pending')}`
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
      vault.targets.forEach(tItem => {
        const opt = document.createElement('option');
        opt.value = tItem.id;
        opt.textContent = `${tItem.id.toUpperCase()} — ${tItem.name}`;
        if (tItem.id === prevTarget) opt.selected = true;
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
        const target = vault.targets.find(x => x.id === currentTargetId) || vault.targets[0];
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
                <dt>${escapeHtml(t('dt_ra_j2000'))}</dt>
                <dd>${AstroCalc.formatRA(raDeg)} (${raDeg.toFixed(3)}°)</dd>
              </div>
              <div>
                <dt>${escapeHtml(t('dt_dec_j2000'))}</dt>
                <dd>${AstroCalc.formatDec(decDeg)} (${decDeg.toFixed(3)}°)</dd>
              </div>
              <div>
                <dt>${escapeHtml(t('dt_night_peak'))}</dt>
                <dd>${trajectory.nightPeakAltitude}° ${escapeHtml(t('at_time'))} ${trajectory.nightPeakTime}</dd>
              </div>
              <div>
                <dt>${escapeHtml(t('dt_culmination'))}</dt>
                <dd>${trajectory.transitCulmination}°</dd>
              </div>
              <div>
                <dt>${escapeHtml(t('dt_opt_window'))}</dt>
                <dd>${trajectory.optimalHours} ${escapeHtml(t('opt_window_suffix'))}</dd>
              </div>
              <div>
                <dt>${escapeHtml(t('dt_moon_phase'))}</dt>
                <dd>${escapeHtml(formatMoonPhase(moon))} (${moon.illuminationPercent} %, ${escapeHtml(t('moon_age'))} ${moon.ageDays.toFixed(1)} d)</dd>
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

      const rowsHtml = vault.targets.map(item => `
        <tr>
          <td class="mono nowrap"><strong>${escapeHtml(item.id.toUpperCase())}</strong></td>
          <td>
            <strong>${escapeHtml(item.name)}</strong>
            ${item.notes ? `<div class="status-line">${escapeHtml(item.notes)}</div>` : ''}
          </td>
          <td>${escapeHtml(item.object_type || 'UNKNOWN')}</td>
          <td class="mono nowrap">${escapeHtml(item.ra || 'UNKNOWN')}</td>
          <td class="mono nowrap">${escapeHtml(item.dec || 'UNKNOWN')}</td>
          <td class="mono num">${item.magnitude != null ? escapeHtml(item.magnitude) : 'UNKNOWN'}</td>
          <td class="nowrap">
            <button type="button" class="btn btn-small plan-target-btn" data-tid="${escapeHtml(item.id)}">${escapeHtml(t('btn_plan'))}</button>
            <button type="button" class="btn btn-small export-target-btn" data-tid="${escapeHtml(item.id)}">.md</button>
          </td>
        </tr>
      `).join('');

      container.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>${escapeHtml(t('th_name_notes'))}</th>
                <th>${escapeHtml(t('th_type'))}</th>
                <th>RA (J2000)</th>
                <th>Dec (J2000)</th>
                <th class="num">Mag</th>
                <th>${escapeHtml(t('th_actions'))}</th>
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
            object_type: type || t('default_obj_type'),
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

        let samplingNote = t('sampling_balanced');
        if (scale < 0.7) {
          samplingNote = t('sampling_over');
        } else if (scale > 2.5) {
          samplingNote = t('sampling_under');
        }

        const fRatioRef = t('opt_fratio_ref').replace('{D}', D).replace('{f}', f);
        const fovRef = t('opt_fov_ref').replace('{w}', m.sensorWidthMm).replace('{h}', m.sensorHeightMm);
        const dawesRef = t('opt_dawes_ref').replace('{r}', m.rayleighArcsec);

        resultsContainer.innerHTML = `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('th_opt_param'))}</th>
                  <th class="num">${escapeHtml(t('th_calc_val'))}</th>
                  <th>${escapeHtml(t('th_ref_notes'))}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${escapeHtml(t('opt_fratio'))}</td>
                  <td class="mono num">f/${m.focalRatio}</td>
                  <td>${escapeHtml(fRatioRef)}</td>
                </tr>
                <tr>
                  <td>${escapeHtml(t('opt_scale'))}</td>
                  <td class="mono num">${m.imageScaleArcsec} "/px</td>
                  <td>206.265 × p / f</td>
                </tr>
                <tr>
                  <td>${escapeHtml(t('opt_fov'))}</td>
                  <td class="mono num">${m.fovXArcmin}′ × ${m.fovYArcmin}′</td>
                  <td>${escapeHtml(fovRef)}</td>
                </tr>
                <tr>
                  <td>${t('opt_dawes')}</td>
                  <td class="mono num">${m.dawesLimitArcsec}"</td>
                  <td>${escapeHtml(dawesRef)}</td>
                </tr>
                <tr>
                  <td>${escapeHtml(t('opt_grasp'))}</td>
                  <td class="mono num">${m.lightGrasp}×</td>
                  <td>${escapeHtml(t('opt_grasp_ref'))}</td>
                </tr>
                <tr>
                  <td>${escapeHtml(t('opt_nyquist'))}</td>
                  <td class="mono num">${(scale * 2.5).toFixed(1)}" FWHM</td>
                  <td>${escapeHtml(t('opt_nyquist_ref'))}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="verdict-note"><strong>${escapeHtml(t('sampling_diag_label'))}</strong> ${escapeHtml(samplingNote)}</p>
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
          if (statusEl) statusEl.textContent = `${t('editor_loaded')}${sess.id}.md`;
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
            statusEl.textContent = `${t('editor_saved')} (${AstroCalc.formatTime24(new Date())})`;
          }
        });

        downloadBtn.addEventListener('click', () => {
          const sess = vault.sessions.find(s => s.id === editorSessionSelect.value);
          if (sess) downloadFile(`${sess.id}.md`, editorTextarea.value);
        });
      }

      loadEditorContent();
    }

    onLangChangeCallbacks.push(() => {
      renderJournal();
      renderPlanner();
      renderTargets();
      renderOpticalCalc();
      renderEditor();
    });

    // Carga inicial
    renderJournal();
    renderPlanner();
    renderTargets();
    renderOpticalCalc();
    renderEditor();
  });
})();
