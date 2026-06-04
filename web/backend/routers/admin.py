from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from core.database import get_db
from core.security import require_admin
from models.reserva import Reserva
from models.usuario import Usuario
from models.empleado import Empleado
from models.servicio import Servicio
from pydantic import BaseModel
from datetime import date

router = APIRouter(prefix="/admin", tags=["Admin"])

class ReservaAdminOut(BaseModel):
    idreserva:   int
    cliente_nombre: str
    cliente_email:  str
    cliente_tel:    str
    empleado_nombre: str
    fecha:       str
    horainicio:  str
    horafin:     str
    estado:      str
    servicios:   str
    total:       float
    model_config = {"from_attributes": True}

class EstadoUpdate(BaseModel):
    estado: str

def _build(r: Reserva, db: Session) -> ReservaAdminOut:
    cliente = db.query(Usuario).filter(Usuario.idusuario == r.idcliente).first()
    emp     = db.query(Empleado).filter(Empleado.idempleado == r.idempleado).first()
    emp_u   = db.query(Usuario).filter(Usuario.idusuario == emp.idusuario).first() if emp else None
    servs   = r.servicios
    return ReservaAdminOut(
        idreserva=r.idreserva,
        cliente_nombre=cliente.nombre + (" " + cliente.apellidos if cliente.apellidos else "") if cliente else "?",
        cliente_email=cliente.email if cliente else "",
        cliente_tel=cliente.telefono or "" if cliente else "",
        empleado_nombre=emp_u.nombre if emp_u else "?",
        fecha=str(r.fecha),
        horainicio=str(r.horainicio)[:5],
        horafin=str(r.horafin)[:5],
        estado=r.estado,
        servicios=", ".join(s.nombre for s in servs),
        total=float(sum(s.precio for s in servs)),
    )

@router.get("/reservas", response_model=List[ReservaAdminOut])
def get_reservas(estado: Optional[str] = None, fecha: Optional[str] = None,
                 db: Session = Depends(get_db), _=Depends(require_admin)):
    q = db.query(Reserva)
    if estado: q = q.filter(Reserva.estado == estado)
    if fecha:  q = q.filter(Reserva.fecha == date.fromisoformat(fecha))
    reservas = q.order_by(Reserva.fecha, Reserva.horainicio).all()
    return [_build(r, db) for r in reservas]

@router.patch("/reservas/{idreserva}", response_model=ReservaAdminOut)
def update_estado(idreserva: int, data: EstadoUpdate,
                  db: Session = Depends(get_db), _=Depends(require_admin)):
    r = db.query(Reserva).filter(Reserva.idreserva == idreserva).first()
    if not r: raise HTTPException(404, "Reserva no encontrada")
    estados = ["pendiente","confirmada","cancelada","realizada","nopresentado"]
    if data.estado not in estados:
        raise HTTPException(400, f"Estado inválido. Usa: {estados}")
    r.estado = data.estado
    db.commit(); db.refresh(r)
    return _build(r, db)

@router.get("/stats")
def get_stats(db: Session = Depends(get_db), _=Depends(require_admin)):
    total     = db.query(Reserva).count()
    pendientes = db.query(Reserva).filter(Reserva.estado == "pendiente").count()
    confirmadas = db.query(Reserva).filter(Reserva.estado == "confirmada").count()
    realizadas  = db.query(Reserva).filter(Reserva.estado == "realizada").count()
    canceladas  = db.query(Reserva).filter(Reserva.estado == "cancelada").count()
    clientes    = db.query(Usuario).filter(Usuario.rol == "cliente").count()
    return {"total": total, "pendientes": pendientes, "confirmadas": confirmadas,
            "realizadas": realizadas, "canceladas": canceladas, "clientes": clientes}
