/**
 * ChatBot.tsx — Componente de asistencia al cliente
 *
 * Este es el chatbot que aparece en la esquina inferior derecha de la web.
 * Lo implemente como un componente React independiente que se puede incluir
 * en cualquier pagina simplemente con <ChatBot />.
 *
 * Arquitectura que use:
 *  - El estado completo (mensajes, input, loading) lo gestiono con useState
 *  - Para el scroll automatico al ultimo mensaje uso useRef + useEffect
 *  - Las llamadas al backend las hago a traves de chatbotApi (en src/api/)
 *
 * Seguridad importante que implemente:
 *  - Los mensajes del USUARIO nunca se renderizan como HTML (proteccion XSS)
 *  - Los mensajes del BOT pasan por escapeHtml() antes de dangerouslySetInnerHTML
 *  - Esto evita que alguien inyecte <script> o <img onerror="..."> en el chat
 */

import { useState, useRef, useEffect } from 'react';
import { chatbotApi } from '../api';

// Tipo que define la estructura de cada mensaje en la conversacion
interface Msg { role: 'user' | 'bot'; text: string; }

/**
 * Botones de respuesta rapida que aparecen al abrir el chat.
 * Los defini como preguntas frecuentes para facilitar la interaccion
 * sin que el usuario tenga que escribir nada.
 */
const QUICK_REPLIES = [
    { label: 'Horarios',      texto: 'Cual es el horario?' },
    { label: 'Precios',       texto: 'Cuales son los precios?' },
    { label: 'Servicios',     texto: 'Que servicios ofreceis?' },
    { label: 'Reservar cita', texto: 'Como puedo reservar una cita?' },
    { label: 'Cancelar cita', texto: 'Como cancelo mi cita?' },
    { label: 'Ubicacion',     texto: 'Donde estais ubicados?' },
];

/**
 * escapeHtml — Funcion de seguridad anti-XSS
 *
 * Convierte los caracteres peligrosos de HTML en sus entidades seguras.
 * La use para sanitizar el texto del usuario ANTES de mostrarlo,
 * evitando que alguien meta codigo malicioso en el chat.
 *
 * Ejemplo: <img src=x onerror="alert(1)">
 * Se convierte en: &lt;img src=x onerror=&quot;alert(1)&quot;&gt;
 * Y el navegador lo muestra como texto, nunca lo ejecuta.
 */
const escapeHtml = (text: string): string =>
    text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

/**
 * formatBotMsg — Formatea el texto que devuelve el backend
 *
 * Solo lo aplico a mensajes del BOT, nunca a mensajes del usuario.
 * El proceso es: primero escapar (seguridad), luego formatear (presentacion).
 * El orden importa: si formateara antes de escapar, podria introducir HTML
 * malicioso accidentalmente.
 */
const formatBotMsg = (text: string): string =>
    escapeHtml(text)
        .replace(/\n/g, '<br/>')                            // Saltos de linea
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')   // **negrita**
        .replace(/\u2022/g, '&bull;');                      // Bullets

/**
 * UserBubble — Burbuja para mensajes del usuario
 *
 * Uso un <div> normal de React (NO dangerouslySetInnerHTML).
 * React automaticamente escapa el contenido de los elementos JSX,
 * asi que cualquier HTML que escriba el usuario se muestra como texto plano.
 * Esta es la primera linea de defensa contra XSS.
 */
const UserBubble = ({ text }: { text: string }) => (
    <div className="chat-bubble">{text}</div>
);

/**
 * BotBubble — Burbuja para mensajes del bot
 *
 * Aqui si uso dangerouslySetInnerHTML porque necesito que el bot
 * pueda mostrar texto con formato (negrita, saltos de linea...).
 * Pero antes de pasarlo al DOM, siempre paso el texto por formatBotMsg(),
 * que internamente llama a escapeHtml() para sanitizar.
 * Asi el bot puede dar formato pero no puede inyectar codigo malicioso.
 */
const BotBubble = ({ text }: { text: string }) => (
    <div
        className="chat-bubble"
        dangerouslySetInnerHTML={{ __html: formatBotMsg(text) }}
    />
);

/**
 * ChatBot — Componente principal del asistente
 *
 * Gestiona toda la logica del chat: abrir/cerrar la ventana,
 * enviar mensajes, recibir respuestas del backend y mostrarlos.
 */
