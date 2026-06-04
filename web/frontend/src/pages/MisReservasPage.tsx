import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { reservasApi } from '../api';

interface Reserva {
    idreserva: number; fecha: string; horainicio: string;
    horafin: string; estado: string; servicios: number[];
}

const ESTADO_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
    pendiente:    { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  label: 'Pendiente'     },
    confirmada:   { color: '#10b981', bg: 'rgba(16,185,129,0.12)',  label: 'Confirmada'    },
    cancelada:    { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   label: 'Cancelada'     },
    realizada:    { color: '#6366f1', bg: 'rgba(99,102,241,0.12)',  label: 'Realizada'     },
    nopresentado: { color: '#9ca3af', bg: 'rgba(156,163,175,0.12)', label: 'No presentado' },
};

const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DIAS  = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

function parseFecha(fecha: string) {
    const d = new Date(fecha + 'T00:00:00');
    return {
        dia:     d.getDate(),
        mes:     MESES[d.getMonth()],
        anio:    d.getFullYear(),
        weekday: DIAS[d.getDay()],
    };
}

function formatHora(h: string) { return h.slice(0, 5); }

const s = {
    page: {
        paddingTop: '120px',
        paddingBottom: '80px',
        minHeight: '100vh',
        background: 'var(--color-bg-primary, #0d0d0d)',
    } as React.CSSProperties,
    container: {
        maxWidth: '680px',
        margin: '0 auto',
        padding: '0 20px',
    } as React.CSSProperties,
    header: {
        textAlign: 'center' as const,
        marginBottom: '36px',
    },
    title: {
        fontFamily: 'Georgia, serif',
        fontSize: '2.2rem',
        color: '#eee',
        marginBottom: '6px',
    },
    gold: { color: '#D4AF37' },
    subtitle: {
        color: '#888',
        fontSize: '0.9rem',
    },
    stats: {
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '12px',
        marginBottom: '48px',
    } as React.CSSProperties,
    statCard: {
        background: '#1a1a1a',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '12px',
        padding: '16px 10px',
        textAlign: 'center' as const,
    },
    statN: {
        display: 'block',
        fontSize: '1.9rem',
        fontFamily: 'Georgia, serif',
        color: '#D4AF37',
        lineHeight: 1,
    },
    statL: {
        display: 'block',
        fontSize: '0.68rem',
        color: '#666',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.08em',
        marginTop: '4px',
    },
    groupLabel: {
        fontSize: '0.72rem',
        color: '#555',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.12em',
        marginBottom: '14px',
        paddingLeft: '28px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    } as React.CSSProperties,
    groupDot: (color: string) => ({
        width: '7px', height: '7px',
        borderRadius: '50%',
        background: color,
        display: 'inline-block',
        flexShrink: 0,
    }) as React.CSSProperties,
    timeline: {
        position: 'relative' as const,
        paddingLeft: '28px',
        marginBottom: '40px',
    },
    timelineLine: {
        position: 'absolute' as const,
        left: '7px',
        top: '8px',
        bottom: '8px',
        width: '1px',
        background: '#222',
    },
    item: (active: boolean) => ({
        position: 'relative' as const,
        marginBottom: '14px',
        opacity: active ? 1 : 0.55,
    }),
    itemDot: (active: boolean) => ({
        position: 'absolute' as const,
        left: '-22px',
        top: '14px',
        width: '9px',
        height: '9px',
        borderRadius: '50%',
        background: active ? '#D4AF37' : '#333',
        border: '2px solid #0d0d0d',
        zIndex: 1,
    }),
    itemCard: (active: boolean) => ({
        background: '#1a1a1a',
        borderRadius: '12px',
        padding: '14px 16px',
        borderLeft: `2px solid ${active ? '#D4AF37' : '#252525'}`,
    }),
    itemTop: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '6px',
    } as React.CSSProperties,
    itemFecha: {
        fontSize: '0.9rem',
        color: '#ddd',
        fontWeight: 500,
        textTransform: 'capitalize' as const,
    },
    badge: (cfg: { color: string; bg: string }) => ({
        fontSize: '0.68rem',
        fontWeight: 600,
        padding: '3px 9px',
        borderRadius: '99px',
        color: cfg.color,
        background: cfg.bg,
        textTransform: 'uppercase' as const,
        letterSpacing: '0.05em',
        whiteSpace: 'nowrap' as const,
    }),
    itemHora: {
        fontSize: '0.82rem',
        color: '#888',
        marginBottom: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
    } as React.CSSProperties,
    horaIcon: { color: '#D4AF37', fontSize: '0.9rem' },
    btnCancel: {
        width: '100%',
        background: 'transparent',
        border: '1px solid rgba(239,68,68,0.3)',
        color: '#ef4444',
        borderRadius: '8px',
        padding: '8px',
        fontSize: '0.8rem',
        cursor: 'pointer',
        letterSpacing: '0.04em',
        transition: 'background 0.2s',
    } as React.CSSProperties,
    empty: {
        textAlign: 'center' as const,
        padding: '80px 20px',
    },
    emptyIcon: { fontSize: '3rem', opacity: 0.2, marginBottom: '16px' },
    emptyTitle: { color: '#ddd', fontSize: '1.3rem', marginBottom: '10px' },
    emptyText: { color: '#666', marginBottom: '28px' },
    btnGold: {
        display: 'inline-block',
        background: '#D4AF37',
        color: '#111',
        border: 'none',
        borderRadius: '8px',
        padding: '11px 28px',
        fontSize: '0.85rem',
        fontWeight: 600,
        cursor: 'pointer',
        letterSpacing: '0.05em',
        textDecoration: 'none',
    } as React.CSSProperties,
    spinner: {
        display: 'flex',
        flexDirection: 'column' as const,
        alignItems: 'center',
        gap: '14px',
        padding: '60px 0',
        color: '#666',
    },
    spinnerRing: {
        width: '34px', height: '34px',
        border: '3px solid rgba(212,175,55,0.15)',
        borderTopColor: '#D4AF37',
        borderRadius: '50%',
        animation: 'mr-spin 0.8s linear infinite',
    } as React.CSSProperties,
};

const MisReservasPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [reservas, setReservas]     = useState<Reserva[]>([]);
    const [loading, setLoading]       = useState(true);
    const [cancelando, setCancelando] = useState<number | null>(null);

    useEffect(() => {
        if (!user) { navigate('/auth'); return; }
        reservasApi.misReservas()
            .then((d: any) => setReservas(Array.isArray(d) ? d : []))
            .finally(() => setLoading(false));
    }, [user]);

    const cancelar = async (id: number) => {
        if (!confirm('¿Cancelar esta reserva?')) return;
        setCancelando(id);
        await reservasApi.cancelar(id);
        setReservas(prev => prev.map(r => r.idreserva === id ? { ...r, estado: 'cancelada' } : r));
        setCancelando(null);
    };

    const hoy      = new Date().toISOString().slice(0, 10);
    const proximas = reservas.filter(r => r.fecha >= hoy && r.estado !== 'cancelada' && r.estado !== 'realizada');
    const pasadas  = reservas.filter(r => !proximas.includes(r));

    return (
        <>
            <style>{`@keyframes mr-spin { to { transform: rotate(360deg); } }`}</style>
            <section style={s.page}>
                <div style={s.container}>

                    {/* Cabecera */}
                    <div style={s.header}>
                        <h2 style={s.title}>Mis <span style={s.gold}>Reservas</span></h2>
                        <p style={s.subtitle}>Gestiona tus citas en GestionBarber</p>
                    </div>

                    {/* Stats */}
                    {!loading && reservas.length > 0 && (
                        <div style={s.stats}>
                            {[
                                { n: reservas.length, l: 'Total', c: '#D4AF37' },
                                { n: proximas.length, l: 'Próximas', c: '#f59e0b' },
                                { n: reservas.filter(r => r.estado === 'realizada').length, l: 'Realizadas', c: '#6366f1' },
                                { n: reservas.filter(r => r.estado === 'cancelada').length, l: 'Canceladas', c: '#ef4444' },
                            ].map(({ n, l, c }) => (
                                <div key={l} style={s.statCard}>
                                    <span style={{ ...s.statN, color: c }}>{n}</span>
                                    <span style={s.statL}>{l}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Loading */}
                    {loading && (
                        <div style={s.spinner}>
                            <div style={s.spinnerRing} />
                            <span>Cargando reservas...</span>
                        </div>
                    )}

                    {/* Empty */}
                    {!loading && reservas.length === 0 && (
                        <div style={s.empty}>
                            <div style={s.emptyIcon}>✂</div>
                            <h3 style={s.emptyTitle}>Aún no tienes reservas</h3>
                            <p style={s.emptyText}>Reserva tu primera cita y te esperamos en GestionBarber.</p>
                            <a href="/booking" style={s.btnGold}>Reservar ahora</a>
                        </div>
                    )}

                    {/* Timeline próximas */}
                    {!loading && proximas.length > 0 && (
                        <>
                            <div style={s.groupLabel}>
                                <span style={s.groupDot('#f59e0b')} />
                                Próximas citas
                            </div>
                            <div style={s.timeline}>
                                <div style={s.timelineLine} />
                                {proximas.map(r => {
                                    const cfg = ESTADO_CONFIG[r.estado] ?? ESTADO_CONFIG.pendiente;
                                    const f   = parseFecha(r.fecha);
                                    return (
                                        <div key={r.idreserva} style={s.item(true)}>
                                            <div style={s.itemDot(true)} />
                                            <div style={s.itemCard(true)}>
                                                <div style={s.itemTop}>
                                                    <span style={s.itemFecha}>
                                                        {f.weekday} {f.dia} de {f.mes} {f.anio}
                                                    </span>
                                                    <span style={s.badge(cfg)}>{cfg.label}</span>
                                                </div>
                                                <div style={s.itemHora}>
                                                    <span style={s.horaIcon}>◷</span>
                                                    {formatHora(r.horainicio)} – {formatHora(r.horafin)}
                                                    <span style={{ color: '#555', marginLeft: '6px', fontSize: '0.75rem' }}>
                                                        · Reserva #{r.idreserva}
                                                    </span>
                                                </div>
                                                {(r.estado === 'pendiente' || r.estado === 'confirmada') && (
                                                    <button
                                                        style={s.btnCancel}
                                                        onClick={() => cancelar(r.idreserva)}
                                                        disabled={cancelando === r.idreserva}
                                                    >
                                                        {cancelando === r.idreserva ? 'Cancelando...' : 'Cancelar cita'}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}

                    {/* Timeline historial */}
                    {!loading && pasadas.length > 0 && (
                        <>
                            <div style={s.groupLabel}>
                                <span style={s.groupDot('#444')} />
                                Historial
                            </div>
                            <div style={s.timeline}>
                                <div style={s.timelineLine} />
                                {pasadas.map(r => {
                                    const cfg = ESTADO_CONFIG[r.estado] ?? ESTADO_CONFIG.realizada;
                                    const f   = parseFecha(r.fecha);
                                    return (
                                        <div key={r.idreserva} style={s.item(false)}>
                                            <div style={s.itemDot(false)} />
                                            <div style={s.itemCard(false)}>
                                                <div style={s.itemTop}>
                                                    <span style={s.itemFecha}>
                                                        {f.weekday} {f.dia} de {f.mes} {f.anio}
                                                    </span>
                                                    <span style={s.badge(cfg)}>{cfg.label}</span>
                                                </div>
                                                <div style={s.itemHora}>
                                                    <span style={s.horaIcon}>◷</span>
                                                    {formatHora(r.horainicio)} – {formatHora(r.horafin)}
                                                    <span style={{ color: '#555', marginLeft: '6px', fontSize: '0.75rem' }}>
                                                        · Reserva #{r.idreserva}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}

                </div>
            </section>
        </>
    );
};

export default MisReservasPage;
