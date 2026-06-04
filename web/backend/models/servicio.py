from sqlalchemy import Column, Integer, String, Text, Numeric, Boolean
from sqlalchemy.orm import relationship
from core.database import Base

class Servicio(Base):
    __tablename__ = "servicios"

    idservicio       = Column(Integer, primary_key=True, autoincrement=True)
    nombre           = Column(String(100), nullable=False)
    descripcion      = Column(Text)
    duracionminutos  = Column(Integer, nullable=False)
    precio           = Column(Numeric(8, 2), nullable=False)
    activo           = Column(Boolean, default=True)