const ChatBot = () => {
    // Estado de la ventana del chat (abierta o cerrada)
    const [abierto, setAbierto] = useState(false);

    // Array de mensajes de la conversacion. Inicio con un saludo del bot.
    const [msgs, setMsgs] = useState<Msg[]>([
        { role: 'bot', text: 'Hola! Soy el asistente de GestionBarber.\n\nPuedes preguntarme lo que quieras o pulsar una de las opciones rapidas.' }
    ]);

    // Texto que el usuario esta escribiendo en el input
    const [input, setInput] = useState('');

    // Controla si el bot esta procesando una respuesta (para deshabilitar el input)
    const [loading, setLoading] = useState(false);

    // Oculta los botones de respuesta rapida en cuanto el usuario escribe algo
    const [quickHidden, setQuickHidden] = useState(false);

    /**
     * Referencia al div invisible al final de la lista de mensajes.
     * La uso con scrollIntoView() para que siempre se vea el ultimo mensaje
     * sin tener que hacer scroll manual.
     */
    const bottomRef = useRef<HTMLDivElement>(null);

    // Cada vez que llega un mensaje nuevo, hago scroll automatico al final
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [msgs, abierto]);

    /**
     * enviarTexto — Logica principal de envio de mensajes
     *
     * El flujo es:
     * 1. Anadir el mensaje del usuario al array de mensajes (aparece inmediatamente)
     * 2. Poner loading=true para mostrar el indicador de escritura del bot
     * 3. Llamar al backend via chatbotApi.preguntar()
     * 4. Cuando responde, anadir la respuesta del bot al array
     * 5. Si hay error, mostrar mensaje de error
     */
    const enviarTexto = async (texto: string) => {
        if (!texto.trim() || loading) return;

        setInput('');
        setQuickHidden(true);

        // Anado el mensaje del usuario antes de la llamada al backend
        // para que aparezca inmediatamente en pantalla
        setMsgs(prev => [...prev, { role: 'user', text: texto }]);
        setLoading(true);

        try {
            // Llamo al endpoint POST /chatbot/ del backend
            const res: any = await chatbotApi.preguntar(texto);
            setMsgs(prev => [...prev, { role: 'bot', text: res.respuesta }]);
        } catch {
            setMsgs(prev => [...prev, { role: 'bot', text: 'Error al conectar. Intentalo de nuevo.' }]);
        } finally {
            setLoading(false);
        }
    };

    // Permite enviar con Enter (sin Shift, que se usa para salto de linea)
    const handleKey = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            enviarTexto(input);
        }
    };

    // Al abrir el chat, reseteo los botones rapidos si es la primera vez
    const handleAbrir = () => {
        setAbierto(!abierto);
        if (!abierto && msgs.length <= 1) setQuickHidden(false);
    };

    return (
        <>
            {/* Boton flotante que abre y cierra el chat */}
            <button
                className={`chatbot-toggle ${abierto ? 'open' : ''}`}
                onClick={handleAbrir}
                aria-label="Abrir asistente"
            >
                {abierto ? 'X' : 'Chat'}
            </button>

            {/* Ventana del chat — solo se renderiza cuando esta abierta */}
            {abierto && (
                <div className="chatbot-window">

                    {/* Cabecera con nombre y estado online */}
                    <div className="chatbot-header">
                        <span className="chatbot-dot"></span>
                        <strong>GestionBarber</strong>
                        <span className="chatbot-status">En linea</span>
                    </div>

                    {/* Lista de mensajes */}
                    <div className="chatbot-messages">
                        {msgs.map((m, i) => (
                            <div key={i} className={`chat-msg ${m.role}`}>
                                {m.role === 'bot' && <span className="chat-avatar">GB</span>}
                                {/*
                                 * Aqui esta la clave de la seguridad XSS:
                                 * - Si es mensaje de USUARIO → UserBubble (texto plano, sin HTML)
                                 * - Si es mensaje de BOT → BotBubble (HTML formateado pero escapado)
                                 */}
                                {m.role === 'user'
                                    ? <UserBubble text={m.text} />
                                    : <BotBubble  text={m.text} />
                                }
                            </div>
                        ))}

                        {/* Botones de respuesta rapida — se ocultan al primer mensaje */}
                        {!quickHidden && (
                            <div className="chat-quick-replies">
                                {QUICK_REPLIES.map((q, i) => (
                                    <button
                                        key={i}
                                        className="quick-reply-btn"
                                        onClick={() => enviarTexto(q.texto)}
                                        disabled={loading}
                                    >
                                        {q.label}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Indicador de "escribiendo..." mientras el bot procesa */}
                        {loading && (
                            <div className="chat-msg bot">
                                <span className="chat-avatar">GB</span>
                                <div className="chat-bubble typing">
                                    <span /><span /><span />
                                </div>
                            </div>
                        )}

                        {/* Div invisible al final para el scroll automatico */}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input de texto + boton de envio */}
                    <div className="chatbot-input">
                        <input
                            type="text"
                            placeholder="Escribe tu pregunta..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKey}
                            disabled={loading}
                        />
                        <button
                            onClick={() => enviarTexto(input)}
                            disabled={loading || !input.trim()}
                        >
                            &rarr;
                        </button>
                    </div>

                    {/* Footer con accesos rapidos */}
                    <div className="chatbot-footer">
                        <a href="/booking">Reservar cita</a>
                        <a href="/contact">Contacto</a>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatBot;
