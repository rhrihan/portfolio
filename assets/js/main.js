/* ==========================================================================
   RAKIBUL HASAN RIHAN - PORTFOLIO INTERACTION ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initBrandTypewriter();
  initBlurRevealAnimations();
  initNavbarScroll();
  initCreativeIDTilt();
  initHeroVideoControls();
  initVideoModal();
  initContactForm();
  initFaqAccordion();
  initLiveClock();
  initParallaxShapes();
  initPinnedPanels();
  initThumbnailLoops();
  initExploreWork();
  initSmmSection();
  initAcademicNoticeModal();
});

/* ==========================================================================
   0. Code Editor Typewriter Animation for Brand Logo
   ========================================================================== */
function initBrandTypewriter() {
  const brandTextEl = document.getElementById('navBrandText');
  if (!brandTextEl) return;

  const fullText = "RH_Rihan/portfolio";
  let charIdx = 0;
  let started = false;

  function typeChar() {
    if (charIdx < fullText.length) {
      brandTextEl.textContent += fullText.charAt(charIdx);
      charIdx++;
      setTimeout(typeChar, 85 + Math.random() * 40);
    }
  }

  function startTyping() {
    if (started) return;
    started = true;
    setTimeout(typeChar, 300);
  }

  // Wait for fonts to be ready before typing so characters are never invisible
  // Safety fallback: start after 2.5s max even if fonts never load (e.g. no internet on Android)
  const safetyTimer = setTimeout(startTyping, 2500);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      clearTimeout(safetyTimer);
      startTyping();
    });
  }
}

/* ==========================================================================
   1. Per-Word Blur Reveal Animation Engine
   ========================================================================== */

function splitIntoWordSpans(element, startIndex) {
  let idx = startIndex;

  function walk(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.nodeValue;
      if (!text.trim()) return;

      const tokens = text.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      tokens.forEach(token => {
        if (!token.trim()) {
          frag.appendChild(document.createTextNode(token));
        } else {
          const sp = document.createElement('span');
          sp.className = 'word-reveal';
          sp.textContent = token;
          sp.style.transitionDelay = (idx * 0.06) + 's';
          frag.appendChild(sp);
          idx++;
        }
      });
      node.parentNode.replaceChild(frag, node);

    } else if (node.nodeType === Node.ELEMENT_NODE) {
      // Skip media/script nodes
      if (['SCRIPT','STYLE','VIDEO','SOURCE','IMG'].includes(node.tagName)) return;
      // Treat .inline-motion-selection as a single word-unit:
      // set its delay and increment the counter, but do NOT add word-reveal —
      // it animates via .reveal-words.active .inline-motion-selection in CSS,
      // keeping its own transform free from the word-reveal transform conflict.
      if (node.classList && node.classList.contains('inline-motion-selection')) {
        node.style.transitionDelay = (idx * 0.06) + 's';
        idx++;
        return;
      }
      // Walk child nodes (snapshot to avoid live mutation issues)
      Array.from(node.childNodes).forEach(walk);
    }
  }

  Array.from(element.childNodes).forEach(walk);
  return idx;
}

function initBlurRevealAnimations() {
  // Process word-reveal containers that are OUTSIDE the pin-wrap panels
  // (panels are handled separately by initPinnedPanels)
  const pinWrap = document.getElementById('pinWrap');
  const wordContainers = document.querySelectorAll('.reveal-words');
  wordContainers.forEach(el => {
    if (pinWrap && pinWrap.contains(el)) return; // skip panel elements
    splitIntoWordSpans(el, 0);
  });

  // Observe all reveal elements outside the pin-wrap panels
  const allReveal = Array.from(document.querySelectorAll('.reveal-blur, .reveal-words'))
    .filter(el => !(pinWrap && pinWrap.contains(el)));

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        obs.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    rootMargin: '0px',
    threshold: 0
  });

  // rAF ensures the browser has painted before we start observing,
  // so hero elements that are already in viewport fire immediately.
  requestAnimationFrame(() => {
    allReveal.forEach(el => observer.observe(el));
  });
}

/* ==========================================================================
   2. Glass Navbar Scroll Effect
   ========================================================================== */
function initNavbarScroll() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

/* ==========================================================================
   3. 3D Tilt Physics for Creative ID Card
   ========================================================================== */
