export interface Service {
    id: number; title: string; description: string; price: string; icon: string; image: string; delay?: string;
}
export interface Product {
    id: number; name: string; description: string; price: string; image: string; delay?: string;
}
export interface TeamMember {
    id: number; name: string; role: string; image: string; delay?: string;
}
export interface GalleryItem {
    id: number; title: string; image: string; delay?: string;
}
export interface Testimonial {
    id: number; text: string; author: string; type: string; delay?: string;
}
export interface Tendencia {
    id: number; title: string; image: string; delay?: string;
}

export const services: Service[] = [
    { id: 1, title: "Corte y Estilo",  description: "Cortes personalizados que resaltan tus facciones y personalidad.", price: "Desde 30€", icon: "fa-solid fa-scissors",   image: "/assets/service_cut.png",       delay: "" },
    { id: 2, title: "Coloración",      description: "Técnicas avanzadas de color, balayage y mechas para un look vibrante.", price: "Desde 50€", icon: "fa-solid fa-paintbrush", image: "/assets/service_color.png",     delay: "delay-100" },
    { id: 3, title: "Barbería",        description: "Afeitado clásico y cortes masculinos con precisión y estilo.", price: "Desde 25€", icon: "fa-solid fa-user-tie",   image: "/assets/service_barber.png",    delay: "delay-200" },
    { id: 4, title: "Tratamientos",    description: "Revitaliza tu cabello con nuestros tratamientos de hidratación profunda.", price: "Desde 40€", icon: "fa-solid fa-spa",         image: "/assets/service_treatment.png", delay: "delay-300" },
];

export const products: Product[] = [
    { id: 1, name: "Champú Gold Essence",     description: "Hidratación profunda y brillo intenso.", price: "35€", image: "/assets/product_1.png", delay: "" },
    { id: 2, name: "Elixir de Argán",         description: "Nutrición y control del frizz.",         price: "45€", image: "/assets/product_2.png", delay: "delay-100" },
    { id: 3, name: "Spray Fijación Flexible", description: "Estilo duradero sin residuos.",           price: "28€", image: "/assets/product_3.png", delay: "delay-200" },
];

export const team: TeamMember[] = [
    { id: 1, name: "Elena V.", role: "Peluquera",               image: "/assets/stylist_1.png", delay: "" },
    { id: 2, name: "Marco R.", role: "Master Barber",           image: "/assets/stylist_2.png", delay: "delay-100" },
    { id: 3, name: "Sofía L.", role: "Especialista en Color",   image: "/assets/stylist_3.png", delay: "delay-200" },
];

export const gallery: GalleryItem[] = [
    { id: 1, title: "Vanguardia", image: "/assets/gallery_1.png",     delay: "" },
    { id: 2, title: "Nupcial",    image: "/assets/gallery_2.png",     delay: "delay-100" },
    { id: 3, title: "Urbano",     image: "/assets/gallery_3.png",     delay: "delay-200" },
    { id: 4, title: "Color",      image: "/assets/service_color.png", delay: "delay-300" },
];

export const testimonials: Testimonial[] = [
    { id: 1, text: "Increíble experiencia. Elena entendió exactamente lo que quería. El ambiente es puro lujo.", author: "Ana García", type: "Cliente VIP",      delay: "" },
    { id: 2, text: "La mejor barbería de Madrid. Marco es un artista con la navaja. Recomendado 100%.",          author: "Carlos M.",  type: "Cliente Habitual", delay: "delay-100" },
    { id: 3, text: "El tratamiento de color de Sofía me devolvió la vida al cabello. ¡Gracias GestionBarber!",  author: "Laura P.",   type: "Cliente Nueva",    delay: "delay-200" },
];

// Tendencias — solo imagen y nombre, sin links
export const tendencias: Tendencia[] = [
    { id: 1, title: "Balayage",          image: "/assets/blog_1.png", delay: "" },
    { id: 2, title: "Fade & Beard",      image: "/assets/blog_2.png", delay: "delay-100" },
    { id: 3, title: "Hidratación Capilar", image: "/assets/blog_3.png", delay: "delay-200" },
];
