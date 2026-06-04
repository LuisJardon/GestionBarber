from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date, time, timedelta, datetime
from core.database import get_db
from models.empleado import Empleado, HorarioEmpleado
from models.reserva import Reserva
from models.servicio import Servicio

router = APIRouter(prefix="/disponibilidad", tags=["Disponibilidad"])

@router.get("/{idempleado}/{fecha}")
def disponibilidad(idempleado: int, fecha: date, db: Session = Depends(get_db)):
    emp = db.query(Empleado).filter(Empleado.idempleado == idempleado).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Empleado no encontrado")

    # diasemana: 1=Lunes, 7=Domingo (isoweekday)
    dia = fecha.isoweekday()
    horario = db.query(HorarioEmpleado).filter(
        HorarioEmpleado.idempleado == idempleado,
        HorarioEmpleado.diasemana == dia
    ).first()

    if not horario:
        return {"disponible": False, "slots": []}

    # Reservas existentes ese día
    reservas = db.query(Reserva).filter(
        Reserva.idempleado == idempleado,
        Reserva.fecha == fecha,
        Reserva.estado.in_(["pendiente", "confirmada"])
    ).all()

    ocupados = [(r.horainicio, r.horafin) for r in reservas]

    # Generar slots de 30 min
    slots = []
    current = datetime.combine(fecha, horario.horainicio)
    end     = datetime.combine(fecha, horario.horafin)

    while current + timedelta(minutes=30) <= end:
        slot_inicio = current.time()
        slot_fin    = (current + timedelta(minutes=30)).time()
        libre = all(not (slot_inicio < of and slot_fin > oi) for oi, of in ocupados)
        slots.append({"hora": slot_inicio.strftime("%H:%M"), "disponible": libre})
        current += timedelta(minutes=30)

    return {"disponible": True, "slots": slots}
