from pydantic import BaseModel
from typing import Optional, List
from datetime import date, time, datetime
from enum import Enum

class EstadoEnum(str, Enum):
    pendiente    = "pendiente"
    confirmada   = "confirmada"
    cancelada    = "cancelada"
    realizada    = "realizada"
    nopresentado = "nopresentado"

class ReservaCreate(BaseModel):
    idempleado:  int
    fecha:       date
    horainicio:  time
    servicios:   List[int]  # lista de idservicio

class ReservaOut(BaseModel):
    idreserva:    int
    idcliente:    int
    idempleado:   int
    fecha:        date
    horainicio:   time
    horafin:      time
    estado:       EstadoEnum
    fechacreacion: Optional[datetime]
    servicios:    List[int] = []

    model_config = {"from_attributes": True}

class ReservaUpdate(BaseModel):
    estado: EstadoEnum
