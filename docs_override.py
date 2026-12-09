from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

STATIC_DIR = Path(__file__).parent / "static"


def setup_custom_docs(app: FastAPI, docs_url: str = "/docs") -> None:
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

    @app.get(docs_url, include_in_schema=False)
    async def custom_swagger_docs() -> HTMLResponse:
        return HTMLResponse((STATIC_DIR / "docs.html").read_text(encoding="utf-8"))
