# GestionBarber — Documentación del Proyecto TFG
**Autor:** Luis Jardón Piquero  
**URL pública:** https://gestionbarber.rozadasnas.duckdns.org  
**Acceso admin:** admin@gestionbarber.com / admin123

---

## 1. Descripción general

GestionBarber es una aplicación web completa para la gestión de una barbería/peluquería. Permite a los clientes consultar servicios, reservar citas online y gestionar sus reservas. Los administradores disponen de un panel completo para gestionar empleados, horarios, reservas y usuarios.

El proyecto incluye también una **app móvil Android** (APK nativa) con las mismas funcionalidades de cliente.

---

## 2. Stack tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| Frontend web | React + TypeScript + Vite | React 19, TS 5.9, Vite 7 |
| Backend API | FastAPI (Python) | FastAPI 0.115, Python 3.11 |
| Base de datos | MySQL | 8.0 |
| Proxy inverso | Nginx | Latest |
| Contenedores | Docker + Docker Compose | — |
| App móvil | Android nativo | APK incluida |

---

## 3. Estructura del proyecto

```
tfg/
├── web/
│   ├── frontend/          ← React 19 + TypeScript + Vite
│   └── backend/           ← FastAPI Python 3.11
├── app_movil/
│   ├── APK/               ← GestionBarber.apk (instalable)
│   └── src/               ← Código fuente Android
├── scripts_db/
│   ├── gestionbarber_estructura_limpia.sql  ← Dump principal para entrega
│   ├── create_admin_user.sql
│   └── seed_empleados.sql
├── VIDEO/
│   ├── 2026-05-06 20-05-49.mkv  ← Demostración web
│   └── VIDEO APK.mp4             ← Demostración app móvil
└── GestionBarber_Presentacion_v3.pptx
```

---

## 4. Backend — FastAPI

### 4.1 Estructura

```
backend/
├── main.py              ← Punto de entrada, middlewares, CORS
├── requirements.txt     ← Dependencias Python
├── .env                 ← Variables de entorno
├── Dockerfile
├── core/
│   ├── database.py      ← Conexión SQLAlchemy + sesión
│   ├── security.py      ← JWT, bcrypt, autenticación
│   ├── email.py         ← Envío de emails (fastapi-mail)
│   └── sanitize.py      ← Limpieza XSS de inputs
├── models/              ← Modelos SQLAlchemy (ORM)
│   ├── usuario.py
│   ├── empleado.py
│   ├── servicio.py
│   └── reserva.py
├── routers/             ← Endpoints de la API
│   ├── auth.py          ← /auth/login, /auth/register, /auth/me, /auth/recuperar-password
│   ├── usuarios.py      ← /usuarios/
│   ├── servicios.py     ← /servicios/
│   ├── empleados.py     ← /empleados/
│   ├── reservas.py      ← /reservas/
│   ├── disponibilidad.py← /disponibilidad/{empleado}/{fecha}
│   ├── citas.py         ← /citas/
│   ├── chatbot.py       ← /chatbot/
│   └── admin.py         ← /admin/ (rutas protegidas)
└── schemas/             ← Esquemas Pydantic (validación)
```

### 4.2 Dependencias principales (requirements.txt)

```
fastapi==0.115.0
uvicorn[standard]==0.30.6
sqlalchemy==2.0.35
pymysql==1.1.1
python-dotenv==1.0.1
bcrypt==4.2.1
python-jose[cryptography]==3.3.0
python-multipart==0.0.12
pydantic[email]==2.12.5
fastapi-mail==1.4.1
```

### 4.3 Autenticación y seguridad

- **JWT (HS256)** con expiración configurable (por defecto 43200 min = 30 días)
- **bcrypt** para hash de contraseñas (trunca a 72 bytes, límite de bcrypt)
- **3 roles:** `cliente`, `empleado`, `admin`
- **Middleware de seguridad** en cada request:
  - Headers HTTP de seguridad (CSP, X-Frame-Options, X-XSS-Protection...)
  - Sanitización XSS recursiva en todos los body JSON (POST/PUT/PATCH)
  - Rate limiting en `/auth/`: 60 peticiones/60 segundos por IP
- **Recuperación de contraseña** por email con contraseña temporal de 10 caracteres
- **CORS** configurado para localhost (dev) y dominio de producción

