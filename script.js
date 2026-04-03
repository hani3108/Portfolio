// ===== NEURAL NETWORK / AI CONNECTORS BACKGROUND =====
        const canvas = document.getElementById('particles-canvas');
        const ctx = canvas.getContext('2d');
        let mouse = { x: -1000, y: -1000 };
        let time = 0;
        let nodes = [];
        let pulses = [];

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initNodes();
        }
        window.addEventListener('resize', resizeCanvas);

        document.addEventListener('mousemove', e => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });

        class Node {
            constructor() {
                this.reset();
            }
            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.radius = Math.random() * 2 + 1;
                this.baseAlpha = Math.random() * 0.3 + 0.1;
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;

                if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
            }
            draw() {
                const isLight = document.documentElement.getAttribute('data-theme') === 'light';
                const distMouse = Math.sqrt((this.x - mouse.x) ** 2 + (this.y - mouse.y) ** 2);
                const glow = Math.max(0, 1 - distMouse / 200);

                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius + glow * 2, 0, Math.PI * 2);

                if (isLight) {
                    ctx.fillStyle = distMouse < 200 ? `rgba(0, 102, 255, ${this.baseAlpha + glow * 0.5})` : `rgba(255, 255, 255, ${this.baseAlpha * 0.6})`;
                } else {
                    ctx.fillStyle = distMouse < 200 ? `rgba(0, 102, 255, ${this.baseAlpha + glow * 0.5})` : `rgba(255, 255, 255, ${this.baseAlpha})`;
                }
                ctx.fill();
            }
        }

        class Pulse {
            constructor(startNode, endNode) {
                this.startNode = startNode;
                this.endNode = endNode;
                this.progress = 0;
                this.speed = Math.random() * 0.01 + 0.01;
            }
            update() {
                this.progress += this.speed;
                return this.progress < 1;
            }
            draw() {
                const x = this.startNode.x + (this.endNode.x - this.startNode.x) * this.progress;
                const y = this.startNode.y + (this.endNode.y - this.startNode.y) * this.progress;

                const grad = ctx.createRadialGradient(x, y, 0, x, y, 4);
                grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
                grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(x, y, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function initNodes() {
            nodes = [];
            const count = Math.min(Math.floor((canvas.width * canvas.height) / 10000), 120);
            for (let i = 0; i < count; i++) nodes.push(new Node());
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            time++;

            nodes.forEach(node => node.update());

            // Draw connections and occasionally spawn pulses
            ctx.lineWidth = 0.5;
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dx = nodes[i].x - nodes[j].x;
                    const dy = nodes[i].y - nodes[j].y;
                    const distSq = dx * dx + dy * dy;
                    const maxDist = 150;

                    if (distSq < maxDist * maxDist) {
                        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
                        const dist = Math.sqrt(distSq);
                        const distMouseI = Math.sqrt((nodes[i].x - mouse.x) ** 2 + (nodes[i].y - mouse.y) ** 2);
                        const glow = Math.max(0, 1 - distMouseI / 200);

                        const alpha = (1 - dist / maxDist) * (0.15 + glow * 0.3);

                        if (isLight) {
                            ctx.strokeStyle = distMouseI < 200 ? `rgba(0, 102, 255, ${alpha})` : `rgba(255, 255, 255, ${alpha * 0.4})`;
                        } else {
                            ctx.strokeStyle = distMouseI < 200 ? `rgba(0, 102, 255, ${alpha})` : `rgba(255, 255, 255, ${alpha * 0.6})`;
                        }

                        ctx.beginPath();
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[j].x, nodes[j].y);
                        ctx.stroke();

                        // Chance to spawn pulse along this connection
                        if (Math.random() < 0.0005 && pulses.length < 50) {
                            pulses.push(new Pulse(nodes[i], nodes[j]));
                        }
                    }
                }
            }

            // Draw pulses
            pulses = pulses.filter(pulse => {
                const alive = pulse.update();
                if (alive) pulse.draw();
                return alive;
            });

            // Draw nodes on top
            nodes.forEach(node => node.draw());

            requestAnimationFrame(animate);
        }

        resizeCanvas();
        animate();

        // ===== NAVBAR SCROLL EFFECT =====
        const handleScroll = () => {
            const navbar = document.getElementById('navbar');
            navbar.classList.toggle('scrolled', window.scrollY > 50);
            
            if (window.scrollY < 200) {
                navItems.forEach(link => link.classList.remove('active'));
            }
        };

        window.addEventListener('scroll', handleScroll);
        window.addEventListener('load', handleScroll);

        // ===== HAMBURGER MENU =====
        const hamburger = document.getElementById('hamburger');
        const navLinks = document.getElementById('navLinks');

        window.toggleNav = () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('open');
        };

        window.closeNav = () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
        };

        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            window.toggleNav();
        });

        // Close on click outside
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !hamburger.contains(e.target)) {
                window.closeNav();
            }
        });

        // Reset state on resize
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                window.closeNav();
            }
        });

        // ===== SCROLL TO TOP BUTTON LOGIC =====
        const scrollTopBtn = document.getElementById('scrollTopBtn');

        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 400) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        });

        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });

        // ===== ACTIVE NAV LINK OBSERVER =====
        const navItems = document.querySelectorAll('.nav-links a');
        
        // Manual click handling to ensure immediate feedback
        navItems.forEach(link => {
            link.addEventListener('click', () => {
                navItems.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                // Close nav after selecting (already handled by closeNav but good to ensure state)
                if (window.innerWidth <= 768) {
                    window.closeNav();
                }
            });
        });

        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const id = entry.target.getAttribute('id');
                const link = document.querySelector(`.nav-links a[href="#${id}"]`);

                // Update active link when a section enters the top focal area of the viewport
                if (entry.isIntersecting) {
                    if (id === 'hero') {
                        navItems.forEach(l => l.classList.remove('active'));
                    } else if (link) {
                        navItems.forEach(l => l.classList.remove('active'));
                        link.classList.add('active');
                    }
                }
            });
        }, {
            // Trigger when section enters the top 25-30% of the viewport
            rootMargin: "-25% 0px -70% 0px",
            threshold: 0
        });

        // Observe all sections including hero
        document.querySelectorAll('section[id]').forEach(section => {
            sectionObserver.observe(section);
        });

        // ===== NAVBAR INITIAL LOAD ANIMATION =====
        window.addEventListener('DOMContentLoaded', () => {
            const navElements = document.querySelectorAll('.nav-links li, .logo-container, .theme-toggle, .nav-btn-contact, .hamburger');
            navElements.forEach((el, index) => {
                el.style.opacity = '0';
                el.style.transform = 'translateY(-20px)';
                el.style.transition = 'all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';

                setTimeout(() => {
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                }, 100 * index + 300);
            });
        });

        // ===== SCROLL REVEAL =====
        const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.12 });

        revealElements.forEach(el => revealObserver.observe(el));

        // ===== CONTACT FORM HANDLER =====
        document.getElementById('contactForm').addEventListener('submit', function (e) {
            e.preventDefault();
            const form = this;
            const btn = form.querySelector('button[type="submit"]');
            const origHTML = btn.innerHTML;
            
            // Loading State
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            btn.disabled = true;

            const formData = new FormData(form);
            
            fetch(form.action, {
                method: form.method,
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(async (response) => {
                let json = await response.json();
                if (response.status == 200) {
                    btn.innerHTML = '✓ Message Sent!';
                    btn.style.background = 'linear-gradient(135deg, #00c853, #00e676)';
                    form.reset();
                } else {
                    console.log(response);
                    btn.innerHTML = '✕ ' + (json.message || 'Error occurred');
                    btn.style.background = 'linear-gradient(135deg, #ff5252, #ff1744)';
                }
            })
            .catch(error => {
                btn.innerHTML = '✕ Connection Error';
                btn.style.background = 'linear-gradient(135deg, #ff5252, #ff1744)';
            })
            .finally(() => {
                btn.disabled = false;
                setTimeout(() => {
                    btn.innerHTML = origHTML;
                    btn.style.background = '';
                }, 4000);
            });
        });

        // ===== TYPING ANIMATION (Title) =====
        const typingText = document.getElementById('typing-text');
        const roles = [
            'MERN Stack Developer',
            'Full Stack Web Developer',
            'React & Node.js Developer'
        ];
        let roleIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typeSpeed = 100;

        function type() {
            const currentRole = roles[roleIndex];
            if (isDeleting) {
                typingText.textContent = currentRole.substring(0, charIndex - 1);
                charIndex--;
                typeSpeed = 50;
            } else {
                typingText.textContent = currentRole.substring(0, charIndex + 1);
                charIndex++;
                typeSpeed = 150;
            }

            if (!isDeleting && charIndex === currentRole.length) {
                isDeleting = true;
                typeSpeed = 2000; // Pause at end
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                typeSpeed = 500;
            }

            setTimeout(type, typeSpeed);
        }

        // ===== CODE WINDOW TYPING ANIMATION =====
        const codeWindowContent = document.getElementById('code-typing');
        const developerCode = `const <span class="token-variable">developer</span> = {
  name: <span class="token-string">"Hani Patel"</span>,
  role: <span class="token-string">"MERN Stack Developer"</span>,
  skills: [<span class="token-string">"React"</span>, <span class="token-string">"Node.js"</span>, <span class="token-string">"MongoDB"</span>, <span class="token-string">"JS"</span>],
  passion: <span class="token-string">"Building modern web apps"</span>
};

<span class="token-keyword">function</span> <span class="token-function">buildProject</span>() {
  <span class="token-keyword">return</span> <span class="token-string">"Clean UI + Scalable Backend"</span>;
}`;

        let codeIndex = 0;
        let currentText = "";
        let isTag = false;
        let tagBuffer = "";

        function typeCode() {
            if (codeIndex < developerCode.length) {
                const char = developerCode[codeIndex];

                if (char === '<') {
                    isTag = true;
                }

                if (isTag) {
                    tagBuffer += char;
                    if (char === '>') {
                        isTag = false;
                        currentText += tagBuffer;
                        tagBuffer = "";
                    }
                } else {
                    currentText += char;
                }

                codeWindowContent.innerHTML = currentText;
                codeIndex++;

                let speed = 30;
                if (char === '\n') speed = 200;
                if (char === ';' || char === ',') speed = 100;

                setTimeout(typeCode, speed);
            }
        }

        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(type, 1000);
            setTimeout(typeCode, 2000);
        });

        // ===== THEME SWITCHER =====
        const themeToggle = document.getElementById('themeToggle');
        const htmlElement = document.documentElement;

        // Check for saved theme
        const savedTheme = localStorage.getItem('theme') || 'dark';
        htmlElement.setAttribute('data-theme', savedTheme);

        themeToggle.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);

            // Subtle transition effect
            document.body.style.transition = 'background-color 0.5s ease, color 0.5s ease';
            setTimeout(() => { document.body.style.transition = ''; }, 500);
        });
