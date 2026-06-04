import Hero from '../components/Hero';
import { testimonials, tendencias } from '../data';

const TestimonialsSection = () => (
    <section id="testimonials" className="section">
        <div className="container">
            <h2 className="section-title text-center">Lo que dicen <span className="gold-text">Ellos</span></h2>
            <div className="testimonials-grid">
                {testimonials.map((t) => (
                    <div key={t.id} className={`testimonial-card scroll-reveal ${t.delay || ''}`}>
                        <div className="stars">
                            <i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i>
                            <i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i>
                            <i className="fa-solid fa-star"></i>
                        </div>
                        <p className="testimonial-text">"{t.text}"</p>
                        <div className="client-info">
                            <div className="client-avatar"><i className="fa-solid fa-user"></i></div>
                            <div className="client-details">
                                <h4>{t.author}</h4>
                                <span>{t.type}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </section>
);

const TendenciasSection = () => (
    <section id="tendencias" className="section bg-darker">
        <div className="container">
            <h2 className="section-title text-center">Últimas <span className="gold-text">Tendencias</span></h2>
            <div className="tendencias-grid">
                {tendencias.map((t) => (
                    <div key={t.id} className={`tendencia-card scroll-reveal ${t.delay || ''}`}>
                        <div className="tendencia-image">
                            <img src={t.image} alt={t.title} />
                        </div>
                        <div className="tendencia-nombre">
                            <h3>{t.title}</h3>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </section>
);

const HomePage = () => (
    <>
        <Hero />
        <TestimonialsSection />
        <TendenciasSection />
    </>
);

export default HomePage;
