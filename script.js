
const fotos = [
    {
        imagen: "fotos/foto1.jpg",
        mensaje: "Me encantas mirate te ves tan hermosa en esta fotito, mi chikitita preciosa"
    },
    {
        imagen: "fotos/foto2.jpg",
        mensaje: "TAN TIERNA QUE SE VEEEE MENCANTAS BELLA"
    },
    {
        imagen: "fotos/foto3.jpg",
        mensaje: "Me encantaesta fotito, que se repita plis, muak"
    },
    {
        imagen: "fotos/foto4.jpg",
        mensaje: "Me gustas mucho, eres lo más lindo y tierno que existe"
    }
];

const CONFIG_PARTICULAS = {
    cantidadBase: 80,
    cantidadFinal: 150,
    colorBase: ['#4a90d9', '#6ec3f4', '#1a3a5c', '#00d4ff', '#5b8db8'],
    velocidadMin: 0.2,
    velocidadMax: 0.8,
    brilloMin: 0.3,
    brilloMax: 0.8,
    radioMin: 0.5,
    radioMax: 2.5
};

// ============================================
// VARIABLES GLOBALES
// ============================================
let indiceActual = 0;
let estaTransicionando = false;
let slideExpandido = false;
let particulas = [];
let canvas, ctx;
let anchoCanvas, altoCanvas;
let esUltimaFoto = false;
let mouseX = 0, mouseY = 0;
let mensajeFinalPendiente = false; // true = esperando click en última foto para mostrar mensaje final

const pantallaInicio = document.getElementById('pantalla-inicio');
const pantallaAlbum = document.getElementById('pantalla-album');
const btnComenzar = document.getElementById('btn-comenzar');
const carrusel = document.getElementById('carrusel');
const flechaIzq = document.getElementById('flecha-izq');
const flechaDer = document.getElementById('flecha-der');
const indicadores = document.getElementById('indicadores');
const progresoBarra = document.getElementById('progreso-barra');
const mensajeFinal = document.getElementById('mensaje-final');

let touchInicioX = 0;
let touchFinX = 0;
const umbralSwipe = 50;

// ============================================
// INICIALIZACIÓN
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    inicializarCanvas();
    inicializarCarrusel();
    inicializarEventos();
    animarParticulas();
});

// ============================================
// CANVAS Y PARTÍCULAS
// ============================================
function inicializarCanvas() {
    canvas = document.getElementById('particles-canvas');
    ctx = canvas.getContext('2d');
    
    ajustarCanvas();
    window.addEventListener('resize', ajustarCanvas);
    
    crearParticulas(CONFIG_PARTICULAS.cantidadBase);
    
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / anchoCanvas - 0.5) * 2;
        mouseY = (e.clientY / altoCanvas - 0.5) * 2;
    });
    
    document.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            mouseX = (e.touches[0].clientX / anchoCanvas - 0.5) * 2;
            mouseY = (e.touches[0].clientY / altoCanvas - 0.5) * 2;
        }
    });
}

function ajustarCanvas() {
    anchoCanvas = window.innerWidth;
    altoCanvas = window.innerHeight;
    canvas.width = anchoCanvas;
    canvas.height = altoCanvas;
}

class Particula {
    constructor() {
        this.reiniciar();
    }

    reiniciar() {
        this.x = Math.random() * anchoCanvas;
        this.y = Math.random() * altoCanvas;
        this.radio = Math.random() * (CONFIG_PARTICULAS.radioMax - CONFIG_PARTICULAS.radioMin) + CONFIG_PARTICULAS.radioMin;
        this.velocidadX = (Math.random() - 0.5) * CONFIG_PARTICULAS.velocidadMax * 2;
        this.velocidadY = (Math.random() - 0.5) * CONFIG_PARTICULAS.velocidadMax * 2;
        this.color = CONFIG_PARTICULAS.colorBase[Math.floor(Math.random() * CONFIG_PARTICULAS.colorBase.length)];
        this.brillo = Math.random() * (CONFIG_PARTICULAS.brilloMax - CONFIG_PARTICULAS.brilloMin) + CONFIG_PARTICULAS.brilloMin;
        this.brilloOriginal = this.brillo;
        this.velocidadBrillo = Math.random() * 0.02 + 0.005;
        this.direccionBrillo = 1;
        this.profundidad = Math.random();
    }

