# sky-notebook

[Español](#español) · [English](#english)

---

## Español

Herramienta local en Python para registrar observaciones astronómicas en archivos de texto plano (Markdown con frontmatter YAML), con índice de búsqueda en SQLite FTS5, CLI e interfaz web local con FastAPI.

### Requisitos

- Python 3.10 o superior

### Instalación

```bash
uv pip install -e .
```

### Uso (CLI)

```bash
sky-notebook init
sky-notebook new-target m31 "Andromeda Galaxy" --ra "00h42m44.3s" --dec "+41d16m09s"
sky-notebook start-session sess-01 2022-09-11 --target m31
sky-notebook note sess-01 "Seeing irregular al inicio; guiado estable desde 23:40."
sky-notebook end-session sess-01 --outcome successful
sky-notebook search "guiado"
sky-notebook doctor
sky-notebook ui --port 8000
```

### Estructura del vault

Al ejecutar `sky-notebook init`, se crean los siguientes directorios:

- `targets/`: fichas de objetos celestes (`*.md`)
- `sessions/`: registros de sesiones de observación (`*.md`)
- `projects/`: proyectos de observación (`*.md`)
- `sites/`: sitios de observación (`*.md`)
- `rigs/`: configuraciones de equipo (`*.md`)
- `attachments/`: archivos adjuntos
- `.sky-notebook/index.db`: índice SQLite FTS5 reconstruible

### Uso desde Python

```python
from pathlib import Path
from sky_notebook.vault import Vault

vault = Vault(Path.cwd())
session = vault.load_session("sess-01")
print(session.metadata.observing_night, session.metadata.targets)
```

### Pruebas

```bash
pytest
```

### Licencia

Obra propia dedicada al dominio público bajo [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (ver [LICENSE](LICENSE)). Las dependencias externas listadas en `pyproject.toml` mantienen sus licencias originales.

---

## English

Local Python tool for recording astronomical observations in plain-text files (Markdown with YAML frontmatter), featuring a rebuildable SQLite FTS5 search index, CLI, and local FastAPI web viewer.

### Requirements

- Python 3.10 or higher

### Installation

```bash
uv pip install -e .
```

### Usage (CLI)

```bash
sky-notebook init
sky-notebook new-target m31 "Andromeda Galaxy" --ra "00h42m44.3s" --dec "+41d16m09s"
sky-notebook start-session sess-01 2022-09-11 --target m31
sky-notebook note sess-01 "Irregular seeing at start; guiding stable from 23:40."
sky-notebook end-session sess-01 --outcome successful
sky-notebook search "guiding"
sky-notebook doctor
sky-notebook ui --port 8000
```

### Vault structure

Running `sky-notebook init` creates the following directories:

- `targets/`: celestial target records (`*.md`)
- `sessions/`: observing session logs (`*.md`)
- `projects/`: observing projects (`*.md`)
- `sites/`: observing sites (`*.md`)
- `rigs/`: equipment configurations (`*.md`)
- `attachments/`: attached files
- `.sky-notebook/index.db`: rebuildable SQLite FTS5 index

### Python usage

```python
from pathlib import Path
from sky_notebook.vault import Vault

vault = Vault(Path.cwd())
session = vault.load_session("sess-01")
print(session.metadata.observing_night, session.metadata.targets)
```

### Tests

```bash
pytest
```

### License

Original work dedicated to the public domain under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (see [LICENSE](LICENSE)). External dependencies listed in `pyproject.toml` retain their original licenses.
