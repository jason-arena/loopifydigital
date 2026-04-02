// Smooth scrolling para los enlaces del menú
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerHeight = document.querySelector('.header').offsetHeight;
            const targetPosition = target.offsetTop - headerHeight - 20;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Header transparente al hacer scroll + CTA Flotante
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    const ctaFlotante = document.getElementById('cta-flotante');
    const scrollY = window.scrollY;
    
    // Header transparente
    if (scrollY > 100) {
        header.style.background = 'rgba(255, 255, 255, 0.98)';
        header.style.backdropFilter = 'blur(15px)';
        header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.background = 'rgba(255, 255, 255, 0.95)';
        header.style.backdropFilter = 'blur(10px)';
        header.style.boxShadow = 'none';
    }
    
    // CTA Flotante - aparece después de la sección hero
    const heroHeight = window.innerHeight;
    const documentHeight = document.body.scrollHeight;
    const contactSection = document.getElementById('contacto');
    const contactPosition = contactSection ? contactSection.offsetTop : documentHeight;
    const isMobile = window.innerWidth <= 768;
    
    // Mostrar CTA cuando:
    // 1. Ha pasado el 60% del hero (70% en móvil para dar más espacio)
    // 2. No está muy cerca de la sección de contacto
    const triggerPoint = isMobile ? heroHeight * 0.7 : heroHeight * 0.6;
    const hideDistance = isMobile ? 400 : 300;
    
    if (scrollY > triggerPoint && scrollY < contactPosition - hideDistance) {
        ctaFlotante.classList.add('visible');
    } else {
        ctaFlotante.classList.remove('visible');
    }
});

