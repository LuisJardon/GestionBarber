from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from core.database import get_db
from core.security import get_current_user, require_admin
from models.usuario import Usuario
from schemas.usuario import UsuarioOut, UsuarioUpdate

router = APIRouter(prefix="/usuarios", tags=["Usuarios"])

@router.get("/", response_model=List[UsuarioOut])
def listar_usuarios(db: Session = Depends(get_db), _=Depends(require_admin)):
    return db.query(Usuario).all()

@router.get("/{idusuario}", response_model=UsuarioOut)
def obtener_usuario(idusuario: int, db: Session = Depends(get_db),
                    current_user: Usuario = Depends(get_current_user)):
    if current_user.rol != "admin" and current_user.idusuario != idusuario:
        raise HTTPException(status_code=403, detail="Sin permisos")
    user = db.query(Usuario).filter(Usuario.idusuario == idusuario).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return user

@router.put("/{idusuario}", response_model=UsuarioOut)
def actualizar_usuario(idusuario: int, data: UsuarioUpdate,
                       db: Session = Depends(get_db),
                       current_user: Usuario = Depends(get_current_user)):
    if current_user.rol != "admin" and current_user.idusuario != idusuario:
        raise HTTPException(status_code=403, detail="Sin permisos")
    user = db.query(Usuario).filter(Usuario.idusuario == idusuario).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user
