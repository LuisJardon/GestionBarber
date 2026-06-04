const ContactPage = () => {
    return (
        <section id="contact" className="section">
            <div className="container">
                <div className="contact-grid">
                    <div className="contact-info scroll-reveal">
                        <h2 className="section-title">Visítanos</h2>
                        <p><i className="fa-solid fa-location-dot gold-icon"></i> Calle de la Moda, 123, Madrid</p>
                        <p><i className="fa-solid fa-phone gold-icon"></i> +34 912 345 678</p>
                        <p><i className="fa-solid fa-envelope gold-icon"></i> info@gestionbarber.com</p>

                        <h3 className="mt-4">Horario</h3>
                        <ul className="hours-list">
                            <li><span>Lunes - Viernes:</span> 10:00 - 20:00</li>
                            <li><span>Sábado:</span> 10:00 - 14:00</li>
                            <li><span>Domingo:</span> Cerrado</li>
                        </ul>

                        <div className="social-links mt-4">
                            <a href="#"><i className="fa-brands fa-instagram"></i></a>
                            <a href="#"><i className="fa-brands fa-facebook-f"></i></a>
                            <a href="#"><i className="fa-brands fa-twitter"></i></a>
                        </div>
                    </div>

                    <div className="map-container scroll-reveal delay-200">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3037.123456789!2d-3.703790!3d40.416775!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd422997800a3c81%3A0xc436dec1618c2269!2sPuerta%20del%20Sol!5e0!3m2!1ses!2ses!4v1620000000000!5m2!1ses!2ses"
                            width="100%" height="100%" style={{ border: 0 }} allowFullScreen={true} loading="lazy"></iframe>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ContactPage;
