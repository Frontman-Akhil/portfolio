// Imported globally from index.html
// ---- 1. Three.js Background ----
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

// Camera Setup
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 30;

// Renderer Setup
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// Particles + Neural Lines
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 150; // Optimized for line rendering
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
const linesMaterial = new THREE.LineBasicMaterial({
    color: 0x00f0ff, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending
});
const linesMesh = new THREE.LineSegments(linesGeometry, linesMaterial);
scene.add(linesMesh);

// Abstract 3D objects removed to emphasize video background

// Mouse interaction for particles
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    // Neural Network Animated Constellations
    const positions = particlesMesh.geometry.attributes.position.array;
    const linePositions = [];
    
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
            
            if(dist < 40) { // Connect nodes if within distance radius
                linePositions.push(
                    positions[i*3], positions[i*3+1], positions[i*3+2],
                    positions[j*3], positions[j*3+1], positions[j*3+2]
                );
            }
        }
    }
    
    particlesMesh.geometry.attributes.position.needsUpdate = true;
    linesMesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));

    // Interactive mouse perspective pan
    targetX = mouseX * 0.001;
    targetY = mouseY * 0.001;
    scene.rotation.y += 0.05 * (targetX - scene.rotation.y);
    scene.rotation.x += 0.05 * (targetY - scene.rotation.x);

    // Parallax effect on hero
    const parallaxEl = document.querySelector('.parallax-element');
    if (parallaxEl && window.scrollY < window.innerHeight) {
        parallaxEl.style.transform = `translate(${mouseX * 0.02}px, ${mouseY * 0.02}px)`;
    }

    renderer.render(scene, camera);
}
animate();

// Handle Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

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

// Custom Glowing Cursor Engine
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');

if (cursor && follower) {
    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let cursorX = mouseX, cursorY = mouseY;
    let followerX = mouseX, followerY = mouseY;

    document.documentElement.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    gsap.ticker.add(() => {
        // Ease calculation for smooth buttery physics
        cursorX += (mouseX - cursorX) * 0.5;
        cursorY += (mouseY - cursorY) * 0.5;
        followerX += (mouseX - followerX) * 0.15;
        followerY += (mouseY - followerY) * 0.15;

        gsap.set(cursor, { x: cursorX, y: cursorY });
        gsap.set(follower, { x: followerX, y: followerY });
    });

    // Cursor shape-shifting over interactables
    const interactables = document.querySelectorAll('a, button, .project-card, .skill-card');
    interactables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            gsap.to(cursor, { scale: 1.5, duration: 0.3 });
            gsap.to(follower, { scale: 1.5, borderColor: '#ff003c', backgroundColor: 'rgba(255,0,60,0.1)', duration: 0.3 });
        });
        el.addEventListener('mouseleave', () => {
            gsap.to(cursor, { scale: 1, duration: 0.3 });
            gsap.to(follower, { scale: 1, borderColor: 'rgba(0,240,255,0.5)', backgroundColor: 'rgba(0,240,255,0.1)', duration: 0.3 });
        });
    });
}

// Magnetic Buttons Physics
const magneticBtns = document.querySelectorAll('.magnetic-btn');
magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        // Calculate distance from center of button
        const hx = e.clientX - rect.left - rect.width / 2;
        const hy = e.clientY - rect.top - rect.height / 2;
        gsap.to(btn, { x: hx * 0.3, y: hy * 0.3, duration: 0.5, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
    });
});

// Cinematic Preloader Sequence
window.addEventListener('load', () => {
    const tl = gsap.timeline();
    
    tl.to('#loader-bar', { width: '100%', duration: 1.5, ease: 'power2.inOut' })
      .to('#loader-text', { text: "SYSTEM_ONLINE", duration: 0.1, onComplete: () => {
          document.getElementById('loader-text').classList.add('text-secondary');
      }})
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
    // Reveal animations for general sections
    const revealElements = document.querySelectorAll('.section-reveal');
    revealElements.forEach((el) => {
        gsap.fromTo(el, 
            { opacity: 0, y: 30 },
            {
                scrollTrigger: {
                    trigger: el,
                    start: "top 85%",
                    toggleActions: "play none none none"
                },
                opacity: 1, y: 0, duration: 0.8, ease: "power3.out"
            }
        );
    });

    // Apply Matrix Scrambler to all section headers
    document.querySelectorAll('.section-reveal h2, .section-reveal h3').forEach((el) => {
        const originalText = el.innerText;
        el.innerText = ''; // Clear out immediately to avoid flash
        const fx = new TextScramble(el);
        
        ScrollTrigger.create({
            trigger: el,
            start: "top 90%",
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
                    toggleActions: "play none none none"
                },
                y: 0, opacity: 1, duration: 0.6, stagger: 0.15, ease: "back.out(1.7)"
            }
        );
    });
});

// Sync mouse position for CSS Flashlight Overlay
document.documentElement.addEventListener('mousemove', (e) => {
    document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
    document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
});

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
if (typeof VanillaTilt !== 'undefined') {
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
