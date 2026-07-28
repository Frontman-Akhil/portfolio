// Imported globally from index.html

// Global State & Device Detection
const isMobile = window.innerWidth < 768 || ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Shared Mouse State
let globalMouseX = window.innerWidth / 2;
let globalMouseY = window.innerHeight / 2;
document.addEventListener('mousemove', (event) => {
    globalMouseX = event.clientX;
    globalMouseY = event.clientY;
});

// ---- 1. Three.js Background ----
if (!isMobile && typeof THREE !== 'undefined') {
    const container = document.getElementById('canvas-container');
    const scene = new THREE.Scene();

    // Camera Setup
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;

    // Renderer Setup
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    // Particles + Neural Lines
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = window.innerWidth > 1200 ? 80 : 50;
    const posArray = new Float32Array(particlesCount * 3);
    const velocityArray = [];

    for(let i = 0; i < particlesCount * 3; i+=3) {
        posArray[i] = (Math.random() - 0.5) * 60;
        posArray[i+1] = (Math.random() - 0.5) * 60;
        posArray[i+2] = (Math.random() - 0.5) * 60;
        velocityArray.push({
            x: (Math.random() - 0.5) * 0.03,
            y: (Math.random() - 0.5) * 0.03,
            z: (Math.random() - 0.5) * 0.03
        });
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particleMaterial = new THREE.PointsMaterial({
        size: 0.3, color: '#00f0ff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending
    });
    const particlesMesh = new THREE.Points(particlesGeometry, particleMaterial);
    scene.add(particlesMesh);

    // Connecting Lines
    const linesGeometry = new THREE.BufferGeometry();
    // Pre-allocate buffer for maximum possible lines
    const maxLines = (particlesCount * (particlesCount - 1)) / 2;
    const linePositions = new Float32Array(maxLines * 6);
    linesGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    linesGeometry.setDrawRange(0, 0);

    const linesMaterial = new THREE.LineBasicMaterial({
        color: 0x00f0ff, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending
    });
    const linesMesh = new THREE.LineSegments(linesGeometry, linesMaterial);
    scene.add(linesMesh);

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;
    const parallaxEl = document.querySelector('.parallax-element');

    // Animation Loop
    let animationFrameId;
    function animate() {
        if (document.hidden) {
            animationFrameId = requestAnimationFrame(animate);
            return;
        }

        const positions = particlesMesh.geometry.attributes.position.array;
        let lineIdx = 0;
        
        for(let i = 0; i < particlesCount; i++) {
            // Apply velocity
            positions[i*3] += velocityArray[i].x;
            positions[i*3+1] += velocityArray[i].y;
            positions[i*3+2] += velocityArray[i].z;
            
            // Bounce off invisible walls
            if(Math.abs(positions[i*3]) > 30) velocityArray[i].x *= -1;
            if(Math.abs(positions[i*3+1]) > 30) velocityArray[i].y *= -1;
            if(Math.abs(positions[i*3+2]) > 30) velocityArray[i].z *= -1;

            // Form connections mathematically
            for(let j = i + 1; j < particlesCount; j++) {
                const dx = positions[i*3] - positions[j*3];
                const dy = positions[i*3+1] - positions[j*3+1];
                const dz = positions[i*3+2] - positions[j*3+2];
                const dist = dx*dx + dy*dy + dz*dz;
                
                if(dist < 60) { // Connect nodes if within distance radius
                    linePositions[lineIdx++] = positions[i*3];
                    linePositions[lineIdx++] = positions[i*3+1];
                    linePositions[lineIdx++] = positions[i*3+2];
                    linePositions[lineIdx++] = positions[j*3];
                    linePositions[lineIdx++] = positions[j*3+1];
                    linePositions[lineIdx++] = positions[j*3+2];
                }
            }
        }
        
        particlesMesh.geometry.attributes.position.needsUpdate = true;
        linesMesh.geometry.attributes.position.needsUpdate = true;
        linesMesh.geometry.setDrawRange(0, lineIdx / 3);

        // Interactive mouse perspective pan
        const localMouseX = globalMouseX - windowHalfX;
        const localMouseY = globalMouseY - windowHalfY;
        const targetX = localMouseX * 0.001;
        const targetY = localMouseY * 0.001;
        scene.rotation.y += 0.05 * (targetX - scene.rotation.y);
        scene.rotation.x += 0.05 * (targetY - scene.rotation.x);

        // Parallax effect on hero
        if (parallaxEl && window.scrollY < window.innerHeight) {
            parallaxEl.style.transform = `translate(${localMouseX * 0.02}px, ${localMouseY * 0.02}px) translateZ(0)`;
        }

        renderer.render(scene, camera);
        animationFrameId = requestAnimationFrame(animate);
    }
    animate();

    // Handle Resize (Debounced)
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }, 150);
    });
}