function initCreativeIDTilt() {
  const cardWrapper = document.querySelector('.creative-id-wrapper');
  if (!cardWrapper) return;

  const container = document.querySelector('.hero-id-container');

  container.addEventListener('mousemove', (e) => {
    const rect = cardWrapper.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    const rotateX = (-y / (rect.height / 2)) * 12;
    const rotateY = (x / (rect.width / 2)) * 12;

    cardWrapper.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
  });

  container.addEventListener('mouseleave', () => {
    cardWrapper.style.transform = `rotate(5deg) scale(1)`;
  });
}

/* ==========================================================================
   4. Hero Video Controls & Autoplay Ensure
   ========================================================================== */
function initHeroVideoControls() {
  const heroVideo = document.getElementById('heroMotionVideo');
  if (!heroVideo) return;

  heroVideo.muted = true;
  heroVideo.playsInline = true;
  
  const playPromise = heroVideo.play();
  if (playPromise !== undefined) {
    playPromise.catch(error => {
      console.log('Autoplay prevented, retrying on user interaction:', error);
      document.body.addEventListener('click', () => heroVideo.play(), { once: true });
    });
  }

  // Click inline video to expand into lightbox
  const selectionBox = document.querySelector('.inline-motion-selection');
  if (selectionBox) {
    selectionBox.addEventListener('click', () => {
      openVideoModal(heroVideo.src, 'Making the Difference with Intentional Motion');
    });
  }
}

/* ==========================================================================
   5. Portfolio Filters (removed — section deleted)
   ========================================================================== */
function initPortfolioFilters() {
  // Portfolio section removed; filters no longer present.
}

/* ==========================================================================
   6. Video Lightbox Modal Player
   ========================================================================== */
function initVideoModal() {
  const modal = document.getElementById('videoModal');
  const closeBtn = document.getElementById('modalCloseBtn');
  const modalVideo = document.getElementById('modalVideoPlayer');

  if (!modal || !closeBtn || !modalVideo) return;

  closeBtn.addEventListener('click', closeVideoModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeVideoModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeVideoModal();
    }
  });

  // Attach triggers to work items
  const playTriggers = document.querySelectorAll('.play-trigger');
  playTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const src = trigger.getAttribute('data-video');
      const title = trigger.getAttribute('data-title');
      openVideoModal(src, title);
    });
  });
}

function openVideoModal(src, title) {
  const modal = document.getElementById('videoModal');
  const modalVideo = document.getElementById('modalVideoPlayer');
  
  if (!modal || !modalVideo) return;

  modalVideo.src = src;
  modal.classList.add('open');
  modalVideo.play();
}

function closeVideoModal() {
  const modal = document.getElementById('videoModal');
  const modalVideo = document.getElementById('modalVideoPlayer');
  
  if (!modal || !modalVideo) return;

  modal.classList.remove('open');
  modalVideo.pause();
  modalVideo.currentTime = 0;
  modalVideo.src = '';
}

/* ==========================================================================
   7. Interactive Contact Form Submission
   ========================================================================== */
function initContactForm() {
  // Direct Email action
}

/* ==========================================================================
   7b. FAQ Accordion Interactivity
   ========================================================================== */
