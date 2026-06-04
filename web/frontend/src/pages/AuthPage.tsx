import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL ?? '';

const AuthPage = () => {
    const { login, register } = useAuth();
    const navigate = useNavigate();
    const [modo, setModo]           = useState<'login' | 'register'>('login');
    const [nombre, setNombre]       = useState('');
    const [email, setEmail]         = useState('');
    const [telefono, setTel]        = useState('');
    const [password, setPass]       = useState('');
    const [error, setError]         = useState('');
    const [loading, setLoading]     = useState(false);
    const [recuperando, setRecup]   = useState(false);
    const [recovEmail, setRecEmail] = useState('');
    const [recovMsg, setRecovMsg]   = useState('');
    const [recovLoading, setRecovL] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            if (modo === 'login') {
                await login(email, password);
            } else {
                await register({ nombre, email, password, telefono });
            }
            navigate('/');
        } catch (err: any) {
            setError(err.message || 'Error desconocido');
        } finally {
            setLoading(false);
        }
    };

    const handleRecuperar = async (e: React.FormEvent) => {
        e.preventDefault();
        setRecovMsg(''); setRecovL(true);
        try {
            const res = await fetch(`${API}/auth/recuperar-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: recovEmail }),
            });
            const data = await res.json();
            setRecovMsg(data.mensaje || 'Correo enviado.');
        } catch {
            setRecovMsg('Error al conectar. Inténtalo de nuevo.');
        } finally {
            setRecovL(false);
        }
    };

    return (
        <section className="section auth-section">
            <div className="container">
                <h2 className="section-title text-center">
                    {modo === 'login' ? 'Iniciar ' : 'Regis'}
                    <span className="gold-text">{modo === 'login' ? 'Sesión' : 'trarse'}</span>
                </h2>

                {/* Modal recuperar contraseña */}
                {recuperando && (
                    <div className="recov-overlay" onClick={() => { setRecup(false); setRecovMsg(''); }}>
                        <div className="recov-modal" onClick={e => e.stopPropagation()}>
                            <h3>Recuperar contraseña</h3>
                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                Introduce tu email y te enviaremos una contraseña temporal.
                            </p>
                            <form onSubmit={handleRecuperar}>
                                <input className="form-input" type="email" placeholder="Tu email *"
                                    value={recovEmail} onChange={e => setRecEmail(e.target.value)} required />
                                {recovMsg && <p style={{ color: '#D4AF37', fontSize: '0.85rem', marginTop: '0.5rem' }}>{recovMsg}</p>}
                                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                                    <button type="submit" className="btn btn-gold" disabled={recovLoading}>
                                        {recovLoading ? 'Enviando...' : 'Enviar'}
                                    </button>
                                    <button type="button" className="btn btn-outline"
                                        onClick={() => { setRecup(false); setRecovMsg(''); }}>
                                        Cancelar
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                <div className="auth-layout">

                    {/* Panel izquierdo — decorativo */}
                    <div className="auth-deco">
                        <div className="auth-deco-inner">
                            <div className="auth-deco-logo">
                                Gestion<span>Barber</span>
                            </div>
                            <p className="auth-deco-tagline">
                                Tu estilo, tu identidad.<br />Reserva en segundos.
                            </p>
                            <ul className="auth-deco-list">
                                <li>✓ Reservas online 24/7</li>
                                <li>✓ Confirmación por email</li>
                                <li>✓ Gestiona tus citas fácilmente</li>
                                <li>✓ Elige tu profesional favorito</li>
                            </ul>
                        </div>
                    </div>

                    {/* Panel derecho — formulario */}
                    <div className="auth-widget">
                        <div className="auth-tabs">
                            <button
                                className={`auth-tab ${modo === 'login' ? 'active' : ''}`}
                                onClick={() => { setModo('login'); setError(''); }}>
                                Iniciar Sesión
                            </button>
                            <button
                                className={`auth-tab ${modo === 'register' ? 'active' : ''}`}
                                onClick={() => { setModo('register'); setError(''); }}>
                                Registrarse
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="auth-form">
                            {error && <p className="auth-error">{error}</p>}

                            {modo === 'register' && (
                                <>
                                    <input className="form-input" type="text"
                                        placeholder="Nombre completo *"
                                        value={nombre} onChange={e => setNombre(e.target.value)} required />
                                    <input className="form-input" type="tel"
                                        placeholder="Teléfono (opcional)"
                                        value={telefono} onChange={e => setTel(e.target.value)} />
                                </>
                            )}

                            <input className="form-input" type="email" placeholder="Email *"
                                value={email} onChange={e => setEmail(e.target.value)} required />
                            <input className="form-input" type="password" placeholder="Contraseña *"
                                value={password} onChange={e => setPass(e.target.value)} required />

                            <button type="submit" className="btn btn-gold btn-full" disabled={loading}>
                                {loading ? 'Cargando...' : modo === 'login' ? 'Entrar' : 'Crear cuenta'}
                            </button>

                            {modo === 'login' && (
                                <p className="auth-hint">
                                    ¿No tienes cuenta?{' '}
                                    <span className="gold-text" style={{cursor:'pointer'}}
                                        onClick={() => setModo('register')}>
                                        Regístrate gratis
                                    </span>
                                </p>
                            )}
                            {modo === 'login' && (
                                <p className="auth-hint" style={{ marginTop: '0.5rem' }}>
                                    <span className="gold-text" style={{cursor:'pointer', fontSize:'0.85rem'}}
                                        onClick={() => { setRecup(true); setRecovMsg(''); setRecEmail(''); }}>
                                        ¿Olvidaste tu contraseña?
                                    </span>
                                </p>
                            )}
                            {modo === 'register' && (
                                <p className="auth-hint">
                                    ¿Ya tienes cuenta?{' '}
                                    <span className="gold-text" style={{cursor:'pointer'}}
                                        onClick={() => setModo('login')}>
                                        Inicia sesión
                                    </span>
                                </p>
                            )}
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AuthPage;
