from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
from core.database import get_db
from core.security import get_current_user, require_admin
from models.reserva import Reserva
from models.servicio import Servicio
from models.empleado import Empleado
from models.usuario import Usuario
from schemas.reserva import ReservaCreate, ReservaOut, ReservaUpdate

router = APIRouter(prefix="/reservas", tags=["Reservas"])

def _calcular_horafin(horainicio, servicios_obj):
    total_min = sum(s.duracionminutos for s in servicios_obj) or 30
    dt = datetime.combine(datetime.today(), horainicio)
    return (dt + timedelta(minutes=total_min)).time()

def _reserva_to_out(r: Reserva) -> ReservaOut:
    return ReservaOut(
        idreserva=r.idreserva,
        idcliente=r.idcliente,
        idempleado=r.idempleado,
        fecha=r.fecha,
        horainicio=r.horainicio,
        horafin=r.horafin,
        estado=r.estado,
        fechacreacion=r.fechacreacion,
        servicios=[s.idservicio for s in r.servicios],
    )

@router.post("/", response_model=ReservaOut, status_code=201)
def crear_reserva(data: ReservaCreate, db: Session = Depends(get_db),
                  current_user: Usuario = Depends(get_current_user)):
    emp = db.query(Empleado).filter(Empleado.idempleado == data.idempleado).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Empleado no encontrado")
    servicios_obj = db.query(Servicio).filter(Servicio.idservicio.in_(data.servicios)).all()
    if not servicios_obj:
        raise HTTPException(status_code=400, detail="Servicios inválidos")
    horafin = _calcular_horafin(data.horainicio, servicios_obj)
    reserva = Reserva(idcliente=current_user.idusuario, idempleado=data.idempleado,
                      fecha=data.fecha, horainicio=data.horainicio,
                      horafin=horafin, estado="pendiente")
    reserva.servicios = servicios_obj
    db.add(reserva)
    db.commit()
    db.refresh(reserva)
    return _reserva_to_out(reserva)

@router.get("/mis-reservas", response_model=List[ReservaOut])
def mis_reservas(db: Session = Depends(get_db),
                 current_user: Usuario = Depends(get_current_user)):
    return [_reserva_to_out(r) for r in
            db.query(Reserva).filter(Reserva.idcliente == current_user.idusuario).all()]

@router.get("/", response_model=List[ReservaOut])
def listar_reservas(db: Session = Depends(get_db), _=Depends(require_admin)):
    return [_reserva_to_out(r) for r in db.query(Reserva).all()]

@router.patch("/{idreserva}", response_model=ReservaOut)
def cambiar_estado(idreserva: int, data: ReservaUpdate, db: Session = Depends(get_db),
                   current_user: Usuario = Depends(get_current_user)):
    r = db.query(Reserva).filter(Reserva.idreserva == idreserva).first()
    if not r:
        raise HTTPException(status_code=404, detail="Reserva no encontrada")
    if current_user.rol == "cliente" and r.idcliente != current_user.idusuario:
        raise HTTPException(status_code=403, detail="Sin permisos")
    r.estado = data.estado
    db.commit(); db.refresh(r)
    return _reserva_to_out(r)

@router.delete("/{idreserva}", status_code=204)
def cancelar_reserva(idreserva: int, db: Session = Depends(get_db),
                     current_user: Usuario = Depends(get_current_user)):
    r = db.query(Reserva).filter(Reserva.idreserva == idreserva).first()
    if not r:
        raise HTTPException(status_code=404, detail="Reserva no encontrada")
    if current_user.rol == "cliente" and r.idcliente != current_user.idusuario:
        raise HTTPException(status_code=403, detail="Sin permisos")
    r.estado = "cancelada"
    db.commit()
