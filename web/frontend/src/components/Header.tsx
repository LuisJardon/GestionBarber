import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useScrollPosition } from '../hooks/useScrollPosition';
import { useAuth } from '../context/AuthContext';

const Header = () => {
    const scrolled = useScrollPosition(50);
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const headerRef = useRef<HTMLElement>(null);

    const navLinks = [
        { path: '/',         label: 'Inicio' },
        { path: '/services', label: 'Servicios' },
        { path: '/team',     label: 'Equipo' },
        { path: '/gallery',  label: 'Galería' },
        { path: '/products', label: 'Productos' },
        { path: '/contact',  label: 'Contacto' },
    ];

    // Cierra el menú al tocar fuera del header
    useEffect(() => {
        if (!menuOpen) return;
        const handleClickOutside = (e: MouseEvent | TouchEvent) => {
            if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('touchstart', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, [menuOpen]);

    // Cierra el menú al cambiar de ruta
    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);

    const handleLogout = () => { logout(); navigate('/'); setMenuOpen(false); };

    return (
        <header ref={headerRef} className={`header ${scrolled ? 'scrolled' : ''}`} id="header">
            <div className="header-container container">
                <Link to="/" className="logo">
                    Gestion<span className="gold-text">Barber</span>
                </Link>

                <nav className={`nav-menu ${menuOpen ? 'active' : ''}`}>
                    <ul>
                        {navLinks.map(l => (
                            <li key={l.path}>
                                <Link to={l.path}
                                    className={location.pathname === l.path ? 'active' : ''}
                                    onClick={() => setMenuOpen(false)}>
                                    {l.label}
                                </Link>
                            </li>
                        ))}
                        {/* Links extra visibles solo en mobile dentro del menú */}
                        <li className="mobile-only-nav">
                            <Link to="/booking"
                                className={location.pathname === "/booking" ? "active btn-gold-nav" : "btn-gold-nav"}
                                onClick={() => setMenuOpen(false)}>
                                ✂️ Reservar Cita
                            </Link>
                        </li>
                        {user && (
                            <li className="mobile-only-nav">
                                <Link to="/mis-reservas" onClick={() => setMenuOpen(false)}>
                                    Mis Citas
                                </Link>
                            </li>
                        )}
                        {user?.rol === "admin" && (
                            <li className="mobile-only-nav">
                                <Link to="/admin" onClick={() => setMenuOpen(false)}>
                                    ⚙️ Admin
                                </Link>
                            </li>
                        )}
                        {user && (
                            <li className="mobile-only-nav">
                                <button onClick={handleLogout} style={{background:"none",border:"none",color:"var(--color-gold)",cursor:"pointer",fontSize:"1rem"}}>
                                    Cerrar sesión
                                </button>
                            </li>
                        )}
                        {!user && (
                            <li className="mobile-only-nav">
                                <Link to="/auth" onClick={() => setMenuOpen(false)}>
                                    Entrar
                                </Link>
                            </li>
                        )}
                    </ul>
                </nav>

                <div className="header-actions" style={{display:'flex', alignItems:'center', gap:'10px'}}>
                    {user?.rol === 'admin' && (
                        <Link to="/admin" className="admin-link" onClick={() => setMenuOpen(false)}>
                            ⚙️ Admin
                        </Link>
                    )}
                    {user ? (
                        <>
                            <Link to="/mis-reservas" className="btn btn-outline btn-sm"
                                onClick={() => setMenuOpen(false)}>
                                Mis Citas
                            </Link>
                            <button onClick={handleLogout} className="btn btn-outline btn-sm">
                                Salir
                            </button>
                        </>
                    ) : (
                        <Link to="/auth" className="btn btn-outline btn-sm"
                            onClick={() => setMenuOpen(false)}>
                            Entrar
                        </Link>
                    )}
                    <Link to="/booking" className="btn btn-gold btn-sm"
                        onClick={() => setMenuOpen(false)}>
                        Reservar
                    </Link>
                    <button
                        className={`hamburger ${menuOpen ? 'open' : ''}`}
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Menú"
                        aria-expanded={menuOpen}>
                        <span className="bar"></span>
                        <span className="bar"></span>
                        <span className="bar"></span>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