// ---- 2. Typing Effect ----
const typingTextElement = document.getElementById('typing-text');
const roles = ['Web Developer', 'AI Enthusiast', 'Cyber Security Learner', 'Problem Solver'];
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typingDelay = 100;

function typeEffect() {
    const currentRole = roles[roleIndex];
    
    if (isDeleting) {
        typingTextElement.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
        typingDelay = 50;
    } else {
        typingTextElement.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
        typingDelay = 100;
    }

    if (!isDeleting && charIndex === currentRole.length) {
        isDeleting = true;
        typingDelay = 2000; // Pause at end
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typingDelay = 500; // Pause before new word
    }

    setTimeout(typeEffect, typingDelay);
}

// Start typing effect after a small delay
setTimeout(typeEffect, 1000);

// ---- 3. GSAP Animations & Hyper UI ----
gsap.registerPlugin(ScrollTrigger);

// Custom Cursor Logic Removed

// Magnetic Buttons Physics
if (!prefersReducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const magneticBtns = document.querySelectorAll('.magnetic-btn');
    magneticBtns.forEach(btn => {
        const xTo = gsap.quickTo(btn, "x", {duration: 0.5, ease: "power2.out"});
        const yTo = gsap.quickTo(btn, "y", {duration: 0.5, ease: "power2.out"});
        
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            // Calculate distance from center of button
            const hx = e.clientX - rect.left - rect.width / 2;
            const hy = e.clientY - rect.top - rect.height / 2;
            xTo(hx * 0.3);
            yTo(hy * 0.3);
        });
        btn.addEventListener('mouseleave', () => {
            xTo(0);
            yTo(0);
        });
    });
}

// Cinematic Preloader Sequence
window.addEventListener('load', () => {
    const tl = gsap.timeline();
    
    tl.to('#loader-bar', { width: '100%', duration: 1.5, ease: 'power2.inOut' })
      .call(() => {
          const loaderText = document.getElementById('loader-text');
          if (loaderText) {
              loaderText.textContent = "SYSTEM_ONLINE";
              loaderText.classList.add('text-secondary');
          }
      }, null, "+=0.1")
      .to('#preloader', { yPercent: -100, duration: 1, ease: 'power4.inOut', delay: 0.3 })
      .set('body', { overflow: 'auto' }) // Unlock scrolling once loaded
      .from('.hero-stagger', { 
          y: 40, 
          opacity: 0, 
          duration: 0.8, 
          stagger: 0.1, 
          ease: 'back.out(1.5)',
          clearProps: "all"
      }, "-=0.5");
});

