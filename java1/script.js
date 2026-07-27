/* ==========================================================================
   GOURMET TSINGTAO (青方澤) - INTERACTIVE ENGINE & MOTION COMPONENTS
   Yin-Yang ViewTransition Theme Toggle, Bilingual Switcher, Review Carousel
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. STATE MANAGEMENT
  let currentLang = localStorage.getItem('gt_lang') || 'FR';
  let currentTheme = localStorage.getItem('gt_theme') || 'dark';

  // 2. CUSTOM INVERTING CURSOR PROTOCOL
  const cursor = document.querySelector('.custom-cursor');
  
  if (cursor && window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('mousemove', (e) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
    });

    const hoverableSelectors = 'a, button, .menu-tab-btn, .review-card, .feature-card, .icon-btn, .lang-btn, .info-card, .theme-toggle-yin-yang';
    
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverableSelectors)) {
        cursor.classList.add('hovered');
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverableSelectors)) {
        cursor.classList.remove('hovered');
      }
    });
  }

  // 3. SKIPER26 YIN-YANG THEME TOGGLE (VIEW TRANSITION: TOP-TO-BOTTOM)
  const themeToggleBtn = document.getElementById('theme-toggle');

  function applyTheme(theme, animateTransition = false) {
    const switchThemeState = () => {
      if (theme === 'light') {
        document.body.classList.add('light-theme');
      } else {
        document.body.classList.remove('light-theme');
      }
      localStorage.setItem('gt_theme', theme);
      currentTheme = theme;
    };

    if (animateTransition && document.startViewTransition) {
      document.startViewTransition(switchThemeState);
    } else {
      switchThemeState();
    }
  }

  // Initialize theme from storage
  applyTheme(currentTheme, false);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, true);
    });
  }


  const langToggleBtn = document.getElementById('lang-toggle');

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('gt_lang', lang);

    if (langToggleBtn) {
      langToggleBtn.textContent = lang === 'FR' ? 'EN' : 'FR';
    }

    const translatableElements = document.querySelectorAll('[data-fr][data-en]');
    translatableElements.forEach(el => {
      // Skip elements whose CHILDREN also carry translation attrs —
      // they will update themselves and we must not wipe their structure.
      if (el.querySelector('[data-fr],[data-en]')) return;

      const text = lang === 'FR' ? el.getAttribute('data-fr') : el.getAttribute('data-en');
      if (!text) return;

      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        // Form controls use placeholder, not innerHTML
        el.placeholder = text;
      } else {
        // Use innerHTML: data attributes for menu names/hours intentionally
        // contain safe markup like <span class="menu-item-cn"> or <strong> / <br>.
        // All values come from our own static HTML attributes — not user input.
        el.innerHTML = text;
      }
    });
  }

  // Initialize language from storage
  applyLanguage(currentLang);

  if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
      const nextLang = currentLang === 'FR' ? 'EN' : 'FR';
      applyLanguage(nextLang);
    });
  }

  // 6. MOBILE MENU TOGGLE
  const mobileToggleBtn = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (mobileToggleBtn && navMenu) {
    mobileToggleBtn.addEventListener('click', () => {
      navMenu.classList.toggle('mobile-open');
      const isOpen = navMenu.classList.contains('mobile-open');
      mobileToggleBtn.innerHTML = isOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });

    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('mobile-open');
        mobileToggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
      });
    });
  }

  // 8. INTERACTIVE REVIEW CAROUSEL
  const track = document.getElementById('reviews-track');
  const dotsContainer = document.getElementById('carousel-dots');
  
  if (track) {
    const cards = track.querySelectorAll('.review-card');
    let currentIndex = 0;
    let cardWidth = cards[0].offsetWidth + 24;
    let autoSlideTimer = null;
    let isDragging = false;
    let startPos = 0;

    dotsContainer.innerHTML = '';
    cards.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = `carousel-dot ${idx === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Go to review ${idx + 1}`);
      dot.addEventListener('click', () => goToSlide(idx));
      dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.carousel-dot');

    function updateCarousel() {
      cardWidth = cards[0].offsetWidth + 24;
      track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentIndex);
      });
    }

    function goToSlide(index) {
      currentIndex = index;
      updateCarousel();
    }

    function nextSlide() {
      currentIndex = (currentIndex + 1) % cards.length;
      updateCarousel();
    }

    function startAutoSlide() {
      stopAutoSlide();
      autoSlideTimer = setInterval(nextSlide, 4500);
    }

    function stopAutoSlide() {
      if (autoSlideTimer) clearInterval(autoSlideTimer);
    }

    track.addEventListener('mouseenter', stopAutoSlide);
    track.addEventListener('mouseleave', startAutoSlide);

    track.addEventListener('touchstart', touchStart);
    track.addEventListener('touchend', touchEnd);
    track.addEventListener('touchmove', touchMove);

    track.addEventListener('mousedown', touchStart);
    track.addEventListener('mouseup', touchEnd);
    track.addEventListener('mouseleave', touchEnd);
    track.addEventListener('mousemove', touchMove);

    function touchStart(event) {
      isDragging = true;
      startPos = getPositionX(event);
      stopAutoSlide();
    }

    function touchMove(event) {
      if (!isDragging) return;
      const currentPosition = getPositionX(event);
      const diff = currentPosition - startPos;
      if (Math.abs(diff) > 50) {
        if (diff < 0 && currentIndex < cards.length - 1) {
          currentIndex++;
        } else if (diff > 0 && currentIndex > 0) {
          currentIndex--;
        }
        updateCarousel();
        isDragging = false;
      }
    }

    function touchEnd() {
      isDragging = false;
      startAutoSlide();
    }

    function getPositionX(event) {
      return event.type.includes('mouse') ? event.clientX : event.touches[0].clientX;
    }

    window.addEventListener('resize', updateCarousel);
    startAutoSlide();
  }

  // 9. MENU TAB CATEGORY FILTERING
  const tabBtns = document.querySelectorAll('.menu-tab-btn');
  const menuCards = document.querySelectorAll('.menu-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-category');

      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      menuCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (category === 'all' || cardCategory === category) {
          card.style.display = 'flex';
          card.style.opacity = '1';
          card.style.transform = 'scale(1)';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 10. SCROLL REVEAL (GASP ENGINE)
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));
});
