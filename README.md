# Taels

## API-Dokumentation im dunklen Gold-Look

Die Swagger-Doku unter `/docs` verwendet ein eigenes Farbschema (dunkles Navy `#0A0E1A` mit Gold-Akzenten `#F7D774` / `#E8B93E`). Die „Try it out"-Buttons sind ausgeblendet.

### Einbindung

```python
from fastapi import FastAPI
from docs_override import setup_custom_docs

app = FastAPI(title="Taels API")
setup_custom_docs(app)  # ersetzt die Standard-Doku unter /docs
```

### Dateien

- `static/docs.html` – eigene Docs-Seite (lädt Swagger UI + Custom-CSS, blendet Test-Buttons aus)
- `static/swagger-custom.css` – Farbschema und Styling
- `docs_override.py` – FastAPI-Helfer zum Mounten der Seite
