/* =============================================
   SMARTDOCS — script.js
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

    // =====================================================
    // CURSOR
    // =====================================================
    const cursor   = document.getElementById('cursor');
    const follower = document.getElementById('cursor-follower');
    let mouseX = 0, mouseY = 0, followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX; mouseY = e.clientY;
        cursor.style.transform = `translate(${mouseX - 4}px, ${mouseY - 4}px)`;
    });

    (function animateFollower() {
        followerX += (mouseX - followerX) * 0.22;
        followerY += (mouseY - followerY) * 0.22;
        follower.style.transform = `translate(${followerX - 18}px, ${followerY - 18}px)`;
        requestAnimationFrame(animateFollower);
    })();

    document.querySelectorAll('a, button, .mouse-card, .car-dot, .chip').forEach(el => {
        el.addEventListener('mouseenter', () => { follower.style.width = '58px'; follower.style.height = '58px'; follower.style.opacity = '0.5'; });
        el.addEventListener('mouseleave', () => { follower.style.width = '36px'; follower.style.height = '36px'; follower.style.opacity = '1'; });
    });


    // =====================================================
    // SCROLL PROGRESS BAR
    // =====================================================
    const progressBar = document.getElementById('scroll-progress');
    window.addEventListener('scroll', () => {
        const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
        progressBar.style.width = pct + '%';
    }, { passive: true });


    // =====================================================
    // CANVAS — PARTÍCULAS TIPO DATOS FLOTANTES
    // =====================================================
    const canvas = document.getElementById('bg-canvas');
    const ctx    = canvas.getContext('2d');
    let W, H;

    function resizeCanvas() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class DataParticle {
        constructor() { this.reset(); }
        reset() {
            this.x       = Math.random() * W;
            this.y       = Math.random() * H;
            this.size    = Math.random() * 1.8 + 0.4;
            this.speedX  = (Math.random() - 0.5) * 0.25;
            this.speedY  = (Math.random() - 0.5) * 0.25;
            this.opacity = Math.random() * 0.4 + 0.1;
            this.color   = Math.random() > 0.6 ? '37,99,235' : Math.random() > 0.5 ? '96,165,250' : '16,185,129';
        }
        update() {
            this.x += this.speedX; this.y += this.speedY;
            if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
            ctx.fill();
        }
    }

    const particles = Array.from({ length: 100 }, () => new DataParticle());
    (function animateCanvas() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animateCanvas);
    })();


    // =====================================================
    // SIDE NAV
    // =====================================================
    const navDots = document.querySelectorAll('.nav-dot');
    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navDots.forEach(d => d.classList.toggle('active', d.getAttribute('href') === `#${entry.target.id}`));
            }
        });
    }, { threshold: 0.4 });
    document.querySelectorAll('.lab-section').forEach(s => navObserver.observe(s));


    // =====================================================
    // 01 — TOGGLE: EXTRACCIÓN IA + ESCANEO + TYPEWRITER
    // =====================================================
    const btnToggle     = document.getElementById('btn-toggle');
    const extractPanel  = document.getElementById('caja-secreta');
    const btnText       = btnToggle.querySelector('.btn-text');
    const btnIconWrap   = btnToggle.querySelector('.btn-icon-wrap');
    const scanLine      = document.getElementById('scan-line');
    const burstContainer = document.getElementById('burst-container');
    const propPills     = document.querySelectorAll('.prop-pill');

    // Campos del mockup INE
    const docFields = document.querySelectorAll('.doc-field');

    // Typewriter targets
    const EXTRACTED = {
        nombre:   'GARCÍA LÓPEZ ANDREA SOFÍA',
        curp:     'GALA940312MMCRPN01',
        vigencia: '2026 / OCTUBRE',
        clave:    'MXGRCA9403120G2001'
    };

    let twTimers = [];

    function typewriter(el, text, speed = 30, delay = 0) {
        return new Promise(resolve => {
            setTimeout(() => {
                el.textContent = '';
                let i = 0;
                const t = setInterval(() => {
                    el.textContent = text.slice(0, ++i);
                    if (i >= text.length) { clearInterval(t); resolve(); }
                }, speed);
                twTimers.push(t);
            }, delay);
        });
    }

    function clearTypewriters() {
        twTimers.forEach(t => clearInterval(t));
        twTimers = [];
    }

    function spawnBurst(btn) {
        const rect = btn.getBoundingClientRect();
        const bRect = burstContainer.getBoundingClientRect();
        const cx = rect.left - bRect.left + rect.width / 2;
        const cy = rect.top  - bRect.top  + rect.height / 2;
        const colors = ['#2563EB','#60A5FA','#10B981','#F59E0B'];
        for (let i = 0; i < 14; i++) {
            const dot = document.createElement('div');
            dot.classList.add('burst-dot');
            const angle = (i / 14) * 2 * Math.PI;
            const dist  = 55 + Math.random() * 35;
            dot.style.cssText = `
                left: ${cx}px; top: ${cy}px;
                width: ${5 + Math.random() * 6}px;
                height: ${5 + Math.random() * 6}px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                --dx: ${Math.cos(angle) * dist}px;
                --dy: ${Math.sin(angle) * dist}px;
                animation-delay: ${Math.random() * 0.08}s;
                border-radius: 50%;
            `;
            burstContainer.appendChild(dot);
            setTimeout(() => dot.remove(), 900);
        }
    }

    btnToggle.addEventListener('click', () => {
        const isVisible = extractPanel.classList.toggle('visible');
        btnToggle.classList.toggle('open', isVisible);

        if (isVisible) {
            btnText.textContent = 'Cerrar extracción';
            spawnBurst(btnToggle);

            // Activar línea de escaneo sobre el mockup INE
            scanLine.classList.add('scanning');
            setTimeout(() => scanLine.classList.remove('scanning'), 3800);

            // Revelar campos del mockup con delay escalonado
            docFields.forEach((f, i) => {
                setTimeout(() => f.classList.replace('blurred', 'revealed'), 600 + i * 400);
            });

            // Typewriter en el panel de extracción
            const targets = ['tw-nombre','tw-curp','tw-vigencia','tw-clave'];
            const texts   = Object.values(EXTRACTED);
            targets.forEach((id, i) => {
                typewriter(document.getElementById(id), texts[i], 25, 700 + i * 380);
            });

            // Pop pills
            propPills.forEach((p, i) => setTimeout(() => p.classList.add('popped'), 900 + i * 90));

        } else {
            btnText.textContent = 'Analizar documento con IA';
            clearTypewriters();
            ['tw-nombre','tw-curp','tw-vigencia','tw-clave'].forEach(id => {
                document.getElementById(id).textContent = '';
            });
            docFields.forEach(f => {
                if (f.classList.contains('revealed')) f.classList.replace('revealed', 'blurred');
            });
            propPills.forEach(p => p.classList.remove('popped'));
        }
    });


    // =====================================================
    // 02 — MOUSE EVENTS
    // =====================================================
    const logText = document.getElementById('log-text');
    function setLog(msg) {
        logText.textContent = msg;
        logText.classList.remove('active');
        void logText.offsetWidth;
        logText.classList.add('active');
    }

    // HOVER — INE card
    const cardHover = document.getElementById('card-hover');
    cardHover.addEventListener('mouseenter', () => { cardHover.classList.add('hovered'); setLog('mouseenter → INE: mostrando campos extraíbles'); });
    cardHover.addEventListener('mouseleave', () => { cardHover.classList.remove('hovered'); setLog('mouseleave → INE: ocultando vista previa'); });

    // CLICK — Pasaporte
    const cardClick = document.getElementById('card-click');
    const clickCounter = document.getElementById('click-counter');
    let clicks = 0;

    cardClick.addEventListener('click', (e) => {
        clicks++;
        const msgs = ['Leyendo zona MRZ...', 'Extrayendo datos...', 'Verificando vigencia...', 'Guardando en SmartDocs...', 'Documento procesado ✓'];
        clickCounter.textContent = msgs[(clicks - 1) % msgs.length];
        cardClick.classList.add('clicked');
        setTimeout(() => cardClick.classList.remove('clicked'), 380);
        setLog(`click #${clicks} → Pasaporte: ${msgs[(clicks - 1) % msgs.length]}`);

        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        const size = Math.max(cardClick.offsetWidth, cardClick.offsetHeight);
        ripple.style.width  = size + 'px';
        ripple.style.height = size + 'px';
        ripple.style.left   = (e.offsetX - size / 2) + 'px';
        ripple.style.top    = (e.offsetY - size / 2) + 'px';
        cardClick.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
    });

    // MOVE — Acta de nacimiento con tilt + trail
    const cardMove    = document.getElementById('card-move');
    const trailCanvas = document.getElementById('trail-canvas');
    const tctx        = trailCanvas.getContext('2d');
    const coordsEl    = document.getElementById('coords-display');
    let trailPoints   = [];

    function resizeTrail() { trailCanvas.width = cardMove.offsetWidth; trailCanvas.height = cardMove.offsetHeight; }
    resizeTrail();
    window.addEventListener('resize', resizeTrail);

    cardMove.addEventListener('mousemove', (e) => {
        const rect = cardMove.getBoundingClientRect();
        const x = e.clientX - rect.left, y = e.clientY - rect.top;
        const rotX = ((y - rect.height / 2) / (rect.height / 2)) * -8;
        const rotY = ((x - rect.width  / 2) / (rect.width  / 2)) *  8;
        cardMove.style.transform = `perspective(500px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.04)`;
        cardMove.style.setProperty('--mx', (x / rect.width  * 100) + '%');
        cardMove.style.setProperty('--my', (y / rect.height * 100) + '%');
        trailPoints.push({ x, y });
        if (trailPoints.length > 32) trailPoints.shift();
        coordsEl.textContent = `x: ${Math.round(x)} · y: ${Math.round(y)}`;
        setLog(`mousemove → Acta: ángulo tilt (${rotY.toFixed(1)}°, ${rotX.toFixed(1)}°)`);
    });
    cardMove.addEventListener('mouseleave', () => {
        cardMove.style.transform = '';
        trailPoints = [];
        tctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
        coordsEl.textContent = 'x: — · y: —';
        setLog('mouseleave → Acta: tilt y trail reseteados');
    });

    (function drawTrail() {
        tctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
        for (let i = 1; i < trailPoints.length; i++) {
            const t = i / trailPoints.length;
            tctx.beginPath();
            tctx.moveTo(trailPoints[i - 1].x, trailPoints[i - 1].y);
            tctx.lineTo(trailPoints[i].x, trailPoints[i].y);
            tctx.strokeStyle = `rgba(245, 158, 11, ${t * 0.65})`;
            tctx.lineWidth   = t * 5;
            tctx.lineCap     = 'round';
            tctx.stroke();
        }
        requestAnimationFrame(drawTrail);
    })();


    // =====================================================
    // 03 — CARRUSEL (4 documentos)
    // =====================================================
    const riel          = document.getElementById('riel');
    const btnPrev       = document.getElementById('btn-prev');
    const btnNext       = document.getElementById('btn-next');
    const carDots       = document.querySelectorAll('.car-dot');
    const slideCurrent  = document.getElementById('slide-current');
    const slideFill     = document.getElementById('slide-fill');
    const autoplayBar   = document.getElementById('autoplay-bar');
    const carouselCont  = document.getElementById('carousel-container');
    let currentIndex = 0;
    const total = 4;

    function goTo(index) {
        currentIndex = (index + total) % total;
        riel.style.transform = `translateX(-${currentIndex * 100}%)`;
        carDots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
        slideCurrent.textContent = String(currentIndex + 1).padStart(2, '0');
        slideCurrent.classList.add('bump');
        setTimeout(() => slideCurrent.classList.remove('bump'), 350);
        slideFill.style.width = ((currentIndex + 1) / total * 100) + '%';
        if (!isPaused) restartAutoplayBar();
    }

    function restartAutoplayBar() {
        autoplayBar.classList.remove('running');
        void autoplayBar.offsetWidth;
        autoplayBar.classList.add('running');
    }

    let isPaused = false;
    let autoPlay = setInterval(() => goTo(currentIndex + 1), 4000);
    restartAutoplayBar();

    btnNext.addEventListener('click', () => { clearInterval(autoPlay); goTo(currentIndex + 1); isPaused = false; autoPlay = setInterval(() => goTo(currentIndex + 1), 4000); restartAutoplayBar(); });
    btnPrev.addEventListener('click', () => { clearInterval(autoPlay); goTo(currentIndex - 1); isPaused = false; autoPlay = setInterval(() => goTo(currentIndex + 1), 4000); restartAutoplayBar(); });
    carDots.forEach((d, i) => d.addEventListener('click', () => { clearInterval(autoPlay); goTo(i); isPaused = false; autoPlay = setInterval(() => goTo(currentIndex + 1), 4000); restartAutoplayBar(); }));

    carouselCont.addEventListener('mouseenter', () => { isPaused = true; clearInterval(autoPlay); autoplayBar.classList.remove('running'); });
    carouselCont.addEventListener('mouseleave', () => { isPaused = false; autoPlay = setInterval(() => goTo(currentIndex + 1), 4000); restartAutoplayBar(); });


    // =====================================================
    // 04 — SCROLL / INTERSECTION OBSERVER (ALERTAS)
    // =====================================================
    const detectBanner   = document.getElementById('detect-banner');
    const detectLabel    = document.getElementById('detect-label');
    const detectBar      = document.getElementById('detect-bar');
    const detectPct      = document.getElementById('detect-pct');
    const odIntersecting = document.getElementById('od-intersecting');
    const odRatio        = document.getElementById('od-ratio');
    const odCount        = document.getElementById('od-count');
    const odElement      = document.getElementById('od-element');
    const odViewportBox  = document.querySelector('.od-viewport-box');
    const alertCards     = document.querySelectorAll('.alert-card');
    let activations = 0;

    alertCards.forEach(card => {
        card.style.transitionDelay = card.getAttribute('data-delay') + 'ms';
    });

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const ratio = entry.intersectionRatio;
            const pct   = Math.round(ratio * 100);

            detectBar.style.width   = pct + '%';
            detectPct.textContent   = pct + '%';
            odRatio.textContent     = ratio.toFixed(2);

            if (entry.isIntersecting) {
                activations++;
                odCount.textContent = activations;
                detectBanner.classList.add('active');
                detectLabel.textContent = '🔔 ALERTAS ACTIVADAS';
                alertCards.forEach(c => c.classList.add('visible'));
                odIntersecting.textContent = 'true';
                odIntersecting.className   = 'od-val true-val';
                odElement.classList.add('inside');
                odViewportBox.classList.add('intersecting');
            } else {
                detectBanner.classList.remove('active');
                detectLabel.textContent = 'SISTEMA EN ESPERA';
                alertCards.forEach(c => c.classList.remove('visible'));
                odIntersecting.textContent = 'false';
                odIntersecting.className   = 'od-val false-val';
                odElement.classList.remove('inside');
                odViewportBox.classList.remove('intersecting');
            }
        });
    }, {
        threshold: Array.from({ length: 21 }, (_, i) => i * 0.05)
    });

    scrollObserver.observe(document.getElementById('sec-scroll'));

});