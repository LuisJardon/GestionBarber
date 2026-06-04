from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from core.database import get_db
from core.security import require_admin
from models.servicio import Servicio
from schemas.servicios import ServicioOut, ServicioCreate

router = APIRouter(prefix="/servicios", tags=["Servicios"])

@router.get("/", response_model=List[ServicioOut])
def listar_servicios(db: Session = Depends(get_db)):
    return db.query(Servicio).filter(Servicio.activo == True).all()

@router.get("/{idservicio}", response_model=ServicioOut)
def obtener_servicio(idservicio: int, db: Session = Depends(get_db)):
    s = db.query(Servicio).filter(Servicio.idservicio == idservicio).first()
    if not s:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")
    return s

@router.post("/", response_model=ServicioOut, status_code=201)
def crear_servicio(data: ServicioCreate, db: Session = Depends(get_db), _=Depends(require_admin)):
    s = Servicio(**data.model_dump())
    db.add(s)
    db.commit()
    db.refresh(s)
    return s

@router.put("/{idservicio}", response_model=ServicioOut)
def actualizar_servicio(idservicio: int, data: ServicioCreate,
                        db: Session = Depends(get_db), _=Depends(require_admin)):
    s = db.query(Servicio).filter(Servicio.idservicio == idservicio).first()
    if not s:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")
    for field, value in data.model_dump().items():
        setattr(s, field, value)
    db.commit()
    db.refresh(s)
    return s

@router.delete("/{idservicio}", status_code=204)
def eliminar_servicio(idservicio: int, db: Session = Depends(get_db), _=Depends(require_admin)):
    s = db.query(Servicio).filter(Servicio.idservicio == idservicio).first()
    if not s:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")
    s.activo = False
    db.commit()
