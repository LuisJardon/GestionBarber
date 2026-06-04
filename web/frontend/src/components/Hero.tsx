
import { Link } from 'react-router-dom';

const Hero = () => {
    return (
        <section id="home" className="hero">
            <div className="hero-bg">
                <img src="/assets/hero_bg.png" alt="Interior de peluquería de lujo" />
                {/* Note: In Vite dev, /assets/... might be mapped to public/assets. 
            If I moved assets to public/assets, then src="/assets/hero_bg.png" is correct.
            But wait, the user's legacy structure had assets/ as a folder. I moved it to public/.
            So public/assets/... -> URL /assets/... 
            But checking my move command: `mv legacy/assets public/`
            So now it is `public/assets/hero_bg.png`.
            So the URL is `/assets/hero_bg.png`.
        */}
                <div className="overlay"></div>
            </div>
            <div className="container hero-content fade-in-up">
                <h1>Transforma tu Estilo.<br />Vive la <span className="gold-text">Experiencia.</span></h1>
                <p>Descubre un espacio donde la elegancia y el arte se encuentran para realzar tu belleza natural.</p>
                <Link to="/booking" className="btn btn-gold btn-large">RESERVAR AHORA</Link>
            </div>
        </section>
    );
};

export default Hero;
