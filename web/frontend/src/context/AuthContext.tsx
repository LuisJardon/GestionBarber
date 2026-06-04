import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { authApi } from "../api";

interface User {
    idusuario: number;
    nombre: string;
    apellidos?: string;
    email: string;
    telefono?: string;
    rol: "cliente" | "empleado" | "admin";
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    register: (data: { nombre: string; email: string; password: string; telefono?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            authApi.me()
                .then((u: any) => setUser(u))
                .catch(() => localStorage.removeItem("token"))
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email: string, password: string) => {
        const data: any = await authApi.login(email, password);
        if (data.access_token) {
            localStorage.setItem("token", data.access_token);
            const me: any = await authApi.me();
            setUser(me);
        } else {
            throw new Error(data.detail || "Credenciales incorrectas");
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    const register = async (data: any) => {
        await authApi.register(data);
        await login(data.email, data.password);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, register }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
    return ctx;
}
