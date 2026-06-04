# 💈 GestionBarber

Aplicación web completa para la gestión de una barbería/peluquería, desarrollada como Trabajo de Fin de Grado.

Permite a los clientes consultar servicios, reservar citas online y gestionar sus reservas. Los administradores disponen de un panel completo para gestionar empleados, horarios, reservas y usuarios. Incluye también una **app móvil Android** nativa con las mismas funcionalidades de cliente.

🌐 **Demo en producción:** [gestionbarber.rozadasnas.duckdns.org](https://gestionbarber.rozadasnas.duckdns.org)

---

## 🛠️ Stack tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| Frontend web | React + TypeScript + Vite | React 19, TS 5.9, Vite 7 |
| Backend API | FastAPI (Python) | FastAPI 0.115, Python 3.11 |
| Base de datos | MySQL | 8.0 |
| Proxy inverso | Nginx | Latest |
| Contenedores | Docker + Docker Compose | — |
| App móvil | Android nativo | APK incluida |

---

## 📁 Estructura del proyecto

```
GestionBarber/
├── web/
│   ├── frontend/          ← React 19 + TypeScript + Vite
│   └── backend/           ← FastAPI Python 3.11
├── app_movil/
│   ├── APK/               ← GestionBarber.apk (instalable)
│   └── src/               ← Código fuente Android
└── BASE DE DATOS/
    └── gestionbarber_estructura_limpia.sql
```

---

## ✨ Funcionalidades principales

### Cliente
- Consulta de servicios y precios
- Reserva de citas online (selección de servicio, empleado, fecha y hora)
- Gestión de reservas propias (ver, cancelar)
- Recuperación de contraseña por email
- Chatbot FAQ integrado

### Administrador
- Panel completo de gestión
- Administración de empleados y sus horarios semanales
- Gestión de reservas (confirmar, marcar como realizada, no presentado)
- Gestión de usuarios y servicios

---

## 🚀 Instalación y ejecución local

### Requisitos previos
- Python 3.11+
- Node.js 18+
- MySQL 8.0
- Docker (opcional, para despliegue completo)

### Backend

```bash
cd web/backend
pip install -r requirements.txt
cp .env.example .env        # Edita .env con tus credenciales
uvicorn main:app --reload --port 8000
```

API disponible en `http://localhost:8000`  
Documentación Swagger en `http://localhost:8000/docs`

### Frontend

```bash
cd web/frontend
npm install
cp .env.example .env        # Edita VITE_API_URL si es necesario
npm run dev
```

Disponible en `http://localhost:5173`

### Base de datos

```bash
mysql -u root -p gestionbarber < "BASE DE DATOS/base de datos/gestionbarber_estructura_limpia.sql"
```

---

## 📱 App móvil Android

El APK listo para instalar está en `app_movil/APK/GestionBarber.apk`.  
Permite a los clientes consultar servicios, reservar citas y gestionar sus reservas desde el móvil.

---

## 🔒 Seguridad

- Autenticación mediante **JWT (HS256)**
- Contraseñas hasheadas con **bcrypt**
- 3 roles de usuario: `cliente`, `empleado`, `admin`
- Sanitización XSS en todos los inputs
- Rate limiting en endpoints de autenticación (60 req/60s por IP)
- Headers HTTP de seguridad (CSP, X-Frame-Options, X-XSS-Protection)

---

## 🐳 Despliegue con Docker

```bash
docker compose up --build -d
```

El `docker-compose.yml` levanta frontend, backend y MySQL en contenedores separados con Nginx como proxy inverso.

---

## 📄 Licencia

Proyecto académico — Trabajo de Fin de Grado.  
Autor: **Luis Jardón Piquero**
