# sky-notebook

Cuaderno científico y bitácora de campo para registrar la historia completa de una observación astronómica: intención, cielo, instrumentación, eventos, archivos, mediciones, narrativa y conclusiones.

`sky-notebook` almacena los registros en texto plano (Markdown con frontmatter YAML), versionables con Git y sin dependencia de bases de datos propietarias. Para búsquedas rápidas utiliza un índice local reconstruible en SQLite FTS5.

- **Sitio estático (GitHub Pages):** [https://lorenhey.github.io/sky-notebook/](https://lorenhey.github.io/sky-notebook/)
- **Licencia:** [Public Domain — CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) ([`LICENSE`](LICENSE))

---

## Interfaz web (GitHub Pages y servidor local)

La aplicación cliente (`index.html`, `css/style.css`, `js/*.js`) funciona sin backend ni CDNs externos (HTML, CSS y JS escritos a mano) e incluye:

- **Diario de observación:** tabla de sesiones registradas, metadatos del registro, narrativa en Markdown, notas rápidas con marca temporal UTC, cronología de eventos, mediciones, referencias a archivos FITS, creación de sesiones nuevas y exportación directa a `.md`.
- **Planificador Alt-Az:** trayectoria nocturna (18:00 a 06:00, formato 24 h) en carta SVG técnica con cursor interactivo, masa de aire según Rozenberg (1966), máximo nocturno, culminación teórica, ventana óptima (`a >= 30°`, `X <= 2,0`) y fase lunar estimada para la fecha seleccionada.
- **Catálogo de objetivos:** tabla con coordenadas ecuatoriales J2000, magnitud y notas de observación, exportación `.md` y alta de objetivos nuevos.
- **Cálculo óptico:** relación focal, escala de placa (`s = 206,265 * p / f`), límites de difracción de Dawes (`116 / D`) y Rayleigh (`138 / D`), campo visual (FOV), capacidad colectora y diagnóstico de muestreo de Nyquist.
- **Editor Markdown + YAML:** edición directa del archivo de sesión con vista previa en vivo, persistencia en `localStorage` y descarga a `.md`.
- **Referencia y CLI:** resumen de relaciones físicas empleadas y comandos de la herramienta de línea de comandos en Python.
- **Apariencia:** selector de tema **Sistema / Oscuro / Claro** (por defecto **Sistema**, en blanco y negro clásicos) más conmutador independiente de **Luz roja de campo** (`Shift+R`) para preservar la adaptación a la oscuridad junto al telescopio.

La interfaz local servida por FastAPI (`sky-notebook ui`) comparte el mismo diseño sin dependencias de CDN externas y lee directamente el vault Markdown/YAML en disco.

---

## Trenes ópticos de referencia

| Instrumento | Apertura D | Distancia focal f | Relación focal | Sensor | Escala de placa | FOV |
|---|---:|---:|---:|---|---:|---:|
| Askar 80PHQ | 80 mm | 600 mm | f/7.50 | ZWO ASI2600MM (3,76 µm) | 1,29 "/px | 134,6′ × 90,0′ |
| Sky-Watcher Quattro 200P | 200 mm | 800 mm | f/4.00 | QHY268M BSI (3,76 µm) | 0,97 "/px | 101,5′ × 68,0′ |
| Celestron EdgeHD 11" + 0.7× | 280 mm | 1960 mm | f/7.00 | ZWO ASI6200MM (3,76 µm) | 0,40 "/px | 63,1′ × 42,1′ |

---

## Instalación y CLI en Python

Requiere Python 3.10 o superior:

```bash
uv pip install -e .
```

### Comandos principales (`sky-notebook`)

```bash
# Inicializar el vault en el directorio actual
sky-notebook init

# Crear un objetivo de observación
sky-notebook new-target m31 "Andromeda Galaxy" --ra "00h42m44.3s" --dec "+41d16m09s"

# Iniciar una sesión observacional
sky-notebook start-session sess-01 2026-09-11 --target m31

# Agregar notas con marca temporal UTC durante la noche
sky-notebook note sess-01 "Seeing irregular al comienzo; el guiado se estabilizó cerca de las 23:40."

# Cerrar la sesión
sky-notebook end-session sess-01 --outcome successful

# Buscar en el historial (SQLite FTS5)
sky-notebook search "guiado"

# Verificar y reconstruir índice del vault
sky-notebook doctor

# Levantar servidor web local sin conexión
sky-notebook ui --port 8000
```

---

## API en Python

```python
from pathlib import Path
from sky_notebook.vault import Vault

vault = Vault(Path.cwd())
session = vault.load_session("sess-01")

print(session.metadata.observing_night)
print(session.metadata.targets)
print(session.content)
```

---

## Pruebas

```bash
uv run pytest
```

---

## Licencia y dominio público

**Public Domain — CC0 1.0 Universal.**

Toda la obra original de este repositorio —código fuente en Python, pruebas, plantillas y hojas de estilo de la interfaz web local, sitio estático de GitHub Pages (`index.html`, `css/`, `js/`), registros de ejemplo y documentación— se dedica al dominio público mediante **CC0 1.0 Universal** (`CC0-1.0`). Consultá el texto legal íntegro en [`LICENSE`](LICENSE) o en [https://creativecommons.org/publicdomain/zero/1.0/](https://creativecommons.org/publicdomain/zero/1.0/).

El sitio estático y la interfaz web local no incluyen librerías, fuentes ni scripts de terceros embebidos o por CDN. Las dependencias externas de Python declaradas en [`pyproject.toml`](pyproject.toml) (`astropy`, `fastapi`, `jinja2`, `pydantic`, `python-frontmatter`, `typer`, `uvicorn`, más `pytest`, `pytest-cov` y `hatchling` para pruebas/empaquetado) se instalan por separado y conservan sus licencias originales.