### 4.4 Endpoints principales

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | /auth/register | Registro de usuario | No |
| POST | /auth/login | Login → devuelve JWT | No |
| GET | /auth/me | Usuario actual | Token |
| POST | /auth/recuperar-password | Envía contraseña temporal por email | No |
| GET | /servicios/ | Listar servicios activos | No |
| GET | /empleados/ | Listar empleados | No |
| GET | /empleados/{id}/horarios | Horarios de un empleado | No |
| GET | /disponibilidad/{emp}/{fecha} | Slots libres (30 min) | No |
| POST | /reservas/ | Crear reserva | Token |
| GET | /reservas/mis-reservas | Reservas del usuario | Token |
| PATCH | /reservas/{id} | Cambiar estado reserva | Token |
| DELETE | /reservas/{id} | Cancelar reserva | Token |
| POST | /chatbot/ | Respuesta del asistente FAQ | No |
| GET | /admin/... | Gestión completa | Admin |

### 4.5 Disponibilidad y reservas

El sistema de disponibilidad genera slots de **30 minutos** entre la hora de inicio y fin del horario del empleado, descartando los ya ocupados por reservas en estado `pendiente` o `confirmada`. La duración real de la cita se calcula sumando los minutos de todos los servicios seleccionados.

Estados posibles de una reserva: `pendiente` → `confirmada` → `realizada` / `cancelada` / `nopresentado`

### 4.6 Chatbot

Chatbot FAQ basado en **coincidencia de palabras clave** (sin IA externa). Normaliza el texto de entrada (minúsculas, elimina acentos y signos) y busca coincidencias en un diccionario de 19 categorías ordenadas por especificidad. Cubre: saludos, horarios, precios, reservas, servicios, cancelaciones, ubicación, contacto, etc.

---

## 5. Frontend — React + TypeScript

### 5.1 Estructura

```
frontend/src/
├── App.tsx              ← Router principal, layout global
├── main.tsx             ← Punto de entrada React
├── index.css            ← Estilos globales
├── api/
│   ├── client.ts        ← Cliente HTTP genérico (fetch + JWT)
│   └── index.ts         ← Funciones de API tipadas
├── context/
│   └── AuthContext.tsx  ← Contexto global de autenticación
├── components/
│   ├── Header.tsx       ← Navegación principal
│   ├── Footer.tsx
│   ├── Hero.tsx         ← Sección hero de portada
│   └── ChatBot.tsx      ← Widget de chatbot flotante
├── hooks/
│   ├── useScrollReveal.ts  ← Animaciones al hacer scroll
│   └── useScrollPosition.ts
├── pages/
│   ├── HomePage.tsx
│   ├── ServicesPage.tsx
│   ├── ProductsPage.tsx
│   ├── TeamPage.tsx
│   ├── GalleryPage.tsx
│   ├── BookingPage.tsx     ← Reserva de citas (flujo completo)
│   ├── ContactPage.tsx
│   ├── AuthPage.tsx        ← Login / Registro
│   ├── MisReservasPage.tsx ← Reservas del cliente
│   └── admin/
│       ├── AdminPage.tsx   ← Panel de administración
│       └── adminApi.ts     ← Llamadas API del admin
└── types/               ← Tipos TypeScript compartidos
```

### 5.2 Dependencias principales

```json
"react": "^19.2.0"
"react-dom": "^19.2.0"
"react-router-dom": "^7.12.0"
```
Sin librerías de UI externas (estilos propios en CSS).

### 5.3 Autenticación en frontend

- Token JWT guardado en `localStorage`
- `AuthContext` provee `user`, `token`, `login()`, `logout()` a toda la app
- El cliente HTTP (`api/client.ts`) inyecta automáticamente el token en cada petición
- Las rutas protegidas (admin, mis-reservas) redirigen al login si no hay sesión

### 5.4 Rutas de la aplicación

| Ruta | Página | Acceso |
|---|---|---|
| / | Inicio | Público |
| /services | Servicios y precios | Público |
| /products | Productos | Público |
| /team | Equipo | Público |
| /gallery | Galería | Público |
| /booking | Reservar cita | Público |
| /contact | Contacto | Público |
| /auth | Login / Registro | Público |
| /mis-reservas | Mis reservas | Cliente autenticado |
| /admin | Panel administración | Admin |

### 5.5 Flujo de reserva (BookingPage)

1. Selección de servicio(s)
2. Selección de empleado
3. Selección de fecha (calendario)
4. Selección de slot horario disponible (consulta `/disponibilidad`)
5. Datos del cliente (nombre, email, teléfono)
6. Confirmación → POST `/reservas/`

---

## 6. Base de datos — MySQL 8.0

### 6.1 Modelo de datos

