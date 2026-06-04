from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from routers.auth import router as auth_router
from routers.usuarios import router as usuarios_router
from routers.servicios import router as servicios_router
from routers.empleados import router as empleados_router
from routers.reservas import router as reservas_router
from routers.disponibilidad import router as disponibilidad_router
from routers.citas import router as citas_router
from routers.chatbot import router as chatbot_router
from routers.admin import router as admin_router
from core.database import engine, Base
from core.sanitize import strip_xss
import models.usuario, models.empleado, models.servicio, models.reserva
import os, json, re

# ── Crear tablas automáticamente ─────────────────────────────
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="GestionBarber API",
    version="1.0.0",
    # Ocultar docs en producción (opcional)
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS — solo orígenes permitidos ──────────────────────────
_extra = [o.strip() for o in os.getenv("ALLOWED_ORIGINS","").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
        "https://gestionbarber.rozadasnas.duckdns.org",
        *_extra,
    ],
    allow_credentials=True,
    allow_methods=["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
    allow_headers=["Authorization","Content-Type","Accept"],
)

# ── Middleware: Security Headers ──────────────────────────────
@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"]  = "nosniff"
    response.headers["X-Frame-Options"]          = "DENY"
    response.headers["X-XSS-Protection"]         = "1; mode=block"
    response.headers["Referrer-Policy"]          = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"]       = "geolocation=(), microphone=(), camera=()"
    response.headers["Content-Security-Policy"]  = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data: https:; "
        "connect-src 'self' https://gestionbarber.rozadasnas.duckdns.org;"
    )
    # Eliminar headers que revelan info del servidor
    response.headers["Server"] = ""
    if "X-Powered-By" in response.headers:
        del response.headers["X-Powered-By"]
    return response

# ── Middleware: Sanitización XSS en body JSON ─────────────────
@app.middleware("http")
async def sanitize_inputs(request: Request, call_next):
    content_type = request.headers.get("content-type", "")
    if "application/json" in content_type and request.method in ("POST","PUT","PATCH"):
        try:
            body_bytes = await request.body()
            if body_bytes:
                data = json.loads(body_bytes)
                # Sanitizar strings recursivamente
                data = _sanitize_recursive(data)
                # Reinyectar body limpio
                import io
                clean = json.dumps(data, ensure_ascii=False).encode("utf-8")
                request._body = clean
        except Exception:
            pass  # Si falla el parse lo deja pasar (Pydantic lo rechazará)
    return await call_next(request)

def _sanitize_recursive(obj):
    if isinstance(obj, str):
        return strip_xss(obj)
    if isinstance(obj, dict):
        return {k: _sanitize_recursive(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_sanitize_recursive(i) for i in obj]
    return obj

# ── Middleware: Rate limiting básico (anti-brute-force) ───────
from collections import defaultdict
import time as _time

_rate_store: dict = defaultdict(list)
RATE_LIMIT = 60      # max peticiones
RATE_WINDOW = 60     # en segundos

@app.middleware("http")
async def rate_limit(request: Request, call_next):
    # Solo limitar endpoints de auth
    if request.url.path.startswith("/auth/"):
        ip = request.client.host if request.client else "unknown"
        now = _time.time()
        _rate_store[ip] = [t for t in _rate_store[ip] if now - t < RATE_WINDOW]
        if len(_rate_store[ip]) >= RATE_LIMIT:
            return JSONResponse(
                status_code=429,
                content={"detail": "Demasiadas peticiones. Espera un momento."}
            )
        _rate_store[ip].append(now)
    return await call_next(request)

# ── Routers ───────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(usuarios_router)
app.include_router(servicios_router)
app.include_router(empleados_router)
app.include_router(reservas_router)
app.include_router(disponibilidad_router)
app.include_router(citas_router)
app.include_router(chatbot_router)
app.include_router(admin_router)

@app.get("/")
def root():
    return {"message": "GestionBarber API activa", "version": "1.0.0"}