// Menú hamburguesa móvil
document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const nav = document.querySelector('.nav');
    const navLinks = document.querySelectorAll('.nav a');
    
    // Toggle menú al hacer click en hamburguesa
    mobileMenuBtn.addEventListener('click', function() {
        mobileMenuBtn.classList.toggle('active');
        nav.classList.toggle('active');
        
        // Prevenir scroll del body cuando el menú está abierto
        if (nav.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    });
    
    // Cerrar menú al hacer click en un enlace
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            mobileMenuBtn.classList.remove('active');
            nav.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    // Cerrar menú al hacer click fuera de él
    document.addEventListener('click', function(e) {
        if (!nav.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
            mobileMenuBtn.classList.remove('active');
            nav.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // Cerrar menú al redimensionar ventana
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            mobileMenuBtn.classList.remove('active');
            nav.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
});

// Formulario de contacto - Solo WhatsApp
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    
    // Validación en tiempo real para email
    const emailInput = document.getElementById('email');
    const nombreInput = document.getElementById('nombre');
    
    emailInput.addEventListener('blur', function() {
        const email = this.value.trim().toLowerCase();
        const emailsInvalidos = [
            'test@test.com', 'test@gmail.com', 'prueba@gmail.com',
            '123@123.com', 'aaa@aaa.com', 'email@email.com',
            'correo@correo.com', 'fake@fake.com', 'falso@falso.com'
        ];
        
        if (emailsInvalidos.includes(email)) {
            this.style.borderColor = '#dc3545';
            mostrarMensaje('Por favor usa tu email real para poder contactarte.', 'error');
        } else if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            this.style.borderColor = '#28a745';
        }
    });
    
    nombreInput.addEventListener('blur', function() {
        const nombre = this.value.trim();
        if (nombre && nombre.split(' ').length < 2) {
            this.style.borderColor = '#dc3545';
            mostrarMensaje('Por favor ingresa tu nombre completo.', 'error');
        } else if (nombre.length > 3) {
            this.style.borderColor = '#28a745';
        }
    });
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validar formulario
        if (!validarFormulario()) {
            return;
        }
        
        // Mostrar estado de carga
        setLoadingState(true);
        
        // Obtener datos del formulario
        const formData = {
            nombre: document.getElementById('nombre').value,
            email: document.getElementById('email').value,
            telefono: document.getElementById('telefono').value || 'No proporcionado',
            negocio: document.getElementById('negocio').value,
            mensaje: document.getElementById('mensaje').value,
            fecha: new Date().toLocaleDateString('es-PA'),
            hora: new Date().toLocaleTimeString('es-PA')
        };
        
        // Enviar directo por WhatsApp
        setTimeout(() => {
            enviarPorWhatsApp(formData);
            setLoadingState(false);
        }, 1000);
    });
    
    function validarFormulario() {
        const nombre = document.getElementById('nombre').value.trim();
        const email = document.getElementById('email').value.trim();
        const negocio = document.getElementById('negocio').value.trim();
        const mensaje = document.getElementById('mensaje').value.trim();
        
        if (!nombre || !email || !negocio || !mensaje) {
            mostrarMensaje('Por favor completa todos los campos obligatorios.', 'error');
            return false;
        }
        
        // Validar email básico
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            mostrarMensaje('Por favor ingresa un email válido.', 'error');
            return false;
        }
        
        // Validar que no sea email obviamente falso
        const emailsInvalidos = [
            'test@test.com', 'test@gmail.com', 'prueba@gmail.com',
            '123@123.com', 'aaa@aaa.com', 'email@email.com',
            'correo@correo.com', 'fake@fake.com', 'falso@falso.com'
        ];
        
        if (emailsInvalidos.includes(email.toLowerCase())) {
            mostrarMensaje('Por favor usa tu email real para poder contactarte.', 'error');
            return false;
        }
        
        // Validar que el dominio tenga al menos 2 caracteres después del punto
        const dominio = email.split('@')[1];
        if (dominio) {
            const extension = dominio.split('.').pop();
            if (extension.length < 2) {
                mostrarMensaje('Por favor ingresa un email con dominio válido.', 'error');
                return false;
            }
        }
        
        // Validar nombre (al menos 2 palabras)
        if (nombre.split(' ').length < 2) {
            mostrarMensaje('Por favor ingresa tu nombre completo.', 'error');
            return false;
        }
        
        return true;
    }
    
    function setLoadingState(loading) {
        submitBtn.disabled = loading;
        btnText.style.display = loading ? 'none' : 'inline';
        btnLoading.style.display = loading ? 'flex' : 'none';
        
        if (loading) {
            submitBtn.style.opacity = '0.7';
            submitBtn.style.cursor = 'not-allowed';
        } else {
            submitBtn.style.opacity = '1';
            submitBtn.style.cursor = 'pointer';
        }
    }
    
    function enviarPorWhatsApp(formData) {
        const mensaje = `
*SOMOS LOOPIFY DIGITAL*

*Nombre:* ${formData.nombre}
*Email:* ${formData.email}
*Telefono:* ${formData.telefono}
*Tipo de negocio:* ${formData.negocio}

*Mensaje:*
${formData.mensaje}

*Fecha:* ${formData.fecha} a las ${formData.hora}
        `.trim();
        
        const whatsappUrl = `https://wa.me/50762106364?text=${encodeURIComponent(mensaje)}`;
        
        mostrarMensaje('📱 Abriendo WhatsApp... Solo haz clic en ENVIAR cuando se abra.', 'info');
        
        setTimeout(() => {
            window.open(whatsappUrl, '_blank');
            mostrarMensaje('✅ WhatsApp abierto. Solo haz clic en el botón ENVIAR para completar tu solicitud.', 'success');
            form.reset();
        }, 1500);
    }
});

function mostrarMensaje(texto, tipo) {
    const mensaje = document.getElementById('form-mensaje');
    mensaje.innerHTML = `
        <div class="mensaje-content">
            <div class="mensaje-icon">
                ${tipo === 'success' ? '✅' : tipo === 'error' ? '❌' : 'ℹ️'}
            </div>
            <div class="mensaje-text">${texto}</div>
        </div>
    `;
    mensaje.className = `form-mensaje ${tipo}`;
    mensaje.style.display = 'block';
    
    // Scroll hacia el mensaje
    mensaje.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Ocultar mensaje después de un tiempo
    const timeout = tipo === 'success' ? 8000 : tipo === 'error' ? 6000 : 4000;
    setTimeout(() => {
        mensaje.style.display = 'none';
    }, timeout);
}

