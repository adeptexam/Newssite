"""Development entrypoint for the Flask + Swagger backend."""

from app import create_app
from app.config import load_settings

settings = load_settings()
app = create_app(settings=settings)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=settings.port, debug=settings.debug)
