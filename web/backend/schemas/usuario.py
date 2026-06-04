from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from enum import Enum

class RolEnum(str, Enum):
    cliente  = "cliente"
    empleado = "empleado"
    admin    = "admin"

class UsuarioCreate(BaseModel):
    nombre: str
    apellidos: Optional[str] = None
    email: EmailStr
    telefono: Optional[str] = None
    password: str
    rol: RolEnum = RolEnum.cliente

class UsuarioOut(BaseModel):
    idusuario: int
    nombre: str
    apellidos: Optional[str]
    email: str
    telefono: Optional[str]
    rol: RolEnum
    fechaalta: Optional[datetime]
    activo: bool

    model_config = {"from_attributes": True}

class UsuarioUpdate(BaseModel):
    nombre: Optional[str] = None
    apellidos: Optional[str] = None
    telefono: Optional[str] = None
    activo: Optional[bool] = None
