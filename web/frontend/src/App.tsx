import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useScrollReveal } from './hooks/useScrollReveal';
import Header from './components/Header';
import Footer from './components/Footer';
import ChatBot from './components/ChatBot';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import ProductsPage from './pages/ProductsPage';
import TeamPage from './pages/TeamPage';
import GalleryPage from './pages/GalleryPage';
import BookingPage from './pages/BookingPage';
import ContactPage from './pages/ContactPage';
import AuthPage from './pages/AuthPage';
import MisReservasPage from './pages/MisReservasPage';
import AdminPage from './pages/admin/AdminPage';

const ScrollToTop = () => {
    const { pathname } = useLocation();
    useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
    return null;
};

const AppContent = () => {
    useScrollReveal();
    return (
        <>
            <main>
                <Routes>
                    <Route path="/"              element={<HomePage />} />
                    <Route path="/services"      element={<ServicesPage />} />
                    <Route path="/products"      element={<ProductsPage />} />
                    <Route path="/team"          element={<TeamPage />} />
                    <Route path="/gallery"       element={<GalleryPage />} />
                    <Route path="/booking"       element={<BookingPage />} />
                    <Route path="/contact"       element={<ContactPage />} />
                    <Route path="/auth"          element={<AuthPage />} />
                    <Route path="/mis-reservas"  element={<MisReservasPage />} />
                    <Route path="/admin"         element={<AdminPage />} />
                </Routes>
            </main>
            <ChatBot />
        </>
    );
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <ScrollToTop />
                <Header />
                <AppContent />
                <Footer />
            </Router>
        </AuthProvider>
    );
}

export default App;
