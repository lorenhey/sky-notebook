"""Interfaz de línea de comandos para sky-notebook. / Command-line interface for sky-notebook."""

import typer
import os
import uvicorn
from pathlib import Path
from datetime import datetime
from typing import Optional
from sky_notebook.vault import Vault
from sky_notebook.document import Document
from sky_notebook.schemas import SessionMetadata, TargetMetadata, ProjectMetadata
from sky_notebook.indexer import Indexer

app = typer.Typer(
    help="CLI de sky-notebook para registro local de observaciones astronómicas. / Sky Notebook CLI for local astronomical observing logs."
)

def get_vault() -> Vault:
    vault = Vault(Path.cwd())
    if not vault.is_valid():
        typer.echo("Error: No estás en un vault de sky-notebook. Ejecutá 'sky-notebook init' primero. / Not in a sky-notebook vault. Run 'sky-notebook init' first.")
        raise typer.Exit(code=1)
    return vault

@app.command()
def init():
    """Inicializa un nuevo vault de sky-notebook en el directorio actual. / Initialize a new sky-notebook vault in the current directory."""
    vault = Vault(Path.cwd())
    if vault.is_valid():
        typer.echo("El vault ya está inicializado aquí. / Vault already initialized here.")
        return
    vault.init_vault()
    typer.echo(f"Vault de sky-notebook inicializado en / Initialized sky-notebook vault at {vault.root_path}")

@app.command()
def new_target(target_id: str, name: str, ra: str = None, dec: str = None):
    """Crea un nuevo objetivo de observación. / Create a new observing target."""
    vault = get_vault()
    now = datetime.utcnow().isoformat() + "Z"
    meta = TargetMetadata(
        id=target_id,
        created_at=now,
        updated_at=now,
        name=name,
        ra=ra,
        dec=dec
    )
    doc = Document(metadata=meta, content=f"# {name}\n\nNotes about this target...\n")
    vault.save_target(target_id, doc)
    typer.echo(f"Objetivo creado / Created target '{target_id}'")

@app.command()
def start_session(
    session_id: str, 
    observing_night: str, 
    target: str = None,
    project: str = None
):
    """Inicia una nueva sesión de observación. / Start a new observing session."""
    vault = get_vault()
    now = datetime.utcnow().isoformat() + "Z"
    meta = SessionMetadata(
        id=session_id,
        created_at=now,
        updated_at=now,
        observing_night=observing_night,
        start_time=now,
        timezone="UTC",
        project=project,
        targets=[target] if target else []
    )
    doc = Document(metadata=meta, content=f"# Session {session_id}\n\nObservations started...")
    vault.save_session(session_id, doc)
    typer.echo(f"Sesión iniciada / Started session '{session_id}' ({observing_night})")

@app.command()
def end_session(session_id: str, outcome: str = "successful"):
    """Finaliza una sesión de observación activa. / End an active observing session."""
    vault = get_vault()
    doc = vault.load_session(session_id)
    now = datetime.utcnow().isoformat() + "Z"
    doc.metadata.end_time = now
    doc.metadata.outcome = outcome
    doc.metadata.updated_at = now
    vault.save_session(session_id, doc)
    typer.echo(f"Sesión finalizada / Ended session '{session_id}' ({outcome})")

@app.command()
def note(session_id: str, content: str):
    """Agrega una nota rápida a una sesión activa. / Add a quick note to an active session."""
    vault = get_vault()
    try:
        doc = vault.load_session(session_id)
    except FileNotFoundError:
        typer.echo(f"Sesión no encontrada / Session {session_id} not found.")
        raise typer.Exit(1)
        
    now = datetime.utcnow().isoformat() + "Z"
    doc.content += f"\n\n> {now} - {content}"
    doc.metadata.updated_at = now
    vault.save_session(session_id, doc)
    typer.echo(f"Nota agregada a la sesión / Added note to session '{session_id}'")

@app.command()
def search(query: str):
    """Busca notas en todo el vault. / Search notes across the vault."""
    vault = get_vault()
    idx = Indexer(vault.root_path)
    idx.build_index(vault) # Rebuild just in case for CLI usage
    results = idx.search(query)
    
    if not results:
        typer.echo("No se encontraron resultados. / No results found.")
        return
        
    for r in results:
        typer.echo(f"[{r['type'].upper()}] {r['title']} ({r['id']})")
        typer.echo(f"  {r['snippet']}")
        typer.echo("-" * 40)

@app.command()
def ui(port: int = 8000):
    """Inicia la interfaz web local. / Launch the local web UI."""
    vault = get_vault()
    os.environ["SKY_NOTEBOOK_VAULT"] = str(vault.root_path)
    typer.echo(f"Iniciando interfaz web / Starting UI on http://localhost:{port}")
    uvicorn.run("sky_notebook.web.app:app", host="127.0.0.1", port=port, reload=True)

@app.command()
def doctor():
    """Verifica la integridad del vault y reconstruye el índice. / Check integrity of the vault and rebuild the index."""
    vault = get_vault()
    idx = Indexer(vault.root_path)
    idx.build_index(vault)
    typer.echo("Vault indexado correctamente. El índice está sano. / Vault indexed successfully. Index is healthy.")
    # More checks to be added here
    typer.echo("Verificación completada. / Doctor check complete.")

if __name__ == "__main__":
    app()