    actualizar() {
        this.x += this.velocidadX;
        this.y += this.velocidadY;

        const parallaxX = mouseX * this.profundidad * 20;
        const parallaxY = mouseY * this.profundidad * 20;

        if (this.x < 0 || this.x > anchoCanvas) this.velocidadX *= -1;
        if (this.y < 0 || this.y > altoCanvas) this.velocidadY *= -1;

        this.brillo += this.velocidadBrillo * this.direccionBrillo;
        if (this.brillo > 1 || this.brillo < this.brilloOriginal) {
            this.direccionBrillo *= -1;
        }

        if (esUltimaFoto) {
            this.brillo = Math.min(this.brillo * 1.5, 1);
        }

        const xFinal = this.x + parallaxX;
        const yFinal = this.y + parallaxY;

        ctx.beginPath();
        ctx.arc(xFinal, yFinal, this.radio, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.brillo;
        ctx.fill();

        if (this.profundidad > 0.5 || esUltimaFoto) {
            ctx.beginPath();
            ctx.arc(xFinal, yFinal, this.radio * 3, 0, Math.PI * 2);
            const gradiente = ctx.createRadialGradient(xFinal, yFinal, 0, xFinal, yFinal, this.radio * 3);
            gradiente.addColorStop(0, this.color);
            gradiente.addColorStop(1, 'transparent');
            ctx.fillStyle = gradiente;
            ctx.globalAlpha = this.brillo * 0.3;
            ctx.fill();
        }

        ctx.globalAlpha = 1;
    }
}

function crearParticulas(cantidad) {
    particulas = [];
    for (let i = 0; i < cantidad; i++) {
        particulas.push(new Particula());
    }
}

function animarParticulas() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.fillRect(0, 0, anchoCanvas, altoCanvas);
    particulas.forEach(particula => particula.actualizar());
    requestAnimationFrame(animarParticulas);
}

function actualizarParticulasUltimaFoto() {
    esUltimaFoto = true;
    const cantidadNueva = CONFIG_PARTICULAS.cantidadFinal - particulas.length;
    for (let i = 0; i < cantidadNueva; i++) {
        const p = new Particula();
        p.brillo = Math.random() * 0.5 + 0.5;
        p.velocidadBrillo = Math.random() * 0.05 + 0.01;
        particulas.push(p);
    }
}

// ============================================
// CARRUSEL
// ============================================
function inicializarCarrusel() {
    verificarFotosExistentes().then(fotosValidas => {
        fotos.length = 0;
        fotos.push(...fotosValidas);
        
        fotos.forEach((foto, index) => {
            const slide = document.createElement('div');
            slide.className = 'carrusel-slide';
            slide.dataset.index = index;
            
            slide.innerHTML = `
                <div class="foto-wrapper" data-index="${index}">
                    <div class="imagen-contenedor">
                        <img src="${foto.imagen}" alt="Momento especial ${index + 1}" loading="lazy">
                    </div>
                    <div class="mensaje-foto">
                        <p>${foto.mensaje}</p>
                    </div>
                </div>
            `;
            
            carrusel.appendChild(slide);

            const indicador = document.createElement('button');
            indicador.className = 'indicador';
            indicador.dataset.index = index;
            indicador.setAttribute('aria-label', `Foto ${index + 1}`);
            indicador.addEventListener('click', () => {
                if (!slideExpandido) irAFoto(index);
            });
            indicadores.appendChild(indicador);
        });

        actualizarCarrusel();
    });
}

function verificarFotosExistentes() {
    return new Promise((resolve) => {
        const fotosValidas = [];
        let verificadas = 0;
        
        if (fotos.length === 0) {
            resolve(fotosValidas);
            return;
        }

        fotos.forEach((foto) => {
            const img = new Image();
            
            img.onload = () => {
                fotosValidas.push(foto);
                verificadas++;
                if (verificadas === fotos.length) resolve(fotosValidas);
            };
            
            img.onerror = () => {
                verificadas++;
                if (verificadas === fotos.length) resolve(fotosValidas);
            };
            
            setTimeout(() => {
                if (!img.complete) {
                    img.src = '';
                    verificadas++;
                    if (verificadas === fotos.length) resolve(fotosValidas);
                }
            }, 3000);
            
            img.src = foto.imagen;
        });
    });
}

// ============================================
// INTERACCIÓN: CLICK EN FOTO
// ============================================
function toggleFoto(index) {
    const slides = document.querySelectorAll('.carrusel-slide');
    const slide = slides[index];
    if (!slide) return;
    
    if (slideExpandido) {
        // Ya está expandido, verificar si es el mismo slide
        if (slide.classList.contains('expandido')) {
            // Es el mismo, lo cerramos
            cerrarFoto(slide);
            
            // Si es la última foto y hay mensaje final pendiente, mostrarlo
            if (mensajeFinalPendiente) {
                mostrarMensajeFinal();
            }
        }
        // Si es diferente, no hacemos nada (debe cerrar primero)
    } else {
        // No está expandido, lo abrimos
        abrirFoto(slide);
    }
}

function abrirFoto(slide) {
    slide.classList.add('expandido');
    slideExpandido = true;
    estaTransicionando = true;
    
    // Deshabilitar flechas e indicadores visualmente
    flechaIzq.classList.add('deshabilitada');
    flechaDer.classList.add('deshabilitada');
    indicadores.classList.add('deshabilitados');
}

function cerrarFoto(slide) {
    slide.classList.remove('expandido');
    slideExpandido = false;
    
    // Rehabilitar flechas e indicadores
    flechaIzq.classList.remove('deshabilitada');
    flechaDer.classList.remove('deshabilitada');
    indicadores.classList.remove('deshabilitados');
    
    setTimeout(() => {
        estaTransicionando = false;
    }, 500);
}

// ============================================
// MENSAJE FINAL
// ============================================
function mostrarMensajeFinal() {
    mensajeFinalPendiente = false;
    mensajeFinal.classList.add('visible');
}

