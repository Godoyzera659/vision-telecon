'use strict';

// V2: progressive, dependency-free enhancements. Core portfolio and form live in app.js.
(() => {
  const one = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = one('#motion-toggle');
  let manuallyPaused = false;
  let observer;
  let demoTimer;
  let demoRunning = false;
  const sequence = ['infra', 'energy', 'connect'];
  let nextStep = 0;
  let frame = 0;
  let heroVisible = true;

  const paused = () => preference.matches || manuallyPaused;
  function syncMotion() {
    const disabled = paused();
    root.classList.toggle('motion-paused', disabled);
    motionButton.setAttribute('aria-pressed', String(disabled));
    motionButton.textContent = disabled ? 'Animações pausadas' : 'Pausar animações';
    motionButton.disabled = preference.matches;
    motionButton.title = preference.matches ? 'Movimento reduzido nas preferências do dispositivo' : '';
    if (disabled) {
      heroAnimation?.cancel();
      all('.reveal').forEach(el => el.classList.add('visible'));
      one('.hero-visual').style.removeProperty('--parallax');
      stopDemo();
    }
    syncRotation();
  }
  motionButton.addEventListener('click', () => { manuallyPaused = !manuallyPaused; syncMotion(); });
  preference.addEventListener('change', syncMotion);

  if ('IntersectionObserver' in window) {
    root.classList.add('motion-ready');
    observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.08 });
    all('.reveal').forEach(el => observer.observe(el));
    const activityObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle('in-view', entry.isIntersecting);
      if (entry.target.matches('.hero')) heroVisible = entry.isIntersecting;
      if (entry.target.matches('.blueprint') && !entry.isIntersecting) stopDemo();
    }), { rootMargin: '60px' });
    all('.hero, .blueprint, .campaign').forEach(el => activityObserver.observe(el));
  } else {
    all('.hero, .blueprint, .campaign').forEach(el => el.classList.add('in-view'));
  }
  all('.services .reveal, .compare-grid .reveal').forEach((el, i) => {
    el.style.setProperty('--reveal-delay', `${(i % 3) * 85}ms`);
  });

  // Keep the active image visible while decoding the next photograph.
  const highlights = [
    { src: 'assets/vision/rack-final.webp', alt: 'Rack com equipamentos e cabeamento organizado', title: 'Conectividade em cada detalhe.', sub: 'Cabeamento estruturado · racks · fibra óptica', label: 'Lógica & conectividade', position: '50% 44%', detail: 'assets/vision/cabeamento.webp', detailAlt: 'Detalhe da organização dos cabos de rede', caption: 'Feixes de cabos no rack', tone: 'connect' },
    { src: 'assets/vision/quadro-laranja.webp', alt: 'Quadro elétrico com barramentos e circuitos identificados', title: 'Do quadro a cada circuito.', sub: 'Distribuição · quadros · instalações elétricas', label: 'Elétrica & energia', position: '50% 38%', detail: 'assets/pda/39.webp', detailAlt: 'Componentes de um painel de comando elétrico', caption: 'Detalhe do comando elétrico', tone: 'energy' },
    { src: 'assets/pda/32.webp', alt: 'Eletrocalha, estrutura aparente e iluminação em ambiente técnico', title: 'Os caminhos da instalação.', sub: 'Passagens · infraestrutura · recomposição civil', label: 'Civil & infraestrutura', position: '63% 35%', detail: 'assets/pda/36.webp', detailAlt: 'Eletroduto embutido em abertura na alvenaria', caption: 'Eletroduto na alvenaria', tone: 'infra' }
  ];
  const heroImage = one('#hero-image');
  const carousel = one('.hero-visual');
  const slide = one('#hero-slide');
  const rotationButton = one('#hero-rotation');
  const caption = one('.hero-caption');
  let selection = 0;
  let requestedIndex = 0;
  let heroAnimation;
  let selectionRequest = 0;
  let rotationTimer;
  let carouselVisible = !('IntersectionObserver' in window);
  let rotationPaused = false;
  let pointerOver = false;
  let hasFocus = false;
  let touchStart;

  function syncRotation() {
    clearInterval(rotationTimer);
    const fixed = paused();
    const stopped = rotationPaused || fixed;
    rotationButton.disabled = fixed;
    rotationButton.setAttribute('aria-label', fixed ? 'Reprodução automática desativada' : stopped ? 'Reproduzir carrossel' : 'Pausar carrossel');
    rotationButton.querySelector('use').setAttribute('href', stopped ? '#icon-play' : '#icon-pause');
    if (stopped || pointerOver || hasFocus || !carouselVisible || document.hidden) return;
    rotationTimer = setInterval(() => {
      if (!document.querySelector('dialog[open]')) changeSlide(1, true);
    }, 6500);
  }

  function changeSlide(direction, automatic = false) {
    return selectHero((requestedIndex + direction + highlights.length) % highlights.length, automatic, direction);
  }
  async function selectHero(index, automatic = false, direction = 1) {
    requestedIndex = index;
    const request = ++selectionRequest;
    caption.setAttribute('aria-live', automatic ? 'off' : 'polite');
    if (!automatic) syncRotation();
    if (selection === index) return;
    const highlight = highlights[index];
    const preload = new Image();
    preload.src = highlight.src;
    try { await preload.decode(); } catch {
      if (request === selectionRequest) requestedIndex = selection;
      return;
    }
    if (request !== selectionRequest) return;
    if (automatic && (paused() || rotationPaused || !carouselVisible || document.hidden || hasFocus || pointerOver)) {
      requestedIndex = selection;
      return;
    }
    selection = index;
    heroAnimation?.cancel();
    heroImage.src = highlight.src;
    heroImage.alt = highlight.alt;
    heroImage.style.objectPosition = highlight.position;
    slide.setAttribute('aria-label', (index + 1) + ' de ' + highlights.length);
    one('#hero-title').textContent = highlight.title;
    one('#hero-sub').textContent = highlight.sub;
    one('#hero-category').textContent = highlight.label;
    one('#hero-detail-image').src = highlight.detail;
    one('#hero-detail-image').alt = highlight.detailAlt;
    one('#hero-detail-caption').textContent = highlight.caption;
    one('.hero-visual').dataset.tone = highlight.tone;
    all('[data-hero]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.hero) === index)));
    if (!paused() && heroImage.animate) heroAnimation = heroImage.animate(
      [{ opacity: 0.35, transform: 'scale(1.05) translateX(' + (direction * 1.8) + '%)' }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)' }
    );
  }
  all('[data-hero]').forEach(button => button.addEventListener('click', () => selectHero(Number(button.dataset.hero))));
  one('#hero-prev').addEventListener('click', () => changeSlide(-1));
  one('#hero-next').addEventListener('click', () => changeSlide(1));
  rotationButton.addEventListener('click', () => {
    rotationPaused = !rotationPaused;
    if (!rotationPaused) {
      // Explicit playback starts even while the play button still has focus.
      hasFocus = false;
      pointerOver = false;
    }
    syncRotation();
  });
  carousel.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { pointerOver = true; syncRotation(); }
  });
  carousel.addEventListener('pointerleave', () => { pointerOver = false; syncRotation(); });
  carousel.addEventListener('focusin', () => { hasFocus = true; syncRotation(); });
  carousel.addEventListener('focusout', event => { hasFocus = carousel.contains(event.relatedTarget); syncRotation(); });
  carousel.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    changeSlide(event.key === 'ArrowLeft' ? -1 : 1);
  });
  slide.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType === 'mouse' || event.target.closest('button')) return;
    touchStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    slide.setPointerCapture(event.pointerId);
  });
  slide.addEventListener('pointercancel', () => { touchStart = null; });
  slide.addEventListener('pointerup', event => {
    if (!touchStart || touchStart.id !== event.pointerId) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) changeSlide(dx < 0 ? 1 : -1);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      carouselVisible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      syncRotation();
    }, { threshold: [0, 0.25] }).observe(slide);
  }

  // Each layer is independent: all eight combinations remain usable.
  const active = new Set();
  const model = one('#building-model');
  const descriptions = {
    energy: 'Elétrica: quadro de distribuição, circuitos, pontos e iluminação conectados.',
    connect: 'Lógica: rack, fibra e pontos de dados conectam os ambientes.',
    infra: 'Civil: passagens, eletrodutos e recomposição preparam a estrutura para receber as instalações.'
  };
  const serviceNames = { energy: 'Elétrica', connect: 'Lógica e cabeamento', infra: 'Reparos civis' };
  function renderLayers() {
    all('[data-layer]').forEach(button => {
      const enabled = active.has(button.dataset.layer);
      button.setAttribute('aria-pressed', String(enabled));
    });
    all('.building-layer').forEach(layer => layer.classList.toggle('active', active.has(layer.id)));
    model.classList.toggle('complete', active.size === 3);
    one('#layer-count').textContent = `${active.size} de 3 camadas`;
    one('#model-state').textContent = active.size === 3 ? 'Solução integrada' : active.size ? 'Estrutura em composição' : 'Blueprint · estrutura base';
    all('.assembly-progress span').forEach((bar, i) => bar.classList.toggle('filled', i < active.size));
    let summary = 'Escolha uma camada para ver seu percurso na edificação.';
    if (active.size === 3) summary = 'As passagens recebem os circuitos e a rede. As três especialidades estão selecionadas para o orçamento.';
    else if (active.size) summary = [...active].map(key => descriptions[key]).join(' ');
    one('#layer-desc').textContent = summary;
    one('#building-description').textContent = summary;
    one('#integration-quote').textContent = active.size === 3 ? 'Quero uma solução completa' : 'Planejar meu projeto';
    one('#reset-layers').disabled = active.size === 0 && !demoRunning;
  }
  function stopDemo() {
    clearTimeout(demoTimer);
    demoRunning = false;
    const button = one('#demo-layers');
    button.textContent = nextStep ? 'Continuar demonstração' : 'Ver integração completa';
    button.setAttribute('aria-pressed', 'false');
  }
  all('[data-layer]').forEach(button => button.addEventListener('click', () => {
    nextStep = 0;
    stopDemo();
    const key = button.dataset.layer;
    active.has(key) ? active.delete(key) : active.add(key);
    renderLayers();
  }));
  one('#reset-layers').addEventListener('click', () => { nextStep = 0; stopDemo(); active.clear(); renderLayers(); });
  one('#demo-layers').addEventListener('click', () => {
    if (demoRunning) { stopDemo(); renderLayers(); return; }
    if (!nextStep) active.clear();
    if (paused()) {
      sequence.forEach(key => active.add(key));
      nextStep = 0;
      stopDemo();
      renderLayers();
      return;
    }
    demoRunning = true;
    one('#demo-layers').textContent = 'Pausar demonstração';
    one('#demo-layers').setAttribute('aria-pressed', 'true');
    const advance = () => {
      active.add(sequence[nextStep++]);
      renderLayers();
      if (nextStep < sequence.length) demoTimer = setTimeout(advance, 1400);
      else { nextStep = 0; stopDemo(); renderLayers(); }
    };
    advance();
  });
  const modelSelections = new Set();
  const serviceInputs = all('input[name="service"]');
  serviceInputs.forEach(input => input.addEventListener('change', () => modelSelections.delete(input)));
  one('#quote-form').addEventListener('reset', () => modelSelections.clear());
  one('#integration-quote').addEventListener('click', () => {
    const selected = new Set([...active].map(key => serviceNames[key]));
    for (const input of serviceInputs) {
      if (selected.has(input.value) && !input.checked) {
        input.checked = true;
        modelSelections.add(input);
      } else if (!selected.has(input.value) && modelSelections.delete(input)) {
        input.checked = false;
      }
    }
  });

  // Campaign is explicit and configurable; no fabricated price, deadline or timer.
  const campaign = window.VISION_CONFIG.campaign;
  if (campaign?.enabled === false) all('[data-campaign-surface]').forEach(el => { el.hidden = true; });
  let campaignSelected = false;
  all('[data-campaign-quote]').forEach(link => link.addEventListener('click', () => {
    campaignSelected = true;
    one('#campaign-interest').hidden = false;
    one('#quote-form').dataset.campaign = campaign?.label || 'Inauguração do site + Black Friday';
  }));
  one('#remove-campaign').addEventListener('click', () => {
    campaignSelected = false;
    one('#campaign-interest').hidden = true;
    delete one('#quote-form').dataset.campaign;
  });
  // A native form reset also clears the campaign selection.
  one('#quote-form').addEventListener('reset', () => {
    if (campaignSelected) one('#remove-campaign').click();
  });

  function onScroll() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      one('.header').classList.toggle('scrolled', window.scrollY > 24);
      if (heroVisible && !paused() && matchMedia('(min-width: 1000px) and (pointer: fine)').matches) {
        one('.hero-visual').style.setProperty('--parallax', `${Math.min(window.scrollY * 0.055, 24)}px`);
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', () => {
    root.classList.toggle('page-hidden', document.hidden);
    if (document.hidden) stopDemo();
    syncRotation();
  });
  renderLayers();
  syncMotion();
  onScroll();
})();