// Animaciones al hacer scroll (Intersection Observer)
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Aplicar animaciones a las secciones
document.addEventListener('DOMContentLoaded', function() {
    // Elementos a animar
    const elementsToAnimate = document.querySelectorAll(
        '.servicio, .beneficio, .stat, .nosotros-text, .contacto-text, .contacto-form'
    );
    
    elementsToAnimate.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'all 0.8s ease-out';
        observer.observe(element);
    });
    
    // Animación especial para las estadísticas
    const stats = document.querySelectorAll('.stat-number');
    stats.forEach(stat => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateNumber(entry.target);
                }
            });
        });
        observer.observe(stat);
    });
});

// Función para animar números en estadísticas
function animateNumber(element) {
    const text = element.textContent;
    
    // No animar el año 2025, dejarlo estático
    if (text === '2025') {
        return;
    }
    
    const isNumeric = !isNaN(text) && text !== '';
    
    if (isNumeric) {
        const finalNumber = parseInt(text);
        let currentNumber = 0;
        const increment = finalNumber / 50; // Duración de la animación
        
        const timer = setInterval(() => {
            currentNumber += increment;
            if (currentNumber >= finalNumber) {
                element.textContent = finalNumber;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(currentNumber);
            }
        }, 40);
    }
}

// Funcionalidad para redes sociales
function abrirInstagram() {
    window.open('https://www.instagram.com/loopify.digital', '_blank');
}

function abrirWhatsApp() {
    const numero = "50762106364"; // Tu número correcto
    const url = `https://wa.me/${numero}`;
    window.open(url, '_blank');
}

// Agregar eventos a los iconos de redes sociales
document.addEventListener('DOMContentLoaded', function() {
    const iconosRedes = document.querySelectorAll('.redes a');
    iconosRedes.forEach((icono, index) => {
        if (index === 0) { // Instagram
            icono.addEventListener('click', function(e) {
                e.preventDefault();
                abrirInstagram();
            });
        } else if (index === 1) { // WhatsApp
            icono.addEventListener('click', function(e) {
                e.preventDefault();
                abrirWhatsApp();
            });
        }
    });
});

// Optimización de rendimiento: Lazy loading para elementos pesados
document.addEventListener('DOMContentLoaded', function() {
    // Precargar elementos críticos
    const criticalImages = document.querySelectorAll('img[src*="Logo_principl2.png"]');
    criticalImages.forEach(img => {
        img.loading = 'eager';
    });
    
    // Optimizar animaciones en dispositivos de baja potencia
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (prefersReducedMotion.matches) {
        // Reducir o eliminar animaciones
        document.documentElement.style.setProperty('--animation-duration', '0.1s');
    }
});

// Manejo de errores de imágenes
document.addEventListener('DOMContentLoaded', function() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.addEventListener('error', function() {
            console.warn('Error cargando imagen:', this.src);
            // Opcional: mostrar imagen de placeholder
        });
    });
});

// Debug: Mostrar información de contacto en consola
console.log(`
🚀 Loopify Digital - Tu presencia online empieza aquí
📧 Contacto: loopifydigital@gmail.com
📍 Ubicación: Veraguas, Panamá
💻 Servicios: Landing Pages y Sistemas Web sencillos y funcionales
`);

// Performance: Optimizar scroll
let ticking = false;
function updateScrollEffects() {
    // Aquí van los efectos de scroll optimizados
    ticking = false;
}

window.addEventListener('scroll', function() {
    if (!ticking) {
        requestAnimationFrame(updateScrollEffects);
        ticking = true;
    }
});