function prepararMensajeFinal() {
    // Se llama cuando se llega a la última foto
    // No muestra el mensaje todavía, solo prepara las partículas
    actualizarParticulasUltimaFoto();
    mensajeFinalPendiente = true;
}

// ============================================
// NAVEGACIÓN
// ============================================
function actualizarCarrusel() {
    const slides = document.querySelectorAll('.carrusel-slide');
    const dots = document.querySelectorAll('.indicador');

    slides.forEach((slide, index) => {
        slide.classList.remove('activo', 'anterior', 'expandido');
        
        if (index === indiceActual) {
            slide.classList.add('activo');
        } else if (index < indiceActual) {
            slide.classList.add('anterior');
        }
    });

    slideExpandido = false;
    estaTransicionando = false;
    
    // Asegurar que flechas e indicadores estén habilitados
    flechaIzq.classList.remove('deshabilitada');
    flechaDer.classList.remove('deshabilitada');
    indicadores.classList.remove('deshabilitados');

    dots.forEach((dot, index) => {
        dot.classList.toggle('activo', index === indiceActual);
    });

    const progreso = fotos.length > 0 ? ((indiceActual + 1) / fotos.length) * 100 : 0;
    progresoBarra.style.width = `${progreso}%`;

    flechaIzq.classList.toggle('oculta', indiceActual === 0 || fotos.length <= 1);
    flechaDer.classList.toggle('oculta', indiceActual === fotos.length - 1 || fotos.length <= 1);

    // Verificar si es la última foto
    if (indiceActual === fotos.length - 1 && fotos.length > 0) {
        // Preparar el mensaje final (pero NO mostrarlo todavía)
        prepararMensajeFinal();
    } else {
        // No es la última foto, resetear todo
        esUltimaFoto = false;
        mensajeFinalPendiente = false;
        mensajeFinal.classList.remove('visible');
        if (particulas.length > CONFIG_PARTICULAS.cantidadBase) {
            particulas = particulas.slice(0, CONFIG_PARTICULAS.cantidadBase);
        }
    }
}

function irAFoto(indice) {
    if (estaTransicionando || indice === indiceActual || slideExpandido) return;
    if (indice < 0 || indice >= fotos.length) return;

    estaTransicionando = true;
    indiceActual = indice;
    actualizarCarrusel();

    setTimeout(() => {
        estaTransicionando = false;
    }, 500);
}

function fotoSiguiente() {
    if (slideExpandido) return;
    irAFoto(indiceActual + 1);
}

function fotoAnterior() {
    if (slideExpandido) return;
    irAFoto(indiceActual - 1);
}

// ============================================
// EVENTOS
// ============================================
function inicializarEventos() {
    btnComenzar.addEventListener('click', () => {
        pantallaInicio.classList.remove('activa');
        setTimeout(() => {
            pantallaAlbum.classList.add('activa');
        }, 300);
    });

    flechaIzq.addEventListener('click', fotoAnterior);
    flechaDer.addEventListener('click', fotoSiguiente);

    document.addEventListener('keydown', (e) => {
        if (!pantallaAlbum.classList.contains('activa')) return;
        
        if (slideExpandido && e.key === 'Escape') {
            const slides = document.querySelectorAll('.carrusel-slide');
            const slideActivo = slides[indiceActual];
            if (slideActivo) {
                cerrarFoto(slideActivo);
                // Si hay mensaje final pendiente, mostrarlo al cerrar con Escape también
                if (mensajeFinalPendiente) {
                    setTimeout(() => mostrarMensajeFinal(), 300);
                }
            }
            return;
        }
        
        if (!slideExpandido) {
            if (e.key === 'ArrowLeft') fotoAnterior();
            if (e.key === 'ArrowRight') fotoSiguiente();
        }
        
        if (e.key === 'Escape') mensajeFinal.classList.remove('visible');
    });

    carrusel.addEventListener('touchstart', (e) => {
        if (slideExpandido) return;
        touchInicioX = e.changedTouches[0].screenX;
    }, { passive: true });

    carrusel.addEventListener('touchend', (e) => {
        if (slideExpandido) return;
        touchFinX = e.changedTouches[0].screenX;
        manejarSwipe();
    }, { passive: true });

    carrusel.addEventListener('click', (e) => {
        const wrapper = e.target.closest('.foto-wrapper');
        if (wrapper) {
            const index = parseInt(wrapper.dataset.index);
            toggleFoto(index);
        }
    });

    mensajeFinal.addEventListener('click', () => {
        mensajeFinal.classList.remove('visible');
    });
}

function manejarSwipe() {
    if (slideExpandido) return;
    const diferencia = touchInicioX - touchFinX;
    if (Math.abs(diferencia) > umbralSwipe) {
        if (diferencia > 0) {
            fotoSiguiente();
        } else {
            fotoAnterior();
        }
    }
}

let ultimoTouch = 0;
document.addEventListener('touchend', (e) => {
    const ahora = new Date().getTime();
    if (ahora - ultimoTouch <= 300) {
        e.preventDefault();
    }
    ultimoTouch = ahora;
}, { passive: false });