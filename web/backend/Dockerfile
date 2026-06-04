# ──────────────────────────────────────────────────────────────────
#  Dockerfile — Backend GestionBarber (FastAPI + Python)
# ──────────────────────────────────────────────────────────────────

FROM python:3.11-slim

# Evitar buffers de salida y ficheros .pyc innecesarios
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Instalar dependencias del sistema (necesarias para pymysql / bcrypt)
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    default-libmysqlclient-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copiar solo requirements primero (mejor cache de capas)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiar el resto del código
COPY . .

# Puerto que expone FastAPI
EXPOSE 8000

# Arrancar con uvicorn (sin --reload en producción/docker)
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
