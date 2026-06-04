import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from './adminApi';

interface Stats { total:number; pendientes:number; confirmadas:number; realizadas:number; canceladas:number; clientes:number; }
interface Reserva {
    idreserva:number; cliente_nombre:string; cliente_email:string; cliente_tel:string;
    empleado_nombre:string; fecha:string; horainicio:string; horafin:string;
    estado:string; servicios:string; total:number;
}

const ESTADOS = ['pendiente','confirmada','cancelada','realizada','nopresentado'];
const ESTADO_COLOR: Record<string,string> = {
    pendiente:'#f59e0b', confirmada:'#10b981', cancelada:'#ef4444',
    realizada:'#6366f1', nopresentado:'#6b7280',
};

const StatCard = ({label,value,color}:{label:string;value:number;color:string}) => (
    <div className="admin-stat">
        <span className="admin-stat-val" style={{color}}>{value}</span>
        <span className="admin-stat-label">{label}</span>
    </div>
);

export default function AdminPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats,     setStats]     = useState<Stats|null>(null);
    const [reservas,  setReservas]  = useState<Reserva[]>([]);
    const [filtroEst, setFiltroEst] = useState('');
    const [filtroFec, setFiltroFec] = useState('');
    const [loading,   setLoading]   = useState(false);
    const [updating,  setUpdating]  = useState<number|null>(null);

    useEffect(() => {
        if (!user) { navigate('/auth'); return; }
        if (user.rol !== 'admin') { navigate('/'); return; }
        adminApi.getStats().then((d:any) => setStats(d));
    }, [user]);

    const cargarReservas = useCallback(async () => {
        setLoading(true);
        try {
            const d: any = await adminApi.getReservas(filtroEst || undefined, filtroFec || undefined);
            setReservas(d);
        } finally { setLoading(false); }
    }, [filtroEst, filtroFec]);

    useEffect(() => { if (user?.rol === 'admin') cargarReservas(); }, [cargarReservas]);

    const cambiarEstado = async (id: number, estado: string) => {
        setUpdating(id);
        await adminApi.setEstado(id, estado);
        setReservas(prev => prev.map(r => r.idreserva === id ? {...r, estado} : r));
        adminApi.getStats().then((d:any) => setStats(d));
        setUpdating(null);
    };

    if (!user || user.rol !== 'admin') return null;

    return (
        <div className="admin-page">
            {/* Header */}
            <div className="admin-header">
                <div className="container">
                    <h1>Panel de <span className="gold-text">Administración</span></h1>
                    <p className="admin-sub">Gestión de reservas · GestionBarber</p>
                </div>
            </div>

            <div className="container">
                {/* Stats */}
                {stats && (
                    <div className="admin-stats scroll-reveal">
                        <StatCard label="Total reservas"  value={stats.total}      color="#D4AF37" />
                        <StatCard label="Pendientes"       value={stats.pendientes}  color="#f59e0b" />
                        <StatCard label="Confirmadas"      value={stats.confirmadas} color="#10b981" />
                        <StatCard label="Realizadas"       value={stats.realizadas}  color="#6366f1" />
                        <StatCard label="Canceladas"       value={stats.canceladas}  color="#ef4444" />
                        <StatCard label="Clientes"         value={stats.clientes}    color="#a0a0a0" />
                    </div>
                )}

                {/* Filtros */}
                <div className="admin-filters scroll-reveal">
                    <select className="form-input admin-select" value={filtroEst}
                        onChange={e => setFiltroEst(e.target.value)}>
                        <option value="">Todos los estados</option>
                        {ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                    <input type="date" className="form-input admin-date" value={filtroFec}
                        onChange={e => setFiltroFec(e.target.value)} />
                    <button className="btn btn-outline btn-sm" onClick={() => { setFiltroEst(''); setFiltroFec(''); }}>
                        Limpiar filtros
                    </button>
                </div>

                {/* Tabla */}
                <div className="admin-table-wrap scroll-reveal">
                    {loading && <div className="admin-loading">Cargando...</div>}
                    {!loading && reservas.length === 0 && (
                        <div className="admin-empty">No hay reservas con esos filtros.</div>
                    )}
                    {!loading && reservas.length > 0 && (
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>#</th><th>Cliente</th><th>Contacto</th>
                                    <th>Profesional</th><th>Fecha</th><th>Hora</th>
                                    <th>Servicios</th><th>Total</th><th>Estado</th><th>Acción</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reservas.map(r => (
                                    <tr key={r.idreserva} className={`estado-row ${r.estado}`}>
                                        <td className="gold-text">#{r.idreserva}</td>
                                        <td><strong>{r.cliente_nombre}</strong></td>
                                        <td className="contacto-cell">
                                            <span>{r.cliente_email}</span>
                                            <span className="tel">{r.cliente_tel}</span>
                                        </td>
                                        <td>{r.empleado_nombre}</td>
                                        <td>{r.fecha}</td>
                                        <td>{r.horainicio}–{r.horafin}</td>
                                        <td className="servicios-cell">{r.servicios}</td>
                                        <td className="gold-text">{r.total}€</td>
                                        <td>
                                            <span className="estado-badge"
                                                style={{color: ESTADO_COLOR[r.estado]}}>
                                                ● {r.estado}
                                            </span>
                                        </td>
                                        <td>
                                            <select className="estado-select"
                                                value={r.estado}
                                                disabled={updating === r.idreserva}
                                                onChange={e => cambiarEstado(r.idreserva, e.target.value)}>
                                                {ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