// ---- 4. Matrix Text Scrambler Engine ----
class TextScramble {
    constructor(el) {
        this.el = el;
        this.chars = '!<>-_\\\\/[]{}—=+*^?#_';
        this.update = this.update.bind(this);
    }
    setText(newText) {
        const oldText = this.el.innerText || '';
        const length = Math.max(oldText.length, newText.length);
        const promise = new Promise((resolve) => this.resolve = resolve);
        this.queue = [];
        for (let i = 0; i < length; i++) {
            const from = oldText[i] || '';
            const to = newText[i] || '';
            const start = Math.floor(Math.random() * 40);
            const end = start + Math.floor(Math.random() * 40);
            this.queue.push({ from, to, start, end });
        }
        cancelAnimationFrame(this.frameRequest);
        this.frame = 0;
        this.update();
        return promise;
    }
    update() {
        let output = '';
        let complete = 0;
        for (let i = 0, n = this.queue.length; i < n; i++) {
            let { from, to, start, end, char } = this.queue[i];
            if (this.frame >= end) {
                complete++;
                output += to;
            } else if (this.frame >= start) {
                if (!char || Math.random() < 0.28) {
                    char = this.randomChar();
                    this.queue[i].char = char;
                }
                output += `<span class="opacity-50 font-bold" style="color: #00f0ff">${char}</span>`;
            } else {
                output += from;
            }
        }
        this.el.innerHTML = output;
        if (complete === this.queue.length) {
            this.resolve();
        } else {
            this.frameRequest = requestAnimationFrame(this.update);
            this.frame++;
        }
    }
    randomChar() {
        return this.chars[Math.floor(Math.random() * this.chars.length)];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Reveal animations for general sections (Batched by section)
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        const revealElements = section.querySelectorAll('.section-reveal');
        if (revealElements.length > 0) {
            gsap.fromTo(revealElements, 
                { opacity: 0, y: 30 },
                {
                    scrollTrigger: {
                        trigger: section,
                        start: "top 85%",
                        once: true
                    },
                    opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power3.out"
                }
            );
        }
    });

    // Apply Matrix Scrambler to all section headers
    document.querySelectorAll('.section-reveal h2, .section-reveal h3').forEach((el) => {
        const originalText = el.innerText;
        el.innerText = ''; // Clear out immediately to avoid flash
        const fx = new TextScramble(el);
        
        ScrollTrigger.create({
            trigger: el,
            start: "top 90%",
            once: true,
            onEnter: () => fx.setText(originalText)
        });
    });

    // Stagger for skill cards
    const skillGroups = document.querySelectorAll('.skill-group');
    skillGroups.forEach(group => {
        const cards = group.querySelectorAll('.skill-card');
        gsap.fromTo(cards, 
            { opacity: 0, y: 30 },
            {
                scrollTrigger: {
                    trigger: group,
                    start: "top 80%",
                    once: true
                },
                y: 0, opacity: 1, duration: 0.6, stagger: 0.15, ease: "back.out(1.7)"
            }
        );
    });
});

// Sync mouse position for CSS Flashlight Overlay
let flashlightFrameId;
function updateFlashlight() {
    document.documentElement.style.setProperty('--mouse-x', `${globalMouseX}px`);
    document.documentElement.style.setProperty('--mouse-y', `${globalMouseY}px`);
    flashlightFrameId = requestAnimationFrame(updateFlashlight);
}
if (!isMobile) {
    updateFlashlight();
}

// ---- 5. Navbar Logic ----
const navbar = document.querySelector('nav');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('shadow-glass');
        navbar.style.background = 'rgba(11, 11, 11, 0.9)';
    } else {
        navbar.classList.remove('shadow-glass');
        navbar.style.background = 'rgba(11, 11, 11, 0.7)';
    }
});

// Mobile menu toggle
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const navLinksContainer = document.querySelector('.hidden.md\\:flex');

if (mobileMenuBtn && navLinksContainer) {
    mobileMenuBtn.addEventListener('click', () => {
        navLinksContainer.classList.toggle('hidden');
        navLinksContainer.classList.toggle('flex');
        navLinksContainer.classList.toggle('flex-col');
        navLinksContainer.classList.toggle('absolute');
        navLinksContainer.classList.toggle('top-full');
        navLinksContainer.classList.toggle('left-0');
        navLinksContainer.classList.toggle('w-full');
        navLinksContainer.classList.toggle('bg-bgDark');
        navLinksContainer.classList.toggle('p-6');
        navLinksContainer.classList.toggle('border-b');
        navLinksContainer.classList.toggle('border-glassBorder');
    });
}

// ---- 5. Footer Year Add ----
document.getElementById('year').textContent = new Date().getFullYear();

// ---- 6. VanillaTilt 3D Initialization ----
if (typeof VanillaTilt !== 'undefined' && !isMobile && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    VanillaTilt.init(document.querySelectorAll(".project-card"), {
        max: 8, speed: 400, glare: true, "max-glare": 0.2, scale: 1.02
    });
    VanillaTilt.init(document.querySelectorAll(".skill-card"), {
        max: 15, speed: 400, glare: true, "max-glare": 0.15, scale: 1.05
    });
    VanillaTilt.init(document.querySelectorAll("#certifications .group"), {
        max: 5, speed: 300, glare: true, "max-glare": 0.1
    });
}
