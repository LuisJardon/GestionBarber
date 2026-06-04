import { products } from '../data';

const ProductsPage = () => {
    return (
        <section id="products" className="section bg-darker">
            <div className="container">
                <h2 className="section-title text-center">Productos <span className="gold-text">Destacados</span></h2>
                <p className="section-subtitle text-center">Lleva la experiencia GestionBarber a tu hogar.</p>

                <div className="products-grid">
                    {products.map((product) => (
                        <div key={product.id} className={`product-card scroll-reveal ${product.delay || ''}`}>
                            <div className="product-image">
                                <img src={product.image} alt={product.name} />
                            </div>
                            <div className="product-info">
                                <h3>{product.name}</h3>
                                <p>{product.description}</p>
                                <span className="price">{product.price}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ProductsPage;
