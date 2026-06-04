from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List
from core.database import get_db
from core.security import require_admin
from models.empleado import Empleado, HorarioEmpleado
from models.usuario import Usuario
from schemas.servicios import EmpleadoOut, HorarioOut

router = APIRouter(prefix="/empleados", tags=["Empleados"])

@router.get("/", response_model=List[EmpleadoOut])
def listar_empleados(db: Session = Depends(get_db)):
    empleados = db.query(Empleado).options(joinedload(Empleado.usuario)).all()
    result = []
    for e in empleados:
        result.append(EmpleadoOut(
            idempleado=e.idempleado,
            idusuario=e.idusuario,
            especialidad=e.especialidad,
            notas=e.notas,
            nombre=e.usuario.nombre if e.usuario else None,
            apellidos=e.usuario.apellidos if e.usuario else None,
        ))
    return result

@router.get("/{idempleado}/horarios", response_model=List[HorarioOut])
def horarios_empleado(idempleado: int, db: Session = Depends(get_db)):
    emp = db.query(Empleado).filter(Empleado.idempleado == idempleado).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Empleado no encontrado")
    return emp.horarios
