import { useState, useEffect } from 'react';
import { empleadosApi, serviciosApi, disponibilidadApi, citasApi, reservasApi } from '../api';
import { useAuth } from '../context/AuthContext';

interface Servicio { idservicio: number; nombre: string; precio: number; duracionminutos: number; }
interface Empleado { idempleado: number; nombre: string; especialidad: string; apellidos?: string; }
interface Slot     { hora: string; disponible: boolean; }

type Estado = 'formulario' | 'loading' | 'exito' | 'error';

const FOTOS_EMPLEADOS: Record<string, string> = {
    'Carlos': '/assets/stylist_2.png',
    'Sofia':  '/assets/stylist_3.png',
    'Sofía':  '/assets/stylist_3.png',
    'Elena':  '/assets/stylist_1.png',
    'Marco':  '/assets/stylist_2.png',
};

const getFoto = (nombre: string): string | null => {
    const key = Object.keys(FOTOS_EMPLEADOS).find(k =>
        nombre.toLowerCase().startsWith(k.toLowerCase())
    );
    return key ? FOTOS_EMPLEADOS[key] : null;
};

const BookingPage = () => {
    const { user } = useAuth();
    const [step, setStep]         = useState(1);
    const [servicios, setServs]   = useState<Servicio[]>([]);
    const [empleados, setEmps]    = useState<Empleado[]>([]);
    const [slots, setSlots]       = useState<Slot[]>([]);
    const [selServs, setSelServs] = useState<number[]>([]);
    const [selEmp, setSelEmp]     = useState<number | null>(null);
    const [fecha, setFecha]       = useState('');
    const [hora, setHora]         = useState('');
    const [nombre, setNombre]     = useState('');
    const [email, setEmail]       = useState('');
    const [telefono, setTel]      = useState('');
    const [estado, setEstado]     = useState<Estado>('formulario');
    const [mensaje, setMensaje]   = useState('');
    const [idReserva, setIdRes]   = useState<number | null>(null);

    const cargarDatos = () => {
        serviciosApi.listar()
            .then((d: any) => setServs(Array.isArray(d) ? d : []))
            .catch(() => setServs([]));
        empleadosApi.listar()
            .then((d: any) => setEmps(Array.isArray(d) ? d : []))
            .catch(() => setEmps([]));
    };

    useEffect(() => { cargarDatos(); }, []);

    useEffect(() => {
        if (!selEmp || !fecha) return;
        setSlots([]); setHora('');
        disponibilidadApi.consultar(selEmp, fecha)
            .then((d: any) => setSlots(d?.slots ?? []))
            .catch(() => setSlots([]));
    }, [selEmp, fecha]);

    const toggleServ = (id: number) =>
        setSelServs(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

    const totalPrecio = servicios
        .filter(s => selServs.includes(s.idservicio))
        .reduce((acc, s) => acc + Number(s.precio), 0);

    const resetForm = () => {
        setStep(1); setSelServs([]); setSelEmp(null);
        setFecha(''); setHora('');
        setNombre(''); setEmail(''); setTel('');
        setSlots([]); setMensaje(''); setIdRes(null);
        setEstado('formulario');
        cargarDatos();
    };


    const handleSubmit = async () => {
        if (!nombre.trim() || !email.trim() || !telefono.trim()) {
            setMensaje('Por favor rellena todos los campos.'); return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            setMensaje('Introduce un email válido (ej: nombre@correo.com).'); return;
        }
        const telLimpio = telefono.trim().replace(/\s/g, '');
        if (!/^\+?[0-9]{7,15}$/.test(telLimpio)) {
            setMensaje('Introduce un teléfono válido (solo números, mínimo 7 dígitos).'); return;
        }
        if (!selEmp || !fecha || !hora || selServs.length === 0) {
            setMensaje('Faltan datos de la cita. Vuelve atras y revisa.'); return;
        }
        setEstado('loading'); setMensaje('');
        try {
            let res: any;
            const token = localStorage.getItem('token');
            if (token && user) {
                res = await reservasApi.crear({
                    idempleado: selEmp, fecha, horainicio: hora, servicios: selServs,
                });
                if (res && res.idreserva) {
                    res = { ok: true, mensaje: 'Cita registrada. La veras en Mis Citas.', idreserva: res.idreserva };
                }
            } else {
                res = await citasApi.crear({
                    nombre: nombre.trim(), email: email.trim(), telefono: telefono.trim(),
                    idempleado: selEmp, fecha, horainicio: hora, servicios: selServs,
                });
            }
            if (res && res.ok === true) {
                setIdRes(res.idreserva ?? null);
                setMensaje(res.mensaje || 'Cita registrada correctamente');
                setEstado('exito');
            } else {
                setMensaje(res?.detail || res?.mensaje || 'Error inesperado al reservar.');
                setEstado('error');
            }
        } catch (e: any) {
            setMensaje(e.message || 'Error de conexion. Intentalo de nuevo.');
            setEstado('error');
        }
    };

    // Pantalla de exito
    if (estado === 'exito') {
        const empNombre    = empleados.find(e => e.idempleado === selEmp)?.nombre ?? '';
        const servsNombres = servicios
            .filter(s => selServs.includes(s.idservicio))
            .map(s => s.nombre).join(', ');

        return (
            <section className="section booking-section">
                <div className="container text-center">
                    <div className="booking-exito">
                        <span className="exito-icon">&#10003;</span>
                        <h2 className="exito-titulo">Cita <span className="gold-text">Confirmada</span></h2>
                        {idReserva && (
                            <span className="exito-id">
                                Referencia: <strong className="gold-text">#{idReserva}</strong>
                            </span>
                        )}
                        <p className="exito-mensaje">
                            Email de confirmacion enviado a<br />
                            <strong className="gold-text">{email}</strong>
                        </p>
                        <hr className="exito-divider" />
                        <div className="exito-detalle">
                            <p><strong>Servicios:</strong> {servsNombres}</p>
                            <p><strong>Profesional:</strong> {empNombre}</p>
                            <p><strong>Fecha:</strong> {fecha} a las {hora}</p>
                            <p><strong>Total estimado:</strong> <span className="gold-text">{totalPrecio}&euro;</span></p>
                        </div>
                        <p className="exito-sub">
                            Nos pondremos en contacto contigo para confirmar la cita.<br />
                            Si necesitas cancelar, responde al email recibido.
                        </p>
                        <button className="btn btn-gold" style={{ marginTop: '1.5rem' }} onClick={resetForm}>
                            Reservar otra cita
                        </button>
                    </div>
                </div>
            </section>
        );
    }


    return (
        <section className="section booking-section">
            <div className="container text-center">
                <h2 className="section-title">Reserva tu <span className="gold-text">Cita</span></h2>
                <p className="mb-4">Sin registro. Rellena el formulario y te confirmamos por email.</p>

                <div className="booking-steps">
                    {['Servicio', 'Profesional', 'Fecha y Hora', 'Tus datos'].map((label, i) => (
                        <div key={i} className={`booking-step ${step === i+1 ? 'active' : ''} ${step > i+1 ? 'done' : ''}`}>
                            <div className="step-circle">{step > i+1 ? '✓' : i+1}</div>
                            <span className="step-label">{label}</span>
                        </div>
                    ))}
                </div>

                {mensaje && estado !== 'exito' && (
                    <div className={`booking-mensaje ${estado === 'error' ? 'error' : ''}`}>{mensaje}</div>
                )}
                {estado === 'error' && (
                    <div style={{ marginBottom: '1rem' }}>
                        <button className="btn btn-gold" onClick={() => setEstado('formulario')}>Reintentar</button>
                    </div>
                )}

                <div className="booking-widget scroll-reveal">

                    {/* PASO 1: Servicios */}
                    {step === 1 && estado !== 'loading' && (
                        <div className="form-step active">
                            <h3>Elige tus servicios</h3>
                            {servicios.length === 0 && <p style={{ color: 'var(--color-text-muted)' }}>Cargando servicios...</p>}
                            <div className="service-selection">
                                {servicios.map(s => (
                                    <label key={s.idservicio} className={`service-option ${selServs.includes(s.idservicio) ? 'selected' : ''}`}>
                                        <input type="checkbox" checked={selServs.includes(s.idservicio)} onChange={() => toggleServ(s.idservicio)} />
                                        <span className="option-content">
                                            <span className="option-title">{s.nombre}</span>
                                            <span className="option-price">{s.precio}&euro; &middot; {s.duracionminutos}min</span>
                                        </span>
                                    </label>
                                ))}
                            </div>
                            {selServs.length > 0 && <p className="total-precio">Total estimado: <strong className="gold-text">{totalPrecio}&euro;</strong></p>}
                            <button className="btn btn-gold" disabled={selServs.length === 0} onClick={() => setStep(2)}>Siguiente &rarr;</button>
                        </div>
                    )}

                    {/* PASO 2: Profesional con foto */}
                    {step === 2 && estado !== 'loading' && (
                        <div className="form-step active">
                            <h3>Elige profesional</h3>
                            <div className="empleados-grid">
                                {empleados.map(e => {
                                    const foto = getFoto(e.nombre);
                                    return (
                                        <div key={e.idempleado}
                                            className={`empleado-card ${selEmp === e.idempleado ? 'selected' : ''}`}
                                            onClick={() => setSelEmp(e.idempleado)}>
                                            {foto ? (
                                                <div className="empleado-foto">
                                                    <img src={foto} alt={e.nombre} />
                                                </div>
                                            ) : (
                                                <div className="empleado-avatar">{e.nombre.charAt(0)}</div>
                                            )}
                                            <p className="empleado-nombre">{e.nombre}</p>
                                            <p className="empleado-esp">{e.especialidad || 'Estilista'}</p>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="btn-group">
                                <button className="btn btn-outline" onClick={() => setStep(1)}>&larr; Atras</button>
                                <button className="btn btn-gold" disabled={!selEmp} onClick={() => setStep(3)}>Siguiente &rarr;</button>
                            </div>
                        </div>
                    )}

                    {/* PASO 3: Fecha y hora */}
                    {step === 3 && estado !== 'loading' && (
                        <div className="form-step active">
                            <h3>Elige fecha y hora</h3>
                            <div className="date-selection">
                                <input type="date" className="form-input" value={fecha}
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={e => setFecha(e.target.value)} />
                                {fecha && slots.length === 0 && <p style={{ color: 'var(--color-text-muted)' }}>No hay horario disponible este dia.</p>}
                                {slots.length > 0 && (
                                    <div className="slots-grid">
                                        {slots.map(s => (
                                            <button key={s.hora}
                                                className={`slot-btn ${!s.disponible ? 'ocupado' : ''} ${hora === s.hora ? 'selected' : ''}`}
                                                disabled={!s.disponible} onClick={() => setHora(s.hora)}>
                                                {s.hora}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="btn-group">
                                <button className="btn btn-outline" onClick={() => setStep(2)}>&larr; Atras</button>
                                <button className="btn btn-gold" disabled={!fecha || !hora} onClick={() => setStep(4)}>Siguiente &rarr;</button>
                            </div>
                        </div>
                    )}

                    {/* PASO 4: Datos de contacto */}
                    {step === 4 && estado !== 'loading' && (
                        <div className="form-step active">
                            <h3>Tus datos de contacto</h3>
                            <p className="step-desc">La peluqueria se pondra en contacto contigo para confirmar la cita.</p>
                            <div className="personal-info">
                                <input className="form-input" type="text" placeholder="Nombre completo *"
                                    value={nombre} onChange={e => setNombre(e.target.value)} />
                                <input className="form-input" type="email" placeholder="Email *"
                                    value={email} onChange={e => setEmail(e.target.value)} />
                                <input className="form-input" type="tel" placeholder="Telefono *"
                                    value={telefono} onChange={e => setTel(e.target.value)} />
                            </div>
                            <div className="resumen-reserva">
                                <p><strong>Servicios:</strong> {servicios.filter(s => selServs.includes(s.idservicio)).map(s => s.nombre).join(', ')}</p>
                                <p><strong>Profesional:</strong> {empleados.find(e => e.idempleado === selEmp)?.nombre}</p>
                                <p><strong>Fecha:</strong> {fecha} a las {hora}</p>
                                <p><strong>Total:</strong> <span className="gold-text">{totalPrecio}&euro;</span></p>
                            </div>
                            <div className="btn-group">
                                <button className="btn btn-outline" onClick={() => setStep(3)}>&larr; Atras</button>
                                <button className="btn btn-gold" onClick={handleSubmit} disabled={estado === 'loading'}>
                                    Confirmar Cita
                                </button>
                            </div>
                        </div>
                    )}

                    {estado === 'loading' && (
                        <div className="form-step active" style={{ padding: '3rem 1rem' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>&#8987;</div>
                            <p style={{ color: 'var(--color-text-muted)' }}>Registrando tu cita...</p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default BookingPage;
