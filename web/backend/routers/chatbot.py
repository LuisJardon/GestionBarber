from fastapi import APIRouter
from pydantic import BaseModel
import unicodedata
import re

router = APIRouter(prefix="/chatbot", tags=["Chatbot"])

def normalizar(texto: str) -> str:
    texto = texto.lower().strip()
    texto = unicodedata.normalize('NFD', texto)
    texto = ''.join(c for c in texto if unicodedata.category(c) != 'Mn')
    texto = re.sub(r'[^\w\s]', ' ', texto)
    return texto

# ORDEN IMPORTANTE: las entradas más específicas van primero
FAQ = [
    # 1. Cancelar — va PRIMERO para no colisionar con "cita"
    {
        "k": ["cancelar", "cancelo", "cancela", "anular", "anulo", "cancelacion",
              "cambiar cita", "modificar cita", "no puedo ir", "no voy a poder"],
        "r": "❌ Para cancelar o cambiar tu cita:\n\n• Responde al **email de confirmación** que recibiste\n• O escríbenos a través de la página de **Contacto**\n\nTe pedimos que avises con al menos 2 horas de antelación. ¡Gracias!"
    },
    # 2. Domingos y fines de semana — va ANTES que servicios y horarios
    {
        "k": ["domingo", "domingos", "festivo", "festivos", "finde", "fin de semana",
              "sabado", "sabados", "fin de semana"],
        "r": "📅 Horario de fin de semana:\n\n• **Sábado**: 9:00 – 15:00 ✅\n• **Domingo**: Cerrado ❌\n\nSi quieres reservar para el sábado, hazlo con antelación porque los huecos se llenan rápido."
    },
    # 3. Saludos
    {
        "k": ["hola", "buenas", "buenos dias", "buenas tardes", "buenas noches",
              "hey", "ey", "saludos", "hi", "que tal"],
        "r": "👋 ¡Hola! Bienvenido a GestionBarber. Soy tu asistente virtual. Puedo ayudarte con:\n\n• 📅 Reservar una cita\n• 🕐 Horarios y precios\n• ✂️ Servicios que ofrecemos\n• 📍 Cómo encontrarnos\n\n¿En qué puedo ayudarte?"
    },
    # 4. Horarios
    {
        "k": ["horario", "abri", "cierr", "abierto", "cerrado", "cuando abren",
              "a que hora", "que hora", "hoy abren", "esta abierto",
              "trabajan", "atienden", "cuando estan"],
        "r": "🕐 Nuestro horario de atención es:\n\n• Lunes a Viernes: 9:00 – 20:00\n• Sábados: 9:00 – 15:00\n• Domingos: Cerrado\n\n¡Te esperamos! 😊"
    },
    # 5. Precios
    {
        "k": ["precio", "cuanto cuesta", "cuanto vale", "cuanto cobran",
              "coste", "tarifa", "cuanto es", "caro", "barato", "economico"],
        "r": "💰 Nuestros precios desde:\n\n• ✂️ Corte caballero: 15€\n• ✂️ Corte señora: 28€\n• 🪒 Barba y perfilado: 12€\n• 🎨 Tinte completo: 55€\n• 🌿 Mechas / Balayage: 70€\n• 💆 Tratamiento hidratación: 35€\n\nVer todos → sección **Servicios**"
    },
    # 6. Sin cita previa — antes que "cita" genérica
    {
        "k": ["sin cita", "sin reserva", "puedo ir sin", "walk in", "espera", "cola", "turno"],
        "r": "📋 Trabajamos principalmente con **cita previa** para garantizar tu atención sin esperas.\n\nReserva online en pocos pasos → botón **RESERVAR** del menú. ¡Es gratis y rápido!"
    },
    # 7. Reservas
    {
        "k": ["reserva", "cita", "pedir cita", "pedir hora", "quiero reservar",
              "como reservo", "quiero una cita", "apuntarme", "book", "reservar"],
        "r": "📅 Reservar es muy fácil y sin necesidad de registrarte:\n\n1. Pulsa el botón **RESERVAR** del menú\n2. Elige tu servicio\n3. Selecciona profesional, día y hora\n4. Pon tu nombre, email y teléfono\n5. ¡Listo! Recibirás confirmación por email 📧"
    },
    # 8. Barba específica — antes que "servicios" genérico
    {
        "k": ["barba", "afeitado", "perfilar", "perfilado", "arreglo barba"],
        "r": "🪒 Ofrecemos arreglo y perfilado de barba con navaja desde **12€** (~25 min).\n\n¡Reserva tu cita online en el menú **RESERVAR**!"
    },
    # 9. Corte específico
    {
        "k": ["corte", "cortarme el pelo", "cortarse", "pelo corto"],
        "r": "✂️ Ofrecemos cortes para caballero (desde **15€**, ~30 min) y señora (desde **28€**, ~45 min).\n\n¿Quieres reservar ahora? Pulsa **RESERVAR** en el menú."
    },
    # 10. Servicios generales
    {
        "k": ["servicio", "que hacen", "que ofrecen", "que tienen", "tratamiento",
              "tinte", "mechas", "balayage", "coloracion", "hidratacion", "keratina"],
        "r": "✂️ Nuestros servicios:\n\n• Corte de cabello (caballero y señora)\n• Barba y perfilado\n• Tinte y coloración\n• Mechas y Balayage\n• Tratamientos de hidratación\n• Keratina y alisado\n\nVer precios y fotos → sección **Servicios**"
    },
    # 11. Equipo
    {
        "k": ["quien", "profesional", "estilista", "barbero", "peluquero",
              "equipo", "staff", "trabajadores", "carlos", "sofia"],
        "r": "👥 Nuestro equipo:\n\n• **Carlos** — Especialista en barbería y corte masculino\n• **Sofia** — Especialista en coloración y tratamientos\n\nPuedes elegir tu profesional al hacer la reserva. Conoce más en **Equipo**."
    },
    # 12. Duración
    {
        "k": ["cuanto tarda", "cuanto dura", "duracion", "cuanto tiempo", "rapido", "tarda mucho"],
        "r": "⏱️ Tiempos aproximados:\n\n• Corte caballero: ~30 min\n• Corte señora: ~45 min\n• Barba: ~25 min\n• Tinte completo: ~90 min\n• Mechas / Balayage: ~2 horas\n• Tratamiento: ~40 min"
    },
    # 13. Ubicación
    {
        "k": ["donde", "direccion", "ubicacion", "local", "calle",
              "como llegar", "donde estan", "situado", "localizado"],
        "r": "📍 Puedes ver nuestra ubicación exacta y cómo llegar en la sección **Contacto** de nuestra web.\n\n¡Te esperamos!"
    },
    # 14. Parking
    {
        "k": ["parking", "aparcar", "aparcamiento", "coche", "moto", "estacionar"],
        "r": "🚗 Disponemos de zona de aparcamiento cercana al local. Consulta el mapa en la sección **Contacto**."
    },
    # 15. Contacto
    {
        "k": ["telefono", "llamar", "contacto", "email", "correo",
              "escribir", "whatsapp", "como contacto"],
        "r": "📞 Puedes contactarnos:\n\n• Formulario → sección **Contacto** en la web\n• Email → respondiendo a tu confirmación de reserva\n• O reserva directamente online"
    },
    # 16. Productos
    {
        "k": ["producto", "comprar", "venta", "champu", "acondicionador",
              "mascarilla", "marca", "venden productos"],
        "r": "🧴 Trabajamos con productos profesionales de alta gama. Puedes ver nuestra selección en la sección **Productos** de la web."
    },
    # 17. WiFi
    {
        "k": ["wifi", "internet", "contrasena wifi"],
        "r": "📶 Tenemos WiFi para nuestros clientes. Pídenos la contraseña cuando estés en el local. 😊"
    },
    # 18. Agradecimientos
    {
        "k": ["gracias", "muchas gracias", "genial", "perfecto", "bien", "guay", "thank"],
        "r": "😊 ¡De nada! Ha sido un placer ayudarte. ¿Te ayudo a reservar una cita?"
    },
    # 19. Despedidas
    {
        "k": ["adios", "hasta luego", "bye", "nos vemos", "chao", "ciao"],
        "r": "👋 ¡Hasta pronto! Te esperamos en GestionBarber. ✂️"
    },
]

DEFAULT = "🤔 No tengo información sobre eso, pero puedo ayudarte con:\n\n• 📅 Reservar cita\n• 🕐 Horarios\n• 💰 Precios\n• ✂️ Servicios\n• 📍 Ubicación\n\n¿Sobre qué quieres saber más?"

class ChatRequest(BaseModel):
    mensaje: str

class ChatResponse(BaseModel):
    respuesta: str

@router.post("/", response_model=ChatResponse)
def responder(data: ChatRequest):
    texto = normalizar(data.mensaje)
    for faq in FAQ:
        for k in faq["k"]:
            if normalizar(k) in texto:
                return ChatResponse(respuesta=faq["r"])
    return ChatResponse(respuesta=DEFAULT)
