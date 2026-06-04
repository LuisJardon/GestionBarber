import { services } from '../data';

const ServicesPage = () => {
    return (
        <section id="services" className="section">
            <div className="container">
                <h2 className="section-title text-center">Nuestros <span className="gold-text">Servicios</span></h2>
                <p className="section-subtitle text-center">Cuidado experto para tu cabello y estilo.</p>

                <div className="services-grid">
                    {services.map((service) => (
                        <div key={service.id} className={`service-card scroll-reveal ${service.delay || ''}`}>
                            <div className="service-image">
                                <img src={service.image} alt={service.title} />
                            </div>
                            <div className="service-info">
                                <i className={`${service.icon} service-icon`}></i>
                                <h3>{service.title}</h3>
                                <p>{service.description}</p>
                                <span className="price">{service.price}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ServicesPage;
