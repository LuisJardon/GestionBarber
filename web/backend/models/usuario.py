from sqlalchemy import Column, Integer, String, Enum, DateTime, Boolean
from sqlalchemy.orm import relationship
from core.database import Base
import datetime

class Usuario(Base):
    __tablename__ = "usuarios"

    idusuario     = Column(Integer, primary_key=True, autoincrement=True)
    nombre        = Column(String(100), nullable=False)
    apellidos     = Column(String(100))
    email         = Column(String(255), nullable=False, unique=True)
    telefono      = Column(String(20))
    contrasenahash = Column(String(255), nullable=False)
    rol           = Column(Enum("cliente", "empleado", "admin"), nullable=False, default="cliente")
    fechaalta     = Column(DateTime, default=datetime.datetime.utcnow)
    activo        = Column(Boolean, default=True)

    empleado      = relationship("Empleado", back_populates="usuario", uselist=False)
    reservas      = relationship("Reserva", back_populates="cliente", foreign_keys="Reserva.idcliente")
