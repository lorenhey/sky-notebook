/**
 * sky-notebook - VaultStore
 * Persistencia local en navegador (localStorage), conjunto de datos de ejemplo
 * no confidenciales y serializador Markdown + YAML frontmatter.
 */

const VaultStore = (() => {
  const STORAGE_KEY = 'sky_notebook_vault_v3';

  const DEFAULT_TARGETS = [
    {
      id: 'm31',
      name: 'Galaxia de Andrómeda',
      aliases: ['NGC 224', 'M31', 'Messier 31'],
      object_type: 'Galaxia espiral',
      ra: '00h42m44.3s',
      dec: '+41d16m09s',
      epoch: 'J2000',
      is_moving: false,
      magnitude: 3.44,
      notes: 'Galaxia espiral cercana; responde bien a LRGB de banda ancha con tomas cortas complementarias para evitar saturar el núcleo.'
    },
    {
      id: 'm42',
      name: 'Gran Nebulosa de Orión',
      aliases: ['NGC 1976', 'M42', 'Trapecio'],
      object_type: 'Nebulosa de emisión / reflexión',
      ra: '05h35m17.3s',
      dec: '-05d23m28s',
      epoch: 'J2000',
      is_moving: false,
      magnitude: 4.0,
      notes: 'Región H II brillante; requiere exposiciones combinadas (p. ej. 30 s + 180 s) para resolver el Trapecio sin perder las nebulosidades externas.'
    },
    {
      id: 'ngc3372',
      name: 'Nebulosa de Carina (Eta Carinae)',
      aliases: ['NGC 3372', 'Caldwell 92'],
      object_type: 'Región H II',
      ra: '10h45m08.5s',
      dec: '-59d52m04s',
      epoch: 'J2000',
      is_moving: false,
      magnitude: 3.0,
      notes: 'Objeto austral extenso de gran brillo superficial en H-alfa y [O III]; incluye la Nebulosa de la Cerradura y el sistema Eta Carinae.'
    },
    {
      id: 'ngc5139',
      name: 'Omega Centauri',
      aliases: ['NGC 5139', 'Caldwell 80', 'ω Cen'],
      object_type: 'Cúmulo globular',
      ra: '13h26m47.0s',
      dec: '-47d28m51s',
      epoch: 'J2000',
      is_moving: false,
      magnitude: 3.9,
      notes: 'Cúmulo globular austral de gran diámetro aparente (~36′); útil como campo de prueba de colimación, enfoque y seeing.'
    },
    {
      id: 'm45',
      name: 'Pléyades',
      aliases: ['M45', 'Melotte 22'],
      object_type: 'Cúmulo abierto / nebulosa de reflexión',
      ra: '03h47m24.0s',
      dec: '+24d07m00s',
      epoch: 'J2000',
      is_moving: false,
      magnitude: 1.6,
      notes: 'Cúmulo joven con nebulosidad azul de reflexión alrededor de Mérope y Maya; sensible a halos de filtros y transparencia atmosférica.'
    },
    {
      id: 'm104',
      name: 'Galaxia del Sombrero',
      aliases: ['NGC 4594', 'M104'],
      object_type: 'Galaxia espiral',
      ra: '12h39m59.4s',
      dec: '-11d37m23s',
      epoch: 'J2000',
      is_moving: false,
      magnitude: 8.0,
      notes: 'Banda ecuatorial de polvo bien definida; requiere buena resolución angular (f ≥ 800 mm) y seeing estable.'
    },
    {
      id: 'ngc2070',
      name: 'Nebulosa de la Tarántula',
      aliases: ['NGC 2070', '30 Doradus', 'Caldwell 103'],
      object_type: 'Región H II (Gran Nube de Magallanes)',
      ra: '05h38m38.0s',
      dec: '-69d05m42s',
      epoch: 'J2000',
      is_moving: false,
      magnitude: 8.0,
      notes: 'Región de formación estelar intensa en la Gran Nube de Magallanes, circumpolar desde latitudes australes medias.'
    }
  ];

  const DEFAULT_SITES = [
    {
      id: 'casleo',
      name: 'Complejo Astronómico El Leoncito (CASLEO)',
      latitude: -31.7986,
      longitude: -69.2956,
      altitude: 2552,
      timezone: 'UTC-03:00',
      bortle: 1,
      sqm: 21.9,
      region: 'San Juan, Argentina'
    },
    {
      id: 'bosque_alegre',
      name: 'Estación Astrofísica de Bosque Alegre (EABA)',
      latitude: -31.5983,
      longitude: -64.5497,
      altitude: 1250,
      timezone: 'UTC-03:00',
      bortle: 3,
      sqm: 21.3,
      region: 'Córdoba, Argentina'
    },
    {
      id: 'estacion_pampeana',
      name: 'Estación Rural Pampeana (sitio de ejemplo)',
      latitude: -35.1667,
      longitude: -58.2333,
      altitude: 22,
      timezone: 'UTC-03:00',
      bortle: 4,
      sqm: 20.5,
      region: 'Buenos Aires, Argentina'
    },
    {
      id: 'atacama',
      name: 'San Pedro de Atacama',
      latitude: -22.9087,
      longitude: -68.1997,
      altitude: 2400,
      timezone: 'UTC-03:00',
      bortle: 1,
      sqm: 22.0,
      region: 'Antofagasta, Chile'
    }
  ];

  const DEFAULT_RIGS = [
    {
      id: 'rig_triplet80',
      name: 'Askar 80PHQ (80 mm f/7.5) + ASI2600MM',
      aperture_mm: 80,
      focal_length_mm: 600,
      f_ratio: 7.5,
      camera: 'ZWO ASI2600MM Pro (APS-C monocroma)',
      pixel_pitch_um: 3.76,
      sensor_res: '6248 × 4176',
      sensor_width_px: 6248,
      sensor_height_px: 4176,
      filters: ['L', 'R', 'G', 'B', 'H-alfa 3 nm', 'O III 3 nm', 'S II 3 nm'],
      mount: 'ZWO AM5',
      guiding: 'OAG-L + ASI174MM Mini'
    },
    {
      id: 'rig_newtonian200',
      name: 'Sky-Watcher Quattro 200P (200 mm f/4) + QHY268M',
      aperture_mm: 200,
      focal_length_mm: 800,
      f_ratio: 4.0,
      camera: 'QHY268M BSI (APS-C monocroma)',
      pixel_pitch_um: 3.76,
      sensor_res: '6280 × 4210',
      sensor_width_px: 6280,
      sensor_height_px: 4210,
      filters: ['LRGB', 'H-alfa / O III / S II 5 nm'],
      mount: 'Sky-Watcher EQ6-R Pro',
      guiding: 'Tubo guía 60 mm + QHY5III462C'
    },
    {
      id: 'rig_sct11',
      name: 'Celestron EdgeHD 11" + Reductor 0.7× + ASI6200MM',
      aperture_mm: 280,
      focal_length_mm: 1960,
      f_ratio: 7.0,
      camera: 'ZWO ASI6200MM Pro (Full Frame)',
      pixel_pitch_um: 3.76,
      sensor_res: '9576 × 6388',
      sensor_width_px: 9576,
      sensor_height_px: 6388,
      filters: ['LRGB', 'H-alfa 3 nm'],
      mount: 'iOptron CEM70',
      guiding: 'Off-Axis Guider'
    }
  ];

  const DEFAULT_SESSIONS = [
    {
      id: 'sess-01',
      observing_night: '2026-09-11',
      start_time: '2026-09-11T23:15:00Z',
      end_time: '2026-09-12T04:45:00Z',
      timezone: 'UTC-03:00',
      outcome: 'successful',
      project: 'Relevamiento LRGB de galaxias espirales',
      targets: ['m31'],
      site: 'bosque_alegre',
      rig: 'rig_triplet80',
      seeing_arcsec: 1.8,
      sqm_measured: 21.35,
      temperature_c: 8.5,
      humidity_pct: 54,
      events: [
        {
          timestamp: '2026-09-11T23:15:00Z',
          event_type: 'setup',
          content: 'Alineación polar y enfoque inicial con máscara de Bahtinov.',
          provenance: 'manual'
        },
        {
          timestamp: '2026-09-11T23:45:00Z',
          event_type: 'focus_run',
          content: 'Autoenfoque con curva en V; HFR final de 1,42 px en filtro L.',
          provenance: 'imported'
        },
        {
          timestamp: '2026-09-12T01:20:00Z',
          event_type: 'meridian_flip',
          content: 'Cambio de meridiano completado en 3,5 min; guiado estable (RMS 0,45").',
          provenance: 'imported'
        },
        {
          timestamp: '2026-09-12T04:30:00Z',
          event_type: 'calibration_frames',
          content: 'Captura de 30 darks (−10 °C, 180 s) y 50 bias para calibración.',
          provenance: 'manual'
        }
      ],
      files: [
        { path: 'lights/m31/Light_M31_180s_L_001.fits', type: 'FITS', size_bytes: 52428800 },
        { path: 'lights/m31/Light_M31_180s_R_001.fits', type: 'FITS', size_bytes: 52428800 },
        { path: 'lights/m31/Light_M31_180s_G_001.fits', type: 'FITS', size_bytes: 52428800 },
        { path: 'lights/m31/Light_M31_180s_B_001.fits', type: 'FITS', size_bytes: 52428800 }
      ],
      measurements: [
        { quantity: 'Integración útil total', value: 3.3, unit: 'h', method: 'stack_sum' },
        { quantity: 'RMS medio de guiado', value: 0.48, unit: 'arcsec', uncertainty: 0.05, method: 'phd2_log' },
        { quantity: 'FWHM mediana', value: 2.1, unit: 'arcsec', uncertainty: 0.2, method: 'astap_analysis' }
      ],
      markdown_narrative: `# Sesión sess-01 — M31 (Galaxia de Andrómeda)

Sesión de ejemplo en banda ancha LRGB desde Estación Astrofísica de Bosque Alegre.

## Condiciones de cielo
Noche despejada con viento calmo (< 5 km/h). El seeing comenzó alrededor de 2,2" y descendió a ~1,7" pasada la medianoche al estabilizarse la temperatura.

## Adquisición realizada
- **L**: 30 × 180 s (Gain 100, Offset 30, T = −10 °C)
- **R**: 12 × 180 s
- **G**: 12 × 180 s
- **B**: 12 × 180 s
- **Integración útil**: 3,3 h (se descartaron 4 tomas previas al flip por ráfagas leves).

## Conclusiones y seguimiento
El guiado en AM5 se sostuvo por debajo de 0,5" RMS durante toda la ventana. Queda pendiente sumar exposiciones cortas de 30 s en L para el núcleo y H-alfa para regiones H II.`
    },
    {
      id: 'sess-02',
      observing_night: '2026-10-18',
      start_time: '2026-10-18T22:30:00Z',
      end_time: '2026-10-19T05:00:00Z',
      timezone: 'UTC-03:00',
      outcome: 'successful',
      project: 'Campaña austral en banda estrecha',
      targets: ['ngc3372'],
      site: 'casleo',
      rig: 'rig_newtonian200',
      seeing_arcsec: 1.2,
      sqm_measured: 21.92,
      temperature_c: 4.2,
      humidity_pct: 28,
      events: [
        {
          timestamp: '2026-10-18T22:30:00Z',
          event_type: 'collimation',
          content: 'Verificación de colimación del newtoniano f/4 con láser barlowed y cheshire.',
          provenance: 'manual'
        },
        {
          timestamp: '2026-10-18T23:10:00Z',
          event_type: 'narrowband_run',
          content: 'Inicio de secuencia H-alfa 3 nm (tomas de 300 s).',
          provenance: 'imported'
        },
        {
          timestamp: '2026-10-19T04:40:00Z',
          event_type: 'flat_frames',
          content: 'Captura de 25 flats por filtro con panel difusor antes del crepúsculo.',
          provenance: 'manual'
        }
      ],
      files: [
        { path: 'lights/ngc3372/Light_Carina_300s_Ha_001.fits', type: 'FITS', size_bytes: 52428800 },
        { path: 'lights/ngc3372/Light_Carina_300s_OIII_001.fits', type: 'FITS', size_bytes: 52428800 }
      ],
      measurements: [
        { quantity: 'Integración útil total', value: 5.2, unit: 'h', method: 'stack_sum' },
        { quantity: 'FWHM mediana', value: 1.45, unit: 'arcsec', uncertainty: 0.1, method: 'astap_analysis' }
      ],
      markdown_narrative: `# Sesión sess-02 — NGC 3372 (Nebulosa de Carina)

Observación de ejemplo en banda estrecha desde cielo oscuro de montaña (CASLEO).

## Condiciones
SQM medido de 21,92 mag/arcsec² (Bortle 1), humedad relativa del 28 % y seeing en torno a 1,2".

## Adquisición realizada
- **H-alfa 3 nm**: 40 × 300 s
- **O III 3 nm**: 22 × 300 s
- Reenfoque disparado cada ΔT = 1,0 °C.

## Conclusiones
Buena definición en los filamentos de la Nebulosa de la Cerradura. En la próxima noche conviene añadir canal S II 3 nm para composición bicolor/tricolor y evaluar una secuencia corta sobre Eta Carinae.`
    },
    {
      id: 'sess-03',
      observing_night: '2026-10-19',
      start_time: '2026-10-19T23:00:00Z',
      end_time: '2026-10-20T02:30:00Z',
      timezone: 'UTC-03:00',
      outcome: 'partial',
      project: 'Pruebas de rango dinámico en M42',
      targets: ['m42'],
      site: 'estacion_pampeana',
      rig: 'rig_triplet80',
      seeing_arcsec: 2.6,
      sqm_measured: 20.38,
      temperature_c: 15.1,
      humidity_pct: 78,
      events: [
        {
          timestamp: '2026-10-19T23:00:00Z',
          event_type: 'setup',
          content: 'Armado de trípode y nivelación en sitio rural suburbano.',
          provenance: 'manual'
        },
        {
          timestamp: '2026-10-20T01:45:00Z',
          event_type: 'cloud_interruption',
          content: 'Ingreso de cirros altos desde el suroeste; el guiado subió a 1,8" RMS.',
          provenance: 'manual'
        },
        {
          timestamp: '2026-10-20T02:30:00Z',
          event_type: 'session_abort',
          content: 'Condensación en la lente frontal por rocío; se interrumpe la captura.',
          provenance: 'manual'
        }
      ],
      files: [
        { path: 'lights/m42/Light_M42_30s_L_001.fits', type: 'FITS', size_bytes: 52428800 },
        { path: 'lights/m42/Light_M42_180s_L_001.fits', type: 'FITS', size_bytes: 52428800 }
      ],
      measurements: [
        { quantity: 'Integración útil total', value: 1.8, unit: 'h', method: 'subframe_selector' }
      ],
      markdown_narrative: `# Sesión sess-03 — M42 (Núcleo y rango dinámico)

Sesión parcial de ejemplo bajo cielo rural-suburbano con humedad elevada.

## Incidencias
Planeado: 4,0 h combinadas (30 s + 180 s). Real: 1,8 h útiles. A las 01:45 ingresaron cirros altos y la humedad trepó al 78 %, produciendo empañamiento en el objetivo por operar sin cinta calefactora.

## Para la próxima vez
Conectar la cinta calefactora (dew heater) regulada por PWM desde el inicio de la sesión siempre que la temperatura ambiente quede a menos de 3 °C del punto de rocío.`
    }
  ];

  function cloneDefaults() {
    return JSON.parse(JSON.stringify({
      sessions: DEFAULT_SESSIONS,
      targets: DEFAULT_TARGETS,
      sites: DEFAULT_SITES,
      rigs: DEFAULT_RIGS,
      version: '2.0.0'
    }));
  }

  function loadVault() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.sessions) && Array.isArray(parsed.targets)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('No se pudo leer el almacenamiento local:', e);
    }
    const vault = cloneDefaults();
    saveVault(vault);
    return vault;
  }

  function saveVault(vault) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(vault));
    } catch (e) {
      console.error('No se pudo guardar en almacenamiento local:', e);
    }
  }

  function resetVault() {
    localStorage.removeItem(STORAGE_KEY);
    return loadVault();
  }

  function sessionToMarkdown(session) {
    const yamlHeader = [
      '---',
      `id: "${session.id}"`,
      `type: "session"`,
      `observing_night: "${session.observing_night}"`,
      `start_time: "${session.start_time}"`,
      session.end_time ? `end_time: "${session.end_time}"` : 'end_time: null',
      `timezone: "${session.timezone || 'UTC-03:00'}"`,
      session.project ? `project: "${session.project}"` : 'project: null',
      `outcome: "${session.outcome || 'in_progress'}"`,
      `site: "${session.site || 'casleo'}"`,
      `rig: "${session.rig || 'rig_triplet80'}"`,
      `targets: [${(session.targets || []).map(t => `"${t}"`).join(', ')}]`,
      `created_at: "${session.created_at || session.start_time || new Date().toISOString()}"`,
      `updated_at: "${new Date().toISOString()}"`,
      '---',
      ''
    ].join('\n');

    return yamlHeader + (session.markdown_narrative || `# Sesión ${session.id}\n\nSin notas registradas.`);
  }

  function targetToMarkdown(target) {
    const yamlHeader = [
      '---',
      `id: "${target.id}"`,
      `type: "target"`,
      `name: "${target.name}"`,
      `aliases: [${(target.aliases || []).map(a => `"${a}"`).join(', ')}]`,
      `object_type: "${target.object_type || 'Objeto celeste'}"`,
      `ra: "${target.ra || '00h00m00s'}"`,
      `dec: "${target.dec || '+00d00m00s'}"`,
      `epoch: "${target.epoch || 'J2000'}"`,
      `is_moving: ${target.is_moving ? 'true' : 'false'}`,
      `created_at: "${target.created_at || new Date().toISOString()}"`,
      `updated_at: "${new Date().toISOString()}"`,
      '---',
      ''
    ].join('\n');

    return yamlHeader + (target.notes ? `# ${target.name}\n\n${target.notes}` : `# ${target.name}\n\nSin notas registradas.`);
  }

  return {
    loadVault,
    saveVault,
    resetVault,
    sessionToMarkdown,
    targetToMarkdown,
    DEFAULT_TARGETS,
    DEFAULT_SITES,
    DEFAULT_RIGS,
    DEFAULT_SESSIONS
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = VaultStore;
}
