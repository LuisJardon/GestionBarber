from pydantic import BaseModel
from typing import Optional
from datetime import time

class ServicioOut(BaseModel):
    idservicio: int
    nombre: str
    descripcion: Optional[str]
    duracionminutos: int
    precio: float
    activo: bool

    model_config = {"from_attributes": True}

class ServicioCreate(BaseModel):
    nombre: str
    descripcion: Optional[str] = None
    duracionminutos: int
    precio: float
    activo: bool = True

class EmpleadoOut(BaseModel):
    idempleado: int
    idusuario: int
    especialidad: Optional[str]
    notas: Optional[str]
    nombre: Optional[str] = None
    apellidos: Optional[str] = None

    model_config = {"from_attributes": True}

class HorarioOut(BaseModel):
    idhorario: int
    idempleado: int
    diasemana: int
    horainicio: time
    horafin: time

    model_config = {"from_attributes": True}
