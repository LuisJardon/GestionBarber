from sqlalchemy import Column, Integer, String, Text, ForeignKey, Time, SmallInteger
from sqlalchemy.orm import relationship
from core.database import Base

class Empleado(Base):
    __tablename__ = "empleados"

    idempleado   = Column(Integer, primary_key=True, autoincrement=True)
    idusuario    = Column(Integer, ForeignKey("usuarios.idusuario", ondelete="CASCADE"), nullable=False, unique=True)
    especialidad = Column(String(100))
    notas        = Column(Text)

    usuario      = relationship("Usuario", back_populates="empleado")
    reservas     = relationship("Reserva", back_populates="empleado")
    horarios     = relationship("HorarioEmpleado", back_populates="empleado", cascade="all, delete-orphan")

class HorarioEmpleado(Base):
    __tablename__ = "horariosempleado"

    idhorario    = Column(Integer, primary_key=True, autoincrement=True)
    idempleado   = Column(Integer, ForeignKey("empleados.idempleado", ondelete="CASCADE"), nullable=False)
    diasemana    = Column(SmallInteger, nullable=False)  # 1=Lunes ... 7=Domingo
    horainicio   = Column(Time, nullable=False)
    horafin      = Column(Time, nullable=False)

    empleado     = relationship("Empleado", back_populates="horarios")
