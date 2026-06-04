from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import verify_password, create_access_token, get_current_user, get_password_hash
from core.email import fm
from fastapi_mail import MessageSchema, MessageType
from models.usuario import Usuario
from schemas.auth import Token
from schemas.usuario import UsuarioCreate, UsuarioOut
from pydantic import BaseModel
import secrets, string

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register", response_model=UsuarioOut, status_code=201)
def register(data: UsuarioCreate, db: Session = Depends(get_db)):
    if db.query(Usuario).filter(Usuario.email == data.email).first():
        raise HTTPException(status_code=400, detail="El email ya está registrado")
    user = Usuario(
        nombre=data.nombre,
        apellidos=data.apellidos,
        email=data.email,
        telefono=data.telefono,
        contrasenahash=get_password_hash(data.password),
        rol=data.rol,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@router.post("/login", response_model=Token)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    invalid = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciales incorrectas",
        headers={"WWW-Authenticate": "Bearer"},
    )
    user = db.query(Usuario).filter(Usuario.email == form.username).first()
    if not user:
        raise invalid
    if not verify_password(form.password, user.contrasenahash):
        raise invalid
    if not user.activo:
        raise HTTPException(status_code=403, detail="Usuario desactivado")
    token = create_access_token({"sub": user.email, "rol": user.rol})
    return {"access_token": token, "token_type": "bearer"}

@router.get("/me", response_model=UsuarioOut)
def me(current_user: Usuario = Depends(get_current_user)):
    return current_user

class RecuperarRequest(BaseModel):
    email: str

@router.post("/recuperar-password")
async def recuperar_password(data: RecuperarRequest, db: Session = Depends(get_db)):
    user = db.query(Usuario).filter(Usuario.email == data.email).first()
    # Siempre respondemos OK para no revelar si el email existe
    if not user:
        return {"ok": True, "mensaje": "Si el email existe, recibirás la nueva contraseña."}
    # Generar contraseña temporal de 10 caracteres
    chars = string.ascii_letters + string.digits
    nueva_pass = ''.join(secrets.choice(chars) for _ in range(10))
    user.contrasenahash = get_password_hash(nueva_pass)
    db.commit()
    # Enviar email con la nueva contraseña
    html = f"""
    <div style="font-family:Arial,sans-serif;background:#121212;color:#f5f5f5;padding:32px;border-radius:12px;max-width:480px;">
      <h2 style="color:#D4AF37;margin-top:0;">🔑 Nueva contraseña — GestionBarber</h2>
      <p>Hola <strong>{user.nombre}</strong>,</p>
      <p>Hemos generado una contraseña temporal para tu cuenta:</p>
      <div style="background:#1a1a1a;border:1px solid #D4AF37;border-radius:8px;padding:16px 24px;text-align:center;margin:20px 0;">
        <span style="font-size:22px;font-weight:bold;letter-spacing:3px;color:#D4AF37;">{nueva_pass}</span>
      </div>
      <p style="color:#a0a0a0;font-size:13px;">Por seguridad, te recomendamos cambiarla desde tu perfil después de iniciar sesión.</p>
      <p style="color:#555;font-size:12px;margin-top:24px;">Si no solicitaste este cambio, ignora este mensaje.</p>
    </div>
    """
    msg = MessageSchema(
        subject="🔑 Tu nueva contraseña — GestionBarber",
        recipients=[user.email],
        body=html,
        subtype=MessageType.html,
    )
    await fm.send_message(msg)
    return {"ok": True, "mensaje": "Si el email existe, recibirás la nueva contraseña."}
