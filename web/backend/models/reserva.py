from sqlalchemy import Column, Integer, Date, Time, Enum, DateTime, ForeignKey, Table
from sqlalchemy.orm import relationship
from core.database import Base
import datetime

reservaservicio_table = Table(
    "reservaservicio",
    Base.metadata,
    Column("idreserva", Integer, ForeignKey("reservas.idreserva", ondelete="CASCADE"), primary_key=True),
    Column("idservicio", Integer, ForeignKey("servicios.idservicio"), primary_key=True),
)

class Reserva(Base):
    __tablename__ = "reservas"

    idreserva     = Column(Integer, primary_key=True, autoincrement=True)
    idcliente     = Column(Integer, ForeignKey("usuarios.idusuario"), nullable=False)
    idempleado    = Column(Integer, ForeignKey("empleados.idempleado"), nullable=False)
    fecha         = Column(Date, nullable=False)
    horainicio    = Column(Time, nullable=False)
    horafin       = Column(Time, nullable=False)
    estado        = Column(
        Enum("pendiente", "confirmada", "cancelada", "realizada", "nopresentado"),
        nullable=False, default="pendiente"
    )
    fechacreacion = Column(DateTime, default=datetime.datetime.utcnow)

    cliente       = relationship("Usuario", back_populates="reservas", foreign_keys=[idcliente])
    empleado      = relationship("Empleado", back_populates="reservas")
    servicios     = relationship("Servicio", secondary=reservaservicio_table)
