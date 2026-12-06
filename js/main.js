/* ============================================================
   个人介绍网站 · 交互脚本（原生 JavaScript，无依赖）
   功能：移动端菜单 / 导航高亮 / 滚动动画 / 数字计数 / 回到顶部
   ============================================================ */

(function () {
  'use strict';

  /* ---------- 1. 移动端菜单 ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  function closeMenu() {
    navMenu.classList.remove('open');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', function () {
      const isOpen = navMenu.classList.toggle('open');
      menuToggle.classList.toggle('active', isOpen);
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // 点击菜单项后自动收起
    navLinks.forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // 点击空白区域收起菜单
    document.addEventListener('click', function (e) {
      if (!navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
        closeMenu();
      }
    });

    // 窗口变大时收起菜单
    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) closeMenu();
    });
  }

  /* ---------- 2. 导航栏滚动状态 ---------- */
  const header = document.getElementById('header');
  const backToTop = document.getElementById('backToTop');

  function handleScroll() {
    const scrollY = window.scrollY;
    if (header) header.classList.toggle('scrolled', scrollY > 20);
    if (backToTop) backToTop.classList.toggle('visible', scrollY > 500);
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ---------- 3. 回到顶部 ---------- */
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 4. 滚动进入动画 ---------- */
  const revealElements = document.querySelectorAll('.section-heading, .about-text, .stats-grid, .timeline-item, .skill-card, .project-card, .course-group, .cert-card, .experience-card, .award-card, .contact-box');

  if ('IntersectionObserver' in window) {
    revealElements.forEach(function (el) { el.classList.add('reveal'); });

    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- 5. 技能进度条动画 ---------- */
  const skillCards = document.querySelectorAll('.skill-card');

  if ('IntersectionObserver' in window) {
    const skillObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          skillObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    skillCards.forEach(function (card) { skillObserver.observe(card); });
  } else {
    skillCards.forEach(function (card) { card.classList.add('in-view'); });
  }

  /* ---------- 6. 数字计数动画 ---------- */
  const counters = document.querySelectorAll('.stat-number');
  let countersAnimated = false;

  function animateCounters() {
    if (countersAnimated) return;
    countersAnimated = true;
    counters.forEach(function (counter) {
      const target = parseInt(counter.getAttribute('data-count'), 10);
      const duration = 1200;
      const startTime = performance.now();

      function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // easeOutQuart 缓动，让数字先快后慢
        const eased = 1 - Math.pow(1 - progress, 4);
        counter.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(update);
        else counter.textContent = target;
      }
      requestAnimationFrame(update);
    });
  }

  if (counters.length) {
    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounters();
            counterObserver.disconnect();
          }
        });
      }, { threshold: 0.4 });
      counterObserver.observe(counters[0].closest('.stats-grid'));
    } else {
      animateCounters();
    }
  }

  /* ---------- 7. 导航高亮当前板块 ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinkMap = {};
  navLinks.forEach(function (link) {
    const id = link.getAttribute('href').replace('#', '');
    navLinkMap[id] = link;
  });

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(function (link) { link.classList.remove('active'); });
          if (navLinkMap[id]) navLinkMap[id].classList.add('active');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });

    sections.forEach(function (section) { navObserver.observe(section); });
  }
})();
