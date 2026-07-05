(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;

  /* ========================================================================
     0. Preloader
     ==================================================================== */
  window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;
    setTimeout(() => preloader.classList.add('is-hidden'), 600);
  });

  /* ========================================================================
     0b. Hero video/image fallback
     Purpose: the template ships with an empty <video><source src=""></video>.
     A browser with an empty src fires no usable video, so by default we show
     the <img> fallback. Once a real video file is wired in (src attribute
     filled in), this detects it and swaps to the video, hiding the fallback.
     ==================================================================== */
  (() => {
    const heroSection = document.getElementById('hero');
    const video = heroSection?.querySelector('[data-media="hero-main-video"]');
    const source = video?.querySelector('source');
    if (!heroSection || !video || !source) return;

    const hasRealSrc = source.getAttribute('src') && source.getAttribute('src').trim() !== '';
    if (hasRealSrc) {
      heroSection.classList.add('hero--has-video');
      video.load();
    } else {
      video.style.display = 'none';
    }
  })();

  /* ========================================================================
     1. Split text into lines for data-reveal-lines
     Trigger: DOMContentLoaded | Duration: 1s | Easing: ease-luxury
     Purpose: signature "smooth reveal" — each heading line rises independently
     ==================================================================== */
  function wrapLines(el) {
    // Wrap each <br>-separated chunk in .line-wrap > .line-inner
    const html = el.innerHTML;
    const parts = html.split(/<br\s*\/?>/i);
    el.innerHTML = parts
      .map(p => `<span class="line-wrap"><span class="line-inner">${p}</span></span>`)
      .join('');
  }
  document.querySelectorAll('[data-reveal-lines]').forEach(wrapLines);

  /* ========================================================================
     2. Scroll reveal via IntersectionObserver
     Trigger: element enters viewport (20% threshold)
     Duration: 0.9-1.2s | Delay: staggered 80ms per sibling | Easing: ease-luxury
     Purpose: content arrives with weight, never pops in
     ==================================================================== */
  const revealTargets = document.querySelectorAll('[data-reveal], [data-reveal-lines]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = Array.from(entry.target.parentElement?.children || [])
          .filter(c => c.hasAttribute('data-reveal') || c.hasAttribute('data-reveal-lines'))
          .indexOf(entry.target) * 90;
        setTimeout(() => entry.target.classList.add('is-visible'), reducedMotion ? 0 : delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  revealTargets.forEach(el => revealObserver.observe(el));

  /* ========================================================================
     3. Glass panel light-sweep on first view
     Trigger: enters viewport | Duration: 2.4s | Easing: ease-glass
     Purpose: "Glass Refraction" — panels catch light once, not repeatedly
     ==================================================================== */
  const glassObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('sweep');
        glassObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.glass-panel').forEach(el => glassObserver.observe(el));

  /* ========================================================================
     4. Nav scroll state
     Trigger: scroll position > 40px | Duration: 0.7s
     ==================================================================== */
  const nav = document.getElementById('nav');
  let lastScrollCheck = false;
  function updateNav() {
    const scrolled = window.scrollY > 40;
    if (scrolled !== lastScrollCheck) {
      nav.classList.toggle('is-scrolled', scrolled);
      lastScrollCheck = scrolled;
    }
  }
  window.addEventListener('scroll', updateNav, { passive: true });

  /* ========================================================================
     5. Mobile menu toggle
     Trigger: burger click | Duration: 0.35s | Easing: ease-luxury
     Purpose: burger bars rotate into a cross (.is-active) while the menu opens
     ==================================================================== */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('is-open');
      burger.classList.toggle('is-active', isOpen);
      burger.setAttribute('aria-expanded', String(isOpen));
      burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('is-open');
        burger.classList.remove('is-active');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Открыть меню');
        document.body.style.overflow = '';
      });
    });
  }

  /* ========================================================================
     6. Smooth scroll for data-scroll-to
     ==================================================================== */
  document.querySelectorAll('[data-scroll-to]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.querySelector(btn.dataset.scrollTo);
      target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  });
  document.getElementById('boutique-cta')?.addEventListener('click', () => {
    document.getElementById('contacts')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  /* ========================================================================
     7. Mouse parallax on hero + depth layers
     Trigger: mousemove | Duration: continuous, eased per-frame | Easing: lerp 0.06
     Purpose: "Mouse Parallax" + "Depth Movement" — background drifts opposite cursor
     ==================================================================== */
  if (!isTouch && !reducedMotion) {
    const layers = document.querySelectorAll('[data-parallax-layer]');
    let mouseX = 0, mouseY = 0;
    let currentX = {}, currentY = {};

    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function animateParallax() {
      layers.forEach((layer, i) => {
        const depth = parseFloat(layer.dataset.parallaxLayer) || 0.1;
        const targetX = mouseX * depth * 30;
        const targetY = mouseY * depth * 30;
        currentX[i] = currentX[i] || 0;
        currentY[i] = currentY[i] || 0;
        currentX[i] += (targetX - currentX[i]) * 0.06;
        currentY[i] += (targetY - currentY[i]) * 0.06;
        layer.style.transform = `translate3d(${currentX[i]}px, ${currentY[i]}px, 0)`;
      });
      requestAnimationFrame(animateParallax);
    }
    requestAnimationFrame(animateParallax);
  }

  /* ========================================================================
     8. Magnetic buttons
     Trigger: mousemove within button bounds | Duration: 0.3s release | Easing: ease-luxury
     Purpose: "Magnetic Buttons" — CTA subtly follows cursor within its bounds
     ==================================================================== */
  if (!isTouch && !reducedMotion) {
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.28}px, ${y * 0.45}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
      });
    });
  }

  /* ========================================================================
     9. Tilt effect on philosophy panels
     Trigger: mousemove within panel | Duration: instant + 0.4s release
     Purpose: "Luxury Hover" — panels tilt subtly toward cursor, like glass in a case
     ==================================================================== */
  if (!isTouch && !reducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach(panel => {
      panel.addEventListener('mousemove', (e) => {
        const rect = panel.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        panel.style.transform = `perspective(800px) rotateY(${px * 4}deg) rotateX(${-py * 4}deg) translateY(-6px)`;
      });
      panel.addEventListener('mouseleave', () => {
        panel.style.transition = 'transform 0.6s cubic-bezier(0.16,1,0.3,1)';
        panel.style.transform = 'perspective(800px) rotateY(0) rotateX(0) translateY(0)';
        setTimeout(() => { panel.style.transition = ''; }, 600);
      });
    });
  }

  /* ========================================================================
     10. Collections drift — drag-to-scroll + subtle depth on scroll position
     Trigger: pointerdown/move | Purpose: physical "floating gallery" feel
     ==================================================================== */
  const drift = document.getElementById('collections-drift');
  if (drift) {
    let isDown = false, startX = 0, scrollLeft = 0;
    drift.addEventListener('pointerdown', (e) => {
      isDown = true;
      startX = e.pageX - drift.offsetLeft;
      scrollLeft = drift.scrollLeft;
      drift.setPointerCapture(e.pointerId);
    });
    drift.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const x = e.pageX - drift.offsetLeft;
      drift.scrollLeft = scrollLeft - (x - startX) * 1.4;
    });
    ['pointerup', 'pointerleave'].forEach(evt =>
      drift.addEventListener(evt, () => { isDown = false; })
    );

    // Cards drift slightly based on distance from viewport center — "Floating Animation"
    // Only applies transform to cards already revealed (.is-visible), so the drift
    // never fights with the initial reveal-in transition on a still-hidden card.
    if (!reducedMotion) {
      const cards = drift.querySelectorAll('.collection-card');
      function updateDrift() {
        const centerX = window.innerWidth / 2;
        cards.forEach(card => {
          if (!card.classList.contains('is-visible')) return;
          const rect = card.getBoundingClientRect();
          const cardCenter = rect.left + rect.width / 2;
          const distance = (cardCenter - centerX) / window.innerWidth;
          const lift = Math.max(0, 1 - Math.abs(distance) * 1.4) * 10;
          card.style.transform = `translateY(${-lift}px)`;
        });
        requestAnimationFrame(updateDrift);
      }
      requestAnimationFrame(updateDrift);
    }
  }

  /* ========================================================================
     11. Cursor light trail (signature element)
     Trigger: mousemove | Duration: continuous, particles fade over ~0.8s
     Easing: quadratic falloff | Purpose: the one bold, memorable interaction —
     a warm gold trail that follows the cursor across the entire page,
     refracting subtly as it passes over glass panels.
     ==================================================================== */
  if (!isTouch && !reducedMotion) {
    const canvas = document.getElementById('cursor-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let cw = window.innerWidth, ch = window.innerHeight;

    function resize() {
      cw = window.innerWidth;
      ch = window.innerHeight;
      canvas.width = cw * devicePixelRatio;
      canvas.height = ch * devicePixelRatio;
      canvas.style.width = cw + 'px';
      canvas.style.height = ch + 'px';
      ctx.scale(devicePixelRatio, devicePixelRatio);
    }
    resize();
    window.addEventListener('resize', resize);

    let lastX = null, lastY = null;
    window.addEventListener('mousemove', (e) => {
      const x = e.clientX, y = e.clientY;
      if (lastX !== null) {
        const dist = Math.hypot(x - lastX, y - lastY);
        const steps = Math.min(Math.max(Math.floor(dist / 6), 1), 6);
        for (let i = 0; i < steps; i++) {
          const t = i / steps;
          particles.push({
            x: lastX + (x - lastX) * t,
            y: lastY + (y - lastY) * t,
            life: 1,
            r: 1.5 + Math.random() * 1.5
          });
        }
      }
      lastX = x; lastY = y;
      if (particles.length > 140) particles.splice(0, particles.length - 140);
    }, { passive: true });

    function renderTrail() {
      ctx.clearRect(0, 0, cw, ch);
      particles.forEach(p => {
        ctx.beginPath();
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
        grad.addColorStop(0, `rgba(228, 200, 150, ${0.35 * p.life})`);
        grad.addColorStop(1, 'rgba(228, 200, 150, 0)');
        ctx.fillStyle = grad;
        ctx.arc(p.x, p.y, p.r * 6, 0, Math.PI * 2);
        ctx.fill();
        p.life -= 0.028;
      });
      particles = particles.filter(p => p.life > 0);
      requestAnimationFrame(renderTrail);
    }
    requestAnimationFrame(renderTrail);
  }

  /* ========================================================================
     12. Craft reel — sequential highlight on scroll (documentary pacing)
     Trigger: scroll through .craft__reel | Purpose: frames feel like film stills
     ==================================================================== */
  const craftFrames = document.querySelectorAll('.craft__frame');
  if (craftFrames.length) {
    const craftObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        entry.target.style.opacity = entry.isIntersecting ? '1' : '0.55';
      });
    }, { threshold: 0.6 });
    craftFrames.forEach(f => {
      f.style.transition = 'opacity 0.6s ease';
      craftObserver.observe(f);
    });
  }

  /* ========================================================================
     13. Featured exhibits — object gentle float
     Purpose: "Floating Animation" — museum objects breathe in place
     ==================================================================== */
  if (!reducedMotion) {
    document.querySelectorAll('.featured__object').forEach((img, i) => {
      img.style.animation = `object-float ${5 + i * 0.6}s ease-in-out infinite`;
      img.style.animationDelay = `${i * 0.4}s`;
    });
    const styleTag = document.createElement('style');
    styleTag.textContent = `
      @keyframes object-float {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(-14px) rotate(0.6deg); }
      }
    `;
    document.head.appendChild(styleTag);
  }

  /* ========================================================================
     14. Booking form — validation + success state
     Trigger: submit | Purpose: front-end only — no server configured yet,
     so a valid submission is confirmed in-place rather than actually sent.
     Wire the fetch/endpoint call marked below once a backend is ready.
     ==================================================================== */
  const bookingForm = document.getElementById('booking-form');
  const bookingSuccess = document.getElementById('form-success');
  if (bookingForm && bookingSuccess) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!bookingForm.checkValidity()) {
        bookingForm.reportValidity();
        return;
      }

      // TODO: replace with a real request once a booking endpoint exists, e.g.:
      // await fetch('/api/booking', { method: 'POST', body: new FormData(bookingForm) });

      bookingForm.querySelectorAll('input, select, textarea, button').forEach(el => el.disabled = true);
      bookingSuccess.hidden = false;
      bookingSuccess.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    });
  }

})();