function initFaqAccordion() {
  const faqBtns = document.querySelectorAll('.faq-question-btn');
  faqBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('is-open');

      // Close all other open items
      document.querySelectorAll('.faq-item.is-open').forEach(openItem => {
        if (openItem !== item) {
          openItem.classList.remove('is-open');
          openItem.querySelector('.faq-question-btn').setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle current item
      if (isOpen) {
        item.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ==========================================================================
   8. Live Time Clock Widget
   ========================================================================== */
function initLiveClock() {
  const clockEl = document.getElementById('liveClockWidget');
  if (!clockEl) return;

  function updateClock() {
    const now = new Date();
    const options = {
      timeZone: 'Asia/Dhaka',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    };
    clockEl.textContent = `${now.toLocaleTimeString('en-US', options)} (GMT+6)`;
  }

  updateClock();
  setInterval(updateClock, 1000);
}

/* ==========================================================================
   9. Multi-Layer 3D Parallax Scroll Engine
   ========================================================================== */
function initParallaxShapes() {
  const shapes = document.querySelectorAll('.fshape[data-depth]');
  if (!shapes.length) return;

  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY;
    shapes.forEach(shape => {
      const depth = parseFloat(shape.getAttribute('data-depth')) || 0.2;
      const depthX = parseFloat(shape.getAttribute('data-depth-x')) || 0;

      // Moving upwards (- translateY) as user scrolls down
      const moveUpAmount = scrollY * depth;
      shape.style.setProperty('--parallax-y', `-${moveUpAmount}px`);

      // Moving leftwards (- translateX) as user scrolls down
      if (depthX) {
        const moveLeftAmount = scrollY * depthX;
        shape.style.setProperty('--parallax-x', `-${moveLeftAmount}px`);
      }
    });
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });

  // Initial position calculation
  updateParallax();
}

/* ==========================================================================
   10. Pinned Scroll Panels — scrubbed cross-fade engine
   ========================================================================== */
function initPinnedPanels() {
  const wrap  = document.getElementById('pinWrap');
  const stage = document.getElementById('pinStage');
  if (!wrap || !stage) return;

  const panels = Array.from(document.querySelectorAll('.pin-panel'));
  const dots   = Array.from(document.querySelectorAll('.pin-dot'));
  const N = panels.length;
  if (!N) return;

  function smoothstep(edge0, edge1, x) {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function update() {
    const total = wrap.offsetHeight - stage.offsetHeight;
    const rawTop = -wrap.getBoundingClientRect().top;
    const raw = Math.min(Math.max(rawTop, 0), total);
    const progress = total > 0 ? raw / total : 0;
    const p = progress * (N - 1);

    panels.forEach((panel, i) => {
      const dist = Math.abs(p - i);
      const opacity = 1 - smoothstep(0, 0.65, dist);
      panel.style.opacity = opacity.toFixed(4);
      panel.style.zIndex = String(1 + Math.round(opacity * 10));
      panel.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none';
    });

    const activeIndex = Math.min(N - 1, Math.max(0, Math.round(p)));
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === activeIndex);
    });
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      const total = wrap.offsetHeight - stage.offsetHeight;
      const targetY = wrap.offsetTop + (total * (i / (N - 1)));
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });

  let ticking = false;
  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        update();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* ==========================================================================
   11. Explore My Work & Fast Thumbnail Loop Engine
   ========================================================================== */
const EXPLORE_VIDEOS = {
  saas: {
    title: 'Saas Explainers',
    items: [
      { id: 'xTcMSaz7F0o', type: 'landscape' },
      { id: 'kUcz7_eNpdQ', type: 'shorts' }
    ]
  },
  vsl: {
    title: 'VSL',
    items: [
      { id: 'BuaSvWCI7VQ', type: 'landscape' },
      { id: 'bxNloLl1nas', type: 'shorts' },
      { id: 'kgCWDKLHQeE', type: 'landscape' },
      { id: '_sLVw_HTiJ4', type: 'shorts' },
      { id: 'KE_YWit1U0w', type: 'shorts' },
      { id: 'tZgLOnsSB2o', type: 'shorts' },
      { id: 'a92lbcRhzdo', type: 'landscape' },
      { id: 'n9sP3W2NwMQ', type: 'shorts' }
    ]
  }
};

function initThumbnailLoops() {
  const loops = document.querySelectorAll('.card-thumb-loop');
  loops.forEach(loop => {
    const images = loop.querySelectorAll('.loop-img');
    if (images.length < 2) return;

    const speed = parseInt(loop.dataset.speed, 10) || 350;
    let currentIdx = 0;

    setInterval(() => {
      images[currentIdx].classList.remove('active');
      currentIdx = (currentIdx + 1) % images.length;
      images[currentIdx].classList.add('active');
    }, speed);
  });
}

function initExploreWork() {
  const modal = document.getElementById('exploreModal');
  const panel = document.getElementById('exploreModalPanel');
  const closeBtn = document.getElementById('exploreModalClose');
  const modalTitle = document.getElementById('exploreModalTitle');
  const playerWrap = document.getElementById('explorePlayerWrap');
  const iframe = document.getElementById('exploreIframe');
  const prevBtn = document.getElementById('exploreNavPrev');
  const nextBtn = document.getElementById('exploreNavNext');
  const counter = document.getElementById('exploreNavCounter');

  if (!modal || !iframe) return;

  let currentCategory = null;
  let currentVideoIdx = 0;
  let prevActiveElement = null;

  function loadVideo(index) {
    if (!currentCategory || !EXPLORE_VIDEOS[currentCategory]) return;
    const catData = EXPLORE_VIDEOS[currentCategory];
    const videos = catData.items;

    if (index < 0 || index >= videos.length) return;
    currentVideoIdx = index;

    const video = videos[index];
    modalTitle.textContent = catData.title;
    counter.textContent = `${index + 1} / ${videos.length}`;

    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === videos.length - 1;

    // Adjust container styling for Shorts vs Landscape
    if (video.type === 'shorts') {
      playerWrap.className = 'explore-player-wrap is-shorts';
    } else {
      playerWrap.className = 'explore-player-wrap is-landscape';
    }

    iframe.src = `https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`;
  }

  function openModal(category) {
    currentCategory = category;
    prevActiveElement = document.activeElement;

    loadVideo(0);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
      closeBtn.focus();
    }, 50);
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    iframe.src = '';

    if (prevActiveElement) {
      prevActiveElement.focus();
      prevActiveElement = null;
    }
  }

  // Card click / keyup listeners
  const cards = document.querySelectorAll('.explore-card');
  cards.forEach(card => {
    const category = card.dataset.category;
    card.addEventListener('click', () => openModal(category));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(category);
      }
    });
  });

  // Modal controls
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  prevBtn.addEventListener('click', () => {
    if (currentVideoIdx > 0) loadVideo(currentVideoIdx - 1);
  });

  nextBtn.addEventListener('click', () => {
    if (currentCategory && currentVideoIdx < EXPLORE_VIDEOS[currentCategory].items.length - 1) {
      loadVideo(currentVideoIdx + 1);
    }
  });

  // Keyboard navigation inside modal
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (currentVideoIdx > 0) loadVideo(currentVideoIdx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (currentCategory && currentVideoIdx < EXPLORE_VIDEOS[currentCategory].items.length - 1) {
        loadVideo(currentVideoIdx + 1);
      }
    }
  });
}

