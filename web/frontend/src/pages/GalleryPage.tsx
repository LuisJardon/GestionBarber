const GalleryPage = () => {
    const items = [
        { id:1, title:'Vanguardia',       image:'/assets/gallery_1.png' },
        { id:2, title:'Nupcial',          image:'/assets/gallery_2.png' },
        { id:3, title:'Urbano',           image:'/assets/gallery_3.png' },
        { id:4, title:'Coloración',       image:'/assets/service_color.png' },
        { id:5, title:'Barbería clásica', image:'/assets/service_barber.png' },
        { id:6, title:'Tratamientos',     image:'/assets/service_treatment.png' },
    ];

    return (
        <section id="gallery" className="section bg-darker">
            <div className="container">
                <h2 className="section-title text-center">
                    Galería de <span className="gold-text">Trabajos</span>
                </h2>
                <p className="section-subtitle text-center">
                    Cada corte, una historia. Cada cliente, una obra de arte.
                </p>

                {/* Grid principal — 3 columnas simétricas */}
                <div className="gallery-grid-sym">
                    {items.map((item, i) => (
                        <div key={item.id} className={`gallery-item-sym scroll-reveal ${i % 2 === 1 ? 'tall' : ''}`}>
                            <img src={item.image} alt={item.title} />
                            <div className="gallery-overlay-sym">
                                <p>{item.title}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default GalleryPage;
