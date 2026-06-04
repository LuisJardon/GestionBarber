from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import List
from datetime import datetime, timedelta, time as dtime, date as ddate
from core.database import get_db
from models.reserva import Reserva
from models.servicio import Servicio
from models.empleado import Empleado
from models.usuario import Usuario
import bcrypt, secrets

router = APIRouter(prefix="/citas", tags=["Citas (sin login)"])

class CitaRequest(BaseModel):
    nombre:     str
    email:      EmailStr
    telefono:   str
    idempleado: int
    fecha:      str       # YYYY-MM-DD
    horainicio: str       # HH:MM
    servicios:  List[int]

class CitaResponse(BaseModel):
    ok:        bool
    mensaje:   str
    idreserva: int | None = None

def _hash(p: str) -> str:
    # Truncar a 72 bytes igual que security.py
    return bcrypt.hashpw(p.encode("utf-8")[:72], bcrypt.gensalt()).decode("utf-8")

def _calcular_horafin(horainicio, servicios_obj):
    total = sum(s.duracionminutos for s in servicios_obj) or 30
    dt = datetime.combine(datetime.today(), horainicio)
    return (dt + timedelta(minutes=total)).time()

@router.post("/", response_model=CitaResponse)
async def crear_cita(data: CitaRequest, background: BackgroundTasks,
                     db: Session = Depends(get_db)):

    # 1 — Buscar o crear cliente
    usuario = db.query(Usuario).filter(Usuario.email == data.email).first()
    if not usuario:
        usuario = Usuario(nombre=data.nombre, email=data.email, telefono=data.telefono,
                          contrasenahash=_hash(secrets.token_urlsafe(12)),
                          rol="cliente", activo=True)
        db.add(usuario)
        db.flush()
    else:
        if data.telefono: usuario.telefono = data.telefono

    # 2 — Validar empleado
    emp = db.query(Empleado).filter(Empleado.idempleado == data.idempleado).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Profesional no encontrado")
    emp_nombre = emp.usuario.nombre if emp.usuario else "Profesional"

    # 3 — Validar servicios
    servs = db.query(Servicio).filter(Servicio.idservicio.in_(data.servicios)).all()
    if not servs:
        raise HTTPException(status_code=400, detail="Servicios inválidos")
    servs_nombres = ", ".join(s.nombre for s in servs)

    # 4 — Parsear hora
    h, m = map(int, data.horainicio.split(":"))
    horainicio = dtime(h, m)
    horafin    = _calcular_horafin(horainicio, servs)

    # 5 — Crear reserva
    reserva = Reserva(idcliente=usuario.idusuario, idempleado=data.idempleado,
                      fecha=ddate.fromisoformat(data.fecha),
                      horainicio=horainicio, horafin=horafin, estado="pendiente")
    reserva.servicios = servs
    db.add(reserva)
    db.commit()
    db.refresh(reserva)

    # 6 — Email en background (silencia errores si SMTP no configurado)
    async def _mail():
        try:
            from core.email import enviar_confirmacion_cliente, enviar_notificacion_peluqueria
            await enviar_confirmacion_cliente(
                data.email, data.nombre, data.fecha,
                data.horainicio, servs_nombres, emp_nombre, data.telefono)
            await enviar_notificacion_peluqueria(
                data.nombre, data.email, data.telefono,
                data.fecha, data.horainicio, servs_nombres, emp_nombre)
        except Exception as e:
            print(f"[EMAIL] Error al enviar (configura SMTP en .env): {e}")

    background.add_task(_mail)

    return CitaResponse(
        ok=True,
        mensaje=f"¡Cita registrada! Confirmación enviada a {data.email}.",
        idreserva=reserva.idreserva
    )
