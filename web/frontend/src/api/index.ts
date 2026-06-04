import { api } from "./client";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// ── Auth ──────────────────────────────────────────────
export const authApi = {
    // Login usa form-urlencoded (requerido por OAuth2PasswordRequestForm de FastAPI)
    // Pasa por fetch manual pero con manejo de errores correcto
    login: async (email: string, password: string) => {
        const form = new URLSearchParams();
        form.append("username", email);
        form.append("password", password);
        const res = await fetch(`${BASE_URL}/auth/login`, {
            method: "POST",
            body: form,
            // NO incluir Content-Type: application/json aquí,
            // el navegador lo pone solo como application/x-www-form-urlencoded
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: "Error de conexión" }));
            throw new Error(err.detail || "Credenciales incorrectas");
        }
        return res.json();
    },
    register: (data: { nombre: string; email: string; password: string; telefono?: string }) =>
        api.post("/auth/register", data),
    me: () => api.get("/auth/me"),
};

// ── Servicios ─────────────────────────────────────────
export const serviciosApi = {
    listar:   ()           => api.get("/servicios/"),
    obtener:  (id: number) => api.get(`/servicios/${id}`),
};

// ── Empleados ─────────────────────────────────────────
export const empleadosApi = {
    listar:   ()           => api.get("/empleados/"),
    horarios: (id: number) => api.get(`/empleados/${id}/horarios`),
};

// ── Disponibilidad ────────────────────────────────────
export const disponibilidadApi = {
    consultar: (idempleado: number, fecha: string) =>
        api.get(`/disponibilidad/${idempleado}/${fecha}`),
};

// ── Reservas (requiere login) ─────────────────────────
export const reservasApi = {
    crear: (data: { idempleado: number; fecha: string; horainicio: string; servicios: number[] }) =>
        api.post("/reservas/", data),
    misReservas: () => api.get("/reservas/mis-reservas"),
    cancelar:    (id: number) => api.patch(`/reservas/${id}`, { estado: "cancelada" }),
};

// ── Citas públicas (sin login) ────────────────────────
export const citasApi = {
    crear: (data: {
        nombre: string; email: string; telefono: string;
        idempleado: number; fecha: string; horainicio: string; servicios: number[];
    }) => api.post("/citas/", data),
};

// ── Chatbot ───────────────────────────────────────────
export const chatbotApi = {
    preguntar: (mensaje: string) => api.post("/chatbot/", { mensaje }),
};