```
usuarios (idusuario PK)
    ↓ 1:1
empleados (idempleado PK, idusuario FK)
    ↓ 1:N
horariosempleado (idhorario PK, idempleado FK)
    diasemana: 1=Lunes ... 7=Domingo

usuarios (cliente)
    ↓ 1:N
reservas (idreserva PK, idcliente FK→usuarios, idempleado FK→empleados)
    estado: pendiente | confirmada | cancelada | realizada | nopresentado
    ↓ N:M
servicios (idservicio PK) ← via tabla reservaservicio
```

### 6.2 Tablas

| Tabla | Descripción |
|---|---|
| `usuarios` | Clientes, empleados y admins. Campo `rol` enum |
| `empleados` | Extiende usuarios con especialidad y notas |
| `horariosempleado` | Horario semanal por empleado (día + hora inicio/fin) |
| `servicios` | Catálogo de servicios con precio y duración |
| `reservas` | Citas: cliente + empleado + fecha + hora + estado |
| `reservaservicio` | Tabla puente N:M entre reservas y servicios |

### 6.3 Script de base de datos

El archivo `scripts_db/gestionbarber_estructura_limpia.sql` contiene:
- Estructura completa de las 6 tablas con claves foráneas
- Usuario administrador (`admin@gestionbarber.com`)
- 6 servicios activos
- Tablas de empleados, horarios y reservas vacías (listas para usar)

Para importar:
```bash
mysql -u root -p gestionbarber < scripts_db/gestionbarber_estructura_limpia.sql
```

---

## 7. Despliegue en producción (NAS Synology)

### 7.1 Infraestructura

```
Internet → DuckDNS (gestionbarber.rozadasnas.duckdns.org)
         → Nginx (puertos 80/443, SSL)
         → Frontend React (contenedor, puerto 80 interno)
         → Backend FastAPI (contenedor, puerto 8000 interno)
         → MySQL 8.0 (contenedor, puerto 3307 externo)
```

### 7.2 Contenedores Docker

| Contenedor | Imagen | Puerto |
|---|---|---|
| gestionbarber_frontend | nginx (build React) | 80 |
| gestionbarber_backend | python:3.11 (uvicorn) | 8000 |
| gestionbarber_db | mysql:8.0 | 3307 (local) |
| nginx | nginx proxy | 80/443 |

### 7.3 Variables de entorno (.env)

```env
BARBER_DB_USER=barber_user
BARBER_DB_PASSWORD=rozadas18
BARBER_DB_NAME=gestionbarber
BARBER_SECRET_KEY=gb_jwt_secret_rozadas_2026_cambia_en_prod
BARBER_MAIL_USERNAME=gestionbarberasturias@gmail.com
BARBER_MAIL_PASSWORD=gnjo mzva gttz yrac
ACCESS_TOKEN_EXPIRE_MINUTES=43200
```

### 7.4 Comandos de despliegue

```bash
# Reconstruir y arrancar frontend
cd /data/Docker/docker-nas/apps/gestionbarber
docker compose --env-file /data/Docker/docker-nas/.env build --no-cache gestionbarber_frontend
docker compose --env-file /data/Docker/docker-nas/.env up -d gestionbarber_frontend

# Reconstruir y arrancar backend
docker compose --env-file /data/Docker/docker-nas/.env up --build -d gestionbarber_backend

# Recargar nginx
docker exec nginx nginx -s reload

# Ver logs del backend
docker logs gestionbarber_backend --tail 20

# Acceso directo a MySQL
docker exec -i gestionbarber_db mysql -u root -prozadas18 --default-character-set=utf8mb4 gestionbarber
```

---

## 8. Ejecución en local (desarrollo)

### 8.1 Backend

```bash
cd web/backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Requiere MySQL accesible. Configura `.env` con los datos de conexión.  
API disponible en: http://localhost:8000  
Documentación Swagger: http://localhost:8000/docs

### 8.2 Frontend

```bash
cd web/frontend
npm install
npm run dev
```
Disponible en: http://localhost:5173  
Configura `VITE_API_URL=http://localhost:8000` en `.env` si es necesario.

---

## 9. App móvil Android

- **APK lista para instalar:** `app_movil/APK/GestionBarber.apk`
- Mismas funcionalidades que el cliente web (consultar servicios, reservar, gestionar reservas)
- Código fuente en `app_movil/src/`

---

## 10. Credenciales de acceso

| Servicio | Usuario | Contraseña |
|---|---|---|
| Web admin | admin@gestionbarber.com | admin123 |
| MySQL (DBeaver) | host: 192.168.1.58:3307, user: adm1n | rozadas18 |
| NAS SSH | rozadas@192.168.1.58 | rozadas18 |
