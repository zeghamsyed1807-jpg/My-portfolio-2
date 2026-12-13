
    (function () {
      'use strict';

      /* 1. Preloader Dismissal */
      const preloader = document.getElementById('preloader');
      const hidePreloader = () => {
        if (preloader && !preloader.classList.contains('is-hidden')) {
          preloader.classList.add('is-hidden');
        }
      };
      window.addEventListener('DOMContentLoaded', () => setTimeout(hidePreloader, 220));
      setTimeout(hidePreloader, 550);

      /* 2. Custom Animated Cursor & Mouse-Following Glow */
      const dot = document.getElementById('cursor-dot');
      const ring = document.getElementById('cursor-ring');
      const mouseGlow = document.getElementById('mouse-glow');
      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let ringX = mouseX;
      let ringY = mouseY;
      let ringFrameId = null;

      if (window.matchMedia('(pointer: fine)').matches) {
        document.addEventListener('mousemove', (e) => {
          mouseX = e.clientX;
          mouseY = e.clientY;
          document.body.classList.add('cursor-active');
          if (dot) {
            dot.style.left = mouseX + 'px';
            dot.style.top = mouseY + 'px';
          }
          if (mouseGlow) {
            mouseGlow.style.transform = `translate(${mouseX - 280}px, ${mouseY - 280}px)`;
          }
          if (ring && ringFrameId === null) {
            ringFrameId = requestAnimationFrame(animateRing);
          }
        });

        const animateRing = () => {
          ringFrameId = null;
          ringX += (mouseX - ringX) * 0.16;
          ringY += (mouseY - ringY) * 0.16;
          if (ring) {
            ring.style.left = ringX + 'px';
            ring.style.top = ringY + 'px';
            if (Math.abs(mouseX - ringX) > 0.1 || Math.abs(mouseY - ringY) > 0.1) {
              ringFrameId = requestAnimationFrame(animateRing);
            }
          }
        };

        document.querySelectorAll('a, button, .glow-card, input, textarea').forEach((el) => {
          el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
          el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
        });
      }

      /* 3. Card Spotlight Hover Coordinates */
      document.querySelectorAll('.glow-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
          card.style.setProperty('--mouse-y', (e.clientY - rect.top) + 'px');
        });
      });

      /* 4. Hero Typing Effect */
      const typingEl = document.getElementById('typing-text');
      const roles = [
        'Full Stack Developer',
        'Software Engineer',
        'Frontend & UI Specialist',
        'Python Backend Explorer'
      ];
      let roleIdx = 0;
      let charIdx = roles[0].length;
      let isDeleting = true;

      function typeLoop() {
        if (!typingEl) return;
        const currentRole = roles[roleIdx];
        if (isDeleting) {
          charIdx--;
          typingEl.textContent = currentRole.substring(0, charIdx);
          if (charIdx === 0) {
            isDeleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            setTimeout(typeLoop, 350);
            return;
          }
          setTimeout(typeLoop, 45);
        } else {
          charIdx++;
          typingEl.textContent = currentRole.substring(0, charIdx);
          if (charIdx === currentRole.length) {
            isDeleting = true;
            setTimeout(typeLoop, 1800);
            return;
          }
          setTimeout(typeLoop, 80);
        }
      }
      setTimeout(typeLoop, 1600);

      /* 5. Navbar Scroll Transformation & Active Section Highlight */
      const navbar = document.getElementById('mainNavbar');
      const navLinks = document.querySelectorAll('.nav-link-custom');
      const sections = document.querySelectorAll('main section[id]');
      const parallaxLayers = document.querySelectorAll('.parallax-layer');
      const timelineWrap = document.getElementById('timeline-wrapper');
      const timelineProg = document.getElementById('timeline-progress');
      let scrollUpdateFrame = null;

      function updateScrollState() {
        const scrollY = window.scrollY;
        if (navbar) {
          navbar.classList.toggle('scrolled', scrollY > 40);
        }

        sections.forEach((sec) => {
          const top = sec.offsetTop - 160;
          const height = sec.offsetHeight;
          const id = sec.getAttribute('id');
          if (scrollY >= top && scrollY < top + height) {
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === '#' + id);
            });
          }
        });

        /* Journey Timeline Progress Line */
        if (timelineWrap && timelineProg) {
          const rect = timelineWrap.getBoundingClientRect();
          const winH = window.innerHeight;
          const progress = Math.min(1, Math.max(0, (winH * 0.65 - rect.top) / rect.height));
          timelineProg.style.height = (progress * 100) + '%';
        }

        /* Subtle Parallax Scrolling */
        parallaxLayers.forEach((layer) => {
          const speed = parseFloat(layer.dataset.speed || '0.02');
          layer.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
        });
      }

      function onScrollUpdate() {
        if (scrollUpdateFrame !== null) return;
        scrollUpdateFrame = requestAnimationFrame(() => {
          scrollUpdateFrame = null;
          updateScrollState();
        });
      }

      window.addEventListener('scroll', onScrollUpdate, { passive: true });
      onScrollUpdate();

      /* Close Mobile Offcanvas on Link Click */
      const drawerEl = document.getElementById('mobileNavDrawer');
      if (drawerEl && window.bootstrap) {
        const bsOffcanvas = bootstrap.Offcanvas.getOrCreateInstance(drawerEl);
        document.querySelectorAll('.mobile-nav-link').forEach((link) => {
          link.addEventListener('click', () => bsOffcanvas.hide());
        });
      }

      /* 6. Scroll-Triggered Reveal, Counters & Skill Bars */
      function activateElement(target) {
        target.classList.add('is-visible');

        target.querySelectorAll('.skill-progress-fill').forEach((bar) => {
          bar.style.width = bar.dataset.width || '0%';
        });

        target.querySelectorAll('.counter').forEach((counter) => {
          if (counter.dataset.animated) return;
          counter.dataset.animated = 'true';
          const targetNum = parseInt(counter.dataset.target || '0', 10);
          const duration = 1200;
          const start = performance.now();
          function step(now) {
            const elapsed = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - elapsed, 3);
            counter.textContent = Math.floor(eased * targetNum);
            if (elapsed < 1) requestAnimationFrame(step);
            else counter.textContent = targetNum;
          }
          requestAnimationFrame(step);
        });
      }

      const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          activateElement(entry.target);
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.12 });

      document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

      /* Ensure full-page canvas / non-scrolling captures show all sections */
      setTimeout(() => {
        document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
          activateElement(el);
          revealObserver.unobserve(el);
        });
      }, 650);

      /* 7. Interactive Skill Filter */
      const filterBtns = document.querySelectorAll('.skill-filter-btn');
      const skillItems = document.querySelectorAll('.skill-item');
      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          filterBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const filter = btn.dataset.filter;
          skillItems.forEach((item) => {
            const match = filter === 'all' || item.dataset.category === filter;
            item.style.display = match ? '' : 'none';
          });
        });
      });

      /* 8. Magnetic Buttons & Ripple Effect */
      document.querySelectorAll('.btn-magnetic').forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
          const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
          btn.style.transform = `translate(${x}px, ${y}px)`;
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.transform = 'translate(0, 0)';
        });
        btn.addEventListener('click', (e) => {
          const rect = btn.getBoundingClientRect();
          const ripple = document.createElement('span');
          const size = Math.max(rect.width, rect.height);
          ripple.className = 'ripple-effect';
          ripple.style.width = ripple.style.height = size + 'px';
          ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
          ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
          btn.appendChild(ripple);
          setTimeout(() => ripple.remove(), 650);
        });
      });

      /* 9. 3D Project Card Tilt Effect */
      document.querySelectorAll('.tilt-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)';
        });
      });

      /* 10. Project Live Demo Modal & Showcase Filter */
      const demoModalEl = document.getElementById('projectDemoModal');
      if (demoModalEl && window.bootstrap) {
        const demoModal = new bootstrap.Modal(demoModalEl);
        document.querySelectorAll('.project-demo-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            document.getElementById('demoModalTitle').textContent = btn.dataset.title;
            document.getElementById('demoModalImg').src = btn.dataset.img;
            document.getElementById('demoModalDesc').textContent = btn.dataset.desc;
            document.getElementById('demoModalTech').textContent = 'Stack: ' + btn.dataset.tech;
            demoModal.show();
          });
        });
      }

      const projectFilterBtns = document.querySelectorAll('.project-filter-btn');
      const projectGridItems = document.querySelectorAll('.project-grid-item');
      projectFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          projectFilterBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const filter = btn.dataset.projectFilter;
          projectGridItems.forEach((item) => {
            const match = filter === 'all' || item.dataset.projectCategory === filter;
            item.style.display = match ? '' : 'none';
          });
        });
      });

      /* 11. Contact Form & Copy Email */
      const copyBtn = document.getElementById('copy-email-btn');
      const emailText = document.getElementById('contact-email-text');
      if (copyBtn && emailText) {
        copyBtn.addEventListener('click', () => {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(emailText.textContent.trim()).catch(() => {});
          }
          copyBtn.innerHTML = '<i class="bi bi-check2 me-1"></i>Copied';
          setTimeout(() => {
            copyBtn.innerHTML = '<i class="bi bi-copy me-1"></i>Copy';
          }, 2000);
        });
      }

      const topicBtns = document.querySelectorAll('.topic-pill-btn');
      const subjectInput = document.getElementById('contactSubject');
      topicBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          topicBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          if (subjectInput) {
            subjectInput.value = btn.dataset.topic || '';
            subjectInput.focus();
          }
        });
      });

      const messageInput = document.getElementById('contactMessage');
      const charCountEl = document.getElementById('message-char-count');
      if (messageInput && charCountEl) {
        messageInput.addEventListener('input', () => {
          charCountEl.textContent = `${messageInput.value.length} / 500`;
        });
      }

      const contactForm = document.getElementById('contact-form');
      const formFeedback = document.getElementById('form-feedback');
      const emailFallback = document.getElementById('contact-email-fallback');
      if (contactForm && formFeedback) {
        contactForm.addEventListener('submit', (e) => {
          e.preventDefault();
          if (!contactForm.checkValidity()) {
            contactForm.classList.add('was-validated');
            formFeedback.textContent = 'Please complete all required fields.';
            return;
          }
          const recipient = emailText ? emailText.textContent.trim() : '';
          const senderName = document.getElementById('contactName').value.trim();
          const senderEmail = document.getElementById('contactEmail').value.trim();
          const subject = document.getElementById('contactSubject').value.trim();
          const message = messageInput.value.trim();
          const body = `Name: ${senderName}\nEmail: ${senderEmail}\n\n${message}`;
          const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

          if (emailFallback) {
            emailFallback.href = mailtoUrl;
            emailFallback.classList.remove('d-none');
          }
          formFeedback.textContent = 'Your email app should open. Send the message there.';
          window.location.href = mailtoUrl;
        });
      }

      /* 12. Back to Top */
      const backToTop = document.getElementById('back-to-top');
      if (backToTop) {
        backToTop.addEventListener('click', () => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      /* 13. Animated Background Particles (HTML5 Canvas) */
      const canvas = document.getElementById('particles-canvas');
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext('2d');
        const particles = [];
        const particleCount = window.innerWidth < 768 ? 22 : 46;

        if (ctx) {
          function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
          }
          resizeCanvas();
          window.addEventListener('resize', resizeCanvas);

          for (let i = 0; i < particleCount; i++) {
            particles.push({
              x: Math.random() * canvas.width,
              y: Math.random() * canvas.height,
              vx: (Math.random() - 0.5) * 0.35,
              vy: (Math.random() - 0.5) * 0.35,
              r: Math.random() * 1.8 + 0.6
            });
          }

          let particleFrameId = null;

          function drawParticles() {
            if (document.hidden) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < particles.length; i++) {
              const p = particles[i];
              p.x += p.vx;
              p.y += p.vy;
              if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
              if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

              ctx.beginPath();
              ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
              ctx.fill();

              for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const distanceSquared = dx * dx + dy * dy;
                if (distanceSquared < 16900) {
                  const distance = Math.sqrt(distanceSquared);
                  ctx.beginPath();
                  ctx.moveTo(p.x, p.y);
                  ctx.lineTo(p2.x, p2.y);
                  ctx.strokeStyle = `rgba(139, 92, 246, ${(1 - distance / 130) * 0.14})`;
                  ctx.lineWidth = 0.8;
                  ctx.stroke();
                }
              }
            }
            particleFrameId = requestAnimationFrame(drawParticles);
          }

          function syncParticleAnimation() {
            if (document.hidden) {
              if (particleFrameId !== null) cancelAnimationFrame(particleFrameId);
              particleFrameId = null;
            } else if (particleFrameId === null) {
              particleFrameId = requestAnimationFrame(drawParticles);
            }
          }

          document.addEventListener('visibilitychange', syncParticleAnimation);
          drawParticles();
        }
      }

      /* 14. Interactive Timeline Journey Controller */
      const timelineItems = Array.from(document.querySelectorAll('#timeline-wrapper .timeline-item'));
      const inspectorPhase = document.getElementById('inspector-phase');
      const inspectorYear = document.getElementById('inspector-year');
      const inspectorTitle = document.getElementById('inspector-title');
      const inspectorDetail = document.getElementById('inspector-detail');
      const inspectorTags = document.getElementById('inspector-tags');
      const inspectorDots = document.getElementById('inspector-step-dots');
      const prevBtn = document.getElementById('journey-prev-btn');
      const nextBtn = document.getElementById('journey-next-btn');
      const stepPills = Array.from(document.querySelectorAll('.journey-step-pill'));
      let currentStep = 0;

      function selectTimelineStep(index) {
        if (!timelineItems.length) return;
        currentStep = (index + timelineItems.length) % timelineItems.length;
        const activeItem = timelineItems[currentStep];

        timelineItems.forEach((item, idx) => {
          const card = item.querySelector('.timeline-card');
          const isActive = idx === currentStep;
          item.setAttribute('aria-pressed', isActive ? 'true' : 'false');
          if (card) {
            card.style.borderColor = isActive ? 'rgba(56, 189, 248, 0.55)' : '';
            card.style.boxShadow = isActive ? '0 0 28px rgba(59, 130, 246, 0.16)' : '';
          }
        });

        stepPills.forEach((pill, idx) => {
          const isActive = idx === currentStep;
          pill.classList.toggle('active', isActive);
          pill.style.background = isActive ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.04)';
          pill.style.borderColor = isActive ? 'rgba(56, 189, 248, 0.55)' : 'rgba(255, 255, 255, 0.1)';
          pill.style.color = isActive ? '#ffffff' : 'var(--text-secondary)';
        });

        if (inspectorPhase) inspectorPhase.textContent = activeItem.dataset.phase || '';
        if (inspectorYear) inspectorYear.textContent = activeItem.dataset.year || '';
        if (inspectorTitle) inspectorTitle.textContent = activeItem.dataset.title || '';
        if (inspectorDetail) inspectorDetail.textContent = activeItem.dataset.detail || '';
        if (inspectorDots) inspectorDots.textContent = `${currentStep + 1} / ${timelineItems.length}`;
        if (inspectorTags) {
          const tags = (activeItem.dataset.tags || '').split(',').filter(Boolean);
          inspectorTags.innerHTML = tags.map((t) => `<span class="tech-pill">${t.trim()}</span>`).join('');
        }
      }

      timelineItems.forEach((item, idx) => {
        item.style.cursor = 'pointer';
        item.addEventListener('click', () => selectTimelineStep(idx));
        item.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectTimelineStep(idx);
          }
        });
      });

      stepPills.forEach((pill, idx) => {
        pill.addEventListener('click', () => selectTimelineStep(idx));
      });

      if (prevBtn) prevBtn.addEventListener('click', () => selectTimelineStep(currentStep - 1));
      if (nextBtn) nextBtn.addEventListener('click', () => selectTimelineStep(currentStep + 1));
    })();
  