/* ==========================================================================
   Channel Growth & SMM Strategy Proof Tabs & Modal Lightbox
   ========================================================================== */
function initSmmSection() {
  const tabs = document.querySelectorAll('.smm-tab-btn');
  const panels = document.querySelectorAll('.smm-proof-panel');

  if (tabs.length && panels.length) {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetTab = tab.getAttribute('data-tab');

        tabs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });

        panels.forEach(p => {
          p.classList.remove('active');
        });

        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        const activePanel = document.getElementById(`tab-${targetTab}`);
        if (activePanel) {
          activePanel.classList.add('active');
        }
      });
    });
  }

  // Lightbox Modal for SMM Proof Images
  const smmModal = document.getElementById('smmModal');
  const smmModalImg = document.getElementById('smmModalImg');
  const smmModalClose = document.getElementById('smmModalClose');
  const smmModalTitle = document.getElementById('smmModalTitle');

  const proofImgWraps = document.querySelectorAll('.smm-proof-img-wrap');

  if (smmModal && smmModalImg && smmModalClose) {
    proofImgWraps.forEach(wrap => {
      wrap.addEventListener('click', () => {
        const img = wrap.querySelector('img');
        if (img) {
          smmModalImg.src = img.src;
          smmModalImg.alt = img.alt;
          if (smmModalTitle) {
            smmModalTitle.textContent = img.alt || 'Verified YouTube Studio Proof';
          }
          smmModal.classList.add('active');
          smmModal.setAttribute('aria-hidden', 'false');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    const closeSmmModal = () => {
      smmModal.classList.remove('active');
      smmModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    smmModalClose.addEventListener('click', closeSmmModal);
    smmModal.addEventListener('click', (e) => {
      if (e.target === smmModal) closeSmmModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && smmModal.classList.contains('active')) {
        closeSmmModal();
      }
    });
  }

  // CTA button smooth scroll
  const claimBtn = document.getElementById('claimSmmBtn');
  if (claimBtn) {
    claimBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
}

/* ==========================================================================
   14. Academic Studies Warning Popout Modal
   ========================================================================== */
function initAcademicNoticeModal() {
  const modal = document.getElementById('academicNoticeModal');
  const closeBtn = document.getElementById('academicNoticeClose');
  const ackBtn = document.getElementById('academicNoticeAcknowledge');

  if (!modal) return;

  let prevFocus = null;

  function openNotice() {
    prevFocus = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (ackBtn) {
      ackBtn.focus();
    }
  }

  function closeNotice() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (prevFocus && typeof prevFocus.focus === 'function') {
      prevFocus.focus();
    }
  }

  // Smooth popout shortly after visitor arrives
  setTimeout(openNotice, 400);

  if (closeBtn) closeBtn.addEventListener('click', closeNotice);
  if (ackBtn) ackBtn.addEventListener('click', closeNotice);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeNotice();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeNotice();
    }
  });
}

