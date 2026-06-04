import { api } from "../../api/client";

export const adminApi = {
    getStats:   ()                          => api.get("/admin/stats"),
    getReservas:(estado?: string, fecha?: string) => {
        const params = new URLSearchParams();
        if (estado) params.append("estado", estado);
        if (fecha)  params.append("fecha",  fecha);
        const q = params.toString();
        return api.get(`/admin/reservas${q ? "?" + q : ""}`);
    },
    setEstado: (id: number, estado: string) => api.patch(`/admin/reservas/${id}`, { estado }),
};
