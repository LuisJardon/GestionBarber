from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from dotenv import load_dotenv
import os

_here = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(_here, "..", ".env"))

conf = ConnectionConfig(
    MAIL_USERNAME   = os.getenv("MAIL_USERNAME", ""),
    MAIL_PASSWORD   = os.getenv("MAIL_PASSWORD", ""),
    MAIL_FROM       = os.getenv("MAIL_FROM", ""),
    MAIL_FROM_NAME  = os.getenv("MAIL_FROM_NAME", "GestionBarber"),
    MAIL_PORT       = int(os.getenv("MAIL_PORT", 587)),
    MAIL_SERVER     = os.getenv("MAIL_SERVER", "smtp.gmail.com"),
    MAIL_STARTTLS   = os.getenv("MAIL_STARTTLS", "true").lower() == "true",
    MAIL_SSL_TLS    = os.getenv("MAIL_SSL_TLS", "false").lower() == "true",
    USE_CREDENTIALS = True,
    VALIDATE_CERTS  = True,
)

fm = FastMail(conf)
PELUQUERIA_EMAIL = os.getenv("PELUQUERIA_EMAIL", "")

async def enviar_confirmacion_cliente(
    email: str, nombre: str, fecha: str, hora: str,
    servicios: str, empleado: str, telefono: str
):
    html = f"""
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#121212;border-radius:16px;border:1px solid #2a2a2a;overflow:hidden;max-width:560px;width:100%;">

        <!-- CABECERA -->
        <tr>
          <td style="background:#0a0a0a;padding:32px 40px 24px;border-bottom:1px solid #1a1a1a;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <span style="font-family:Georgia,serif;font-size:26px;font-weight:bold;color:#D4AF37;letter-spacing:2px;">Gestion</span><span style="font-family:Georgia,serif;font-size:26px;font-weight:bold;color:#f5f5f5;letter-spacing:2px;">Barber</span>
                </td>
                <td align="right">
                  <span style="background:#D4AF37;color:#121212;font-size:11px;font-weight:bold;padding:4px 12px;border-radius:20px;letter-spacing:1px;">CITA CONFIRMADA</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- SALUDO -->
        <tr>
          <td style="padding:32px 40px 0;">
            <p style="font-size:22px;color:#f5f5f5;margin:0 0 8px;font-family:Georgia,serif;">¡Hola, <strong style="color:#D4AF37;">{nombre}</strong>!</p>
            <p style="font-size:15px;color:#a0a0a0;margin:0;line-height:1.6;">Tu reserva ha sido registrada y confirmada. Te esperamos en la peluquería.</p>
          </td>
        </tr>

        <!-- DETALLE DE LA CITA -->
        <tr>
          <td style="padding:28px 40px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#1a1a1a;border-radius:12px;border-left:3px solid #D4AF37;overflow:hidden;">
              <tr><td style="padding:20px 24px 4px;">
                <p style="margin:0 0 4px;font-size:10px;color:#D4AF37;letter-spacing:1.5px;text-transform:uppercase;font-weight:bold;">Detalles de tu cita</p>
              </td></tr>
              <tr><td style="padding:0 24px 20px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #2a2a2a;">
                      <span style="color:#a0a0a0;font-size:12px;">📅 FECHA</span><br>
                      <span style="color:#f5f5f5;font-size:15px;font-weight:bold;">{fecha}</span>
                    </td>
                    <td style="padding:10px 0;border-bottom:1px solid #2a2a2a;">
                      <span style="color:#a0a0a0;font-size:12px;">🕐 HORA</span><br>
                      <span style="color:#f5f5f5;font-size:15px;font-weight:bold;">{hora}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #2a2a2a;">
                      <span style="color:#a0a0a0;font-size:12px;">👤 PROFESIONAL</span><br>
                      <span style="color:#f5f5f5;font-size:15px;font-weight:bold;">{empleado}</span>
                    </td>
                    <td style="padding:10px 0;border-bottom:1px solid #2a2a2a;">
                      <span style="color:#a0a0a0;font-size:12px;">📞 TU TELÉFONO</span><br>
                      <span style="color:#f5f5f5;font-size:15px;font-weight:bold;">{telefono}</span>
                    </td>
                  </tr>
                  <tr>
                    <td colspan="2" style="padding:10px 0;">
                      <span style="color:#a0a0a0;font-size:12px;">✂️ SERVICIOS</span><br>
                      <span style="color:#D4AF37;font-size:15px;font-weight:bold;">{servicios}</span>
                    </td>
                  </tr>
                </table>
              </td></tr>
            </table>
          </td>
        </tr>

        <!-- NOTA CANCELACIÓN -->
        <tr>
          <td style="padding:0 40px 32px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#1a1a00;border:1px solid #3a3000;border-radius:8px;">
              <tr><td style="padding:14px 18px;">
                <p style="margin:0;font-size:13px;color:#a09060;line-height:1.5;">
                  ¿Necesitas cancelar o cambiar tu cita? Simplemente responde a este email y lo gestionamos enseguida.
                </p>
              </td></tr>
            </table>
          </td>
        </tr>

        <!-- PIE -->
        <tr>
          <td style="background:#0a0a0a;padding:20px 40px;border-top:1px solid #1a1a1a;">
            <p style="margin:0;font-size:11px;color:#444;text-align:center;">© GestionBarber · Mensaje automático de confirmación</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
    """
    msg = MessageSchema(
        subject="✅ Tu cita está confirmada — GestionBarber",
        recipients=[email],
        body=html,
        subtype=MessageType.html
    )
    await fm.send_message(msg)


async def enviar_notificacion_peluqueria(
    nombre: str, email: str, telefono: str,
    fecha: str, hora: str, servicios: str, empleado: str
):
    if not PELUQUERIA_EMAIL:
        return
    html = f"""
    <div style="font-family:Arial,sans-serif;background:#1a1a1a;color:#f5f5f5;padding:28px;border-radius:10px;max-width:480px;">
      <h2 style="color:#D4AF37;margin-top:0;">💈 Nueva reserva recibida</h2>
      <table cellpadding="8" cellspacing="0" width="100%">
        <tr><td style="color:#a0a0a0;width:110px;">Nombre</td><td style="color:#f5f5f5;font-weight:bold;">{nombre}</td></tr>
        <tr><td style="color:#a0a0a0;">Email</td><td style="color:#f5f5f5;">{email}</td></tr>
        <tr><td style="color:#a0a0a0;">Teléfono</td><td style="color:#f5f5f5;">{telefono}</td></tr>
        <tr><td style="color:#a0a0a0;">Fecha</td><td style="color:#D4AF37;font-weight:bold;">{fecha} a las {hora}</td></tr>
        <tr><td style="color:#a0a0a0;">Servicios</td><td style="color:#f5f5f5;">{servicios}</td></tr>
        <tr><td style="color:#a0a0a0;">Profesional</td><td style="color:#f5f5f5;">{empleado}</td></tr>
      </table>
    </div>
    """
    msg = MessageSchema(
        subject=f"💈 Nueva cita: {nombre} — {fecha} {hora}",
        recipients=[PELUQUERIA_EMAIL],
        body=html,
        subtype=MessageType.html
    )
    await fm.send_message(msg)
