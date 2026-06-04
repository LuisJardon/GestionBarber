"""
core/sanitize.py — Protección XSS y sanitización de inputs
"""
import re
import html

# Tags HTML peligrosos
_DANGEROUS_TAGS = re.compile(
    r'<\s*(script|iframe|object|embed|form|input|button|'
    r'link|meta|style|base|svg|math|template)[^>]*>.*?<\s*/\s*\1\s*>|'
    r'<\s*(script|iframe|object|embed|form|input|button|'
    r'link|meta|style|base|svg|math|template)[^>]*/?>',
    re.IGNORECASE | re.DOTALL
)

# Atributos de eventos (onclick, onerror, onload, etc.)
_EVENT_ATTRS = re.compile(
    r'\s+on\w+\s*=\s*["\'][^"\']*["\']|\s+on\w+\s*=\s*\S+',
    re.IGNORECASE
)

# URLs javascript: peligrosas
_JAVASCRIPT_URLS = re.compile(
    r'(href|src|action|formaction|data)\s*=\s*["\']?\s*javascript:',
    re.IGNORECASE
)

# Caracteres de control y null bytes
_NULL_BYTES = re.compile(r'\x00')

# Longitudes máximas por campo
MAX_LENGTHS = {
    "nombre":    100,
    "apellidos": 100,
    "email":     254,
    "telefono":  20,
    "texto":     1000,
    "default":   500,
}


def strip_xss(value: str, field: str = "default") -> str:
    """
    Limpia un string de inyecciones XSS:
    1. Elimina null bytes
    2. Escapa HTML entities
    3. Elimina tags peligrosos
    4. Elimina atributos de eventos
    5. Elimina javascript: URLs
    6. Trunca al límite del campo
    """
    if not isinstance(value, str):
        return value

    # 1. Null bytes
    value = _NULL_BYTES.sub('', value)

    # 2. Escapar caracteres HTML especiales
    value = html.escape(value, quote=True)

    # 3. Eliminar tags peligrosos (por si acaso quedaron tras el escape)
    value = _DANGEROUS_TAGS.sub('', value)

    # 4. Eliminar atributos de eventos
    value = _EVENT_ATTRS.sub('', value)

    # 5. Eliminar javascript: URLs
    value = _JAVASCRIPT_URLS.sub('', value)

    # 6. Truncar
    limit = MAX_LENGTHS.get(field, MAX_LENGTHS["default"])
    value = value[:limit]

    return value.strip()


def sanitize_dict(data: dict) -> dict:
    """Sanitiza todos los strings de un diccionario."""
    result = {}
    for key, value in data.items():
        if isinstance(value, str):
            field = key if key in MAX_LENGTHS else "default"
            result[key] = strip_xss(value, field)
        elif isinstance(value, list):
            result[key] = [
                strip_xss(v, "default") if isinstance(v, str) else v
                for v in value
            ]
        else:
            result[key] = value
    return result
