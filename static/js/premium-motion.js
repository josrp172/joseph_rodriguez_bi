(function () {
  'use strict';

  const initPremiumMotion = () => {
    const root = document.documentElement;
    const body = document.body;
    const systemReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const motionToggle = document.getElementById('motion-toggle');
    const storageKey = 'jr-motion-mode';

    let storedMode = '';
    try { storedMode = localStorage.getItem(storageKey) || ''; } catch (_) { /* storage can be unavailable */ }
    let motionMode = systemReduced ? 'calm' : (storedMode === 'calm' ? 'calm' : 'full');

    const updateMotionControl = () => {
      root.dataset.motion = motionMode;
      if (!motionToggle) return;
      const full = motionMode === 'full';
      motionToggle.setAttribute('aria-pressed', String(!full));
      motionToggle.querySelector('span').textContent = `Motion: ${full ? 'Full' : 'Calm'}`;
      motionToggle.querySelector('i').className = full ? 'fas fa-wave-square' : 'fas fa-minus';
      if (systemReduced) {
        motionToggle.disabled = true;
        motionToggle.title = 'Calm motion follows your system accessibility preference';
      }
    };

    updateMotionControl();
    motionToggle?.addEventListener('click', () => {
      if (systemReduced) return;
      motionMode = motionMode === 'full' ? 'calm' : 'full';
      try { localStorage.setItem(storageKey, motionMode); } catch (_) { /* no-op */ }
      updateMotionControl();
      if (motionMode === 'calm') {
        window.jrTyped?.destroy?.();
        window.jrTyped = null;
        const role = document.getElementById('typed-roles');
        if (role) role.textContent = 'Senior BI Engineer';
        window.setHeroScene?.(0);
        document.querySelectorAll('[data-premium-reveal]').forEach((el) => el.classList.add('is-revealed'));
      } else {
        window.startHeroTyping?.();
      }
    });

    document.querySelectorAll('[data-aos]').forEach((el) => el.removeAttribute('data-aos'));
    body.classList.add('premium-motion');

    /* One coordinated entrance system replaces stacked AOS + nested reveals. */
    const revealGroups = [
      ['.employer-snapshot .sec-head', 'rise'],
      ['.snapshot-grid .snapshot-card', 'deck'],
      ['.snapshot-credentials', 'rise'],
      ['#about .sec-head, #about .bento-card', 'rise'],
      ['.progress-skills .progress-skill', 'assemble'],
      ['.exp-side', 'side'],
      ['.experience-list .experience-item', 'timeline'],
      ['#projects .projects-header, #project-filters', 'rise'],
      ['#projects .project-card', 'project'],
      ['.resume-showcase-head, .resume-showcase-card', 'project'],
      ['#contact .sec-head, #contact .contact-card', 'rise']
    ];
    const revealTargets = [];
    revealGroups.forEach(([selector, kind]) => {
      document.querySelectorAll(selector).forEach((el, index) => {
        el.dataset.premiumReveal = kind;
        el.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 70}ms`);
        revealTargets.push(el);
      });
    });

    const reveal = (el) => el.classList.add('is-revealed');
    if (motionMode !== 'full' || !('IntersectionObserver' in window)) {
      revealTargets.forEach(reveal);
    } else {
      let observerFired = false;
      const revealObserver = new IntersectionObserver((entries) => {
        observerFired = true;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: .14, rootMargin: '0px 0px -8% 0px' });
      revealTargets.forEach((el) => revealObserver.observe(el));
      /* Safety net: if the observer never delivers (broken/suspended IO),
         content must never stay hidden — reveal everything. */
      setTimeout(() => {
        if (!observerFired) { revealObserver.disconnect(); revealTargets.forEach(reveal); }
      }, 2500);
    }

    /* Pause expensive continuous effects whenever they cannot be seen. */
    const pausable = [document.querySelector('.hero-stage'), document.querySelector('.tech-marquee')].filter(Boolean);
    if ('IntersectionObserver' in window) {
      const motionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => entry.target.classList.toggle('is-in-view', entry.isIntersecting));
      }, { rootMargin: '120px 0px' });
      pausable.forEach((el) => motionObserver.observe(el));
    } else {
      pausable.forEach((el) => el.classList.add('is-in-view'));
    }
    const syncVisibility = () => body.classList.toggle('page-hidden', document.hidden);
    document.addEventListener('visibilitychange', syncVisibility);
    syncVisibility();

    /* A single rAF pointer coordinator powers restrained depth on supporting cards. */
    if (finePointer && !systemReduced) {
      const depthSelector = '.snapshot-card, .bento-card, .progress-skill, .contact-card';
      let activeCard = null;
      let pointerX = 0;
      let pointerY = 0;
      let rafId = 0;

      const resetCard = (card) => {
        if (!card) return;
        card.classList.remove('depth-active');
        ['--depth-rx', '--depth-ry', '--shine-x', '--shine-y'].forEach((name) => card.style.removeProperty(name));
      };

      const renderDepth = () => {
        rafId = 0;
        if (!activeCard || motionMode !== 'full') return;
        const rect = activeCard.getBoundingClientRect();
        const nx = Math.max(0, Math.min(1, (pointerX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (pointerY - rect.top) / rect.height));
        activeCard.style.setProperty('--depth-rx', `${((.5 - ny) * 4).toFixed(2)}deg`);
        activeCard.style.setProperty('--depth-ry', `${((nx - .5) * 5).toFixed(2)}deg`);
        activeCard.style.setProperty('--shine-x', `${(nx * 100).toFixed(1)}%`);
        activeCard.style.setProperty('--shine-y', `${(ny * 100).toFixed(1)}%`);
      };

      document.addEventListener('pointermove', (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        const nextCard = event.target.closest(depthSelector);
        if (nextCard !== activeCard) {
          resetCard(activeCard);
          activeCard = nextCard;
          activeCard?.classList.add('depth-active');
        }
        if (!rafId && activeCard) rafId = requestAnimationFrame(renderDepth);
      }, { passive: true });

      document.addEventListener('pointerout', (event) => {
        if (!activeCard || activeCard.contains(event.relatedTarget)) return;
        cancelAnimationFrame(rafId);
        rafId = 0;
        resetCard(activeCard);
        activeCard = null;
      }, { passive: true });
    }

    /* The timeline now has one scroll-led focal point instead of a looping traveler. */
    const experienceItems = [...document.querySelectorAll('.experience-item')];
    if (experienceItems.length && 'IntersectionObserver' in window) {
      const experienceObserver = new IntersectionObserver((entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        experienceItems.forEach((item) => item.classList.toggle('is-current', item === visible.target));
      }, { threshold: [.25, .55, .8], rootMargin: '-24% 0px -48% 0px' });
      experienceItems.forEach((item) => experienceObserver.observe(item));
    }

    document.querySelectorAll('.toggle-extra').forEach((button) => button.setAttribute('aria-expanded', 'false'));
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPremiumMotion, { once: true });
  } else {
    initPremiumMotion();
  }
})();
