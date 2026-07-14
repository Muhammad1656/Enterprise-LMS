'use strict';

/* =============================================
   EduVerse LMS — App Core
   app.js — Dark Mode, Mobile Menu, Sticky Header,
             Scroll Reveal, Lazy Load, Back to Top
   ============================================= */

/* ----------------------------------------
   Dark Mode Module
   ---------------------------------------- */
const DarkMode = (() => {
  let toggleBtn = null;

  const getPreference = () => {
    const stored = localStorage.getItem('eduverse-theme');
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  const setTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('eduverse-theme', theme);
    updateIcon(theme);
  };

  const updateIcon = (theme) => {
    if (!toggleBtn) return;
    const icon = toggleBtn.querySelector('i');
    if (!icon) return;
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  };

  const toggle = () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    setTheme(next);
  };

  const init = () => {
    toggleBtn = document.getElementById('themeToggle');
    const preference = getPreference();
    setTheme(preference);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', toggle);
    }

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem('eduverse-theme')) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    });
  };

  return { init };
})();

/* ----------------------------------------
   Mobile Menu Module
   ---------------------------------------- */
const MobileMenu = (() => {
  let navToggle = null;
  let navMenu = null;
  let navLinks = [];

  const open = () => {
    navMenu.classList.add('navbar__menu--open');
    navToggle.classList.add('active');
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
  };

  const close = () => {
    navMenu.classList.remove('navbar__menu--open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  };

  const toggle = () => {
    const isOpen = navMenu.classList.contains('navbar__menu--open');
    isOpen ? close() : open();
  };

  const init = () => {
    navToggle = document.getElementById('navToggle');
    navMenu = document.getElementById('navMenu');

    if (!navToggle || !navMenu) return;

    navLinks = navMenu.querySelectorAll('.navbar__link');

    navToggle.addEventListener('click', toggle);

    navLinks.forEach(link => {
      link.addEventListener('click', close);
    });

    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
        close();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  };

  return { init };
})();

/* ----------------------------------------
   Sticky Header Module
   ---------------------------------------- */
const StickyHeader = (() => {
  let navbar = null;
  let ticking = false;

  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        if (window.scrollY > 50) {
          navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  };

  const init = () => {
    navbar = document.getElementById('navbar');
    if (!navbar) return;

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  };

  return { init };
})();

/* ----------------------------------------
   Active Nav Link Module
   ---------------------------------------- */
const ActiveNavLink = (() => {
  const init = () => {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.navbar__link');

    navLinks.forEach(link => {
      link.classList.remove('navbar__link--active');
      const href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('navbar__link--active');
      }
    });
  };

  return { init };
})();

/* ----------------------------------------
   Scroll Reveal Module (IntersectionObserver)
   ---------------------------------------- */
const ScrollReveal = (() => {
  const init = () => {
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      reveals.forEach(el => el.classList.add('reveal--visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    });

    reveals.forEach(el => observer.observe(el));
  };

  return { init };
})();

/* ----------------------------------------
   Lazy Load Module (IntersectionObserver)
   ---------------------------------------- */
const LazyLoad = (() => {
  const init = () => {
    const images = document.querySelectorAll('img[data-src]');
    if (images.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      images.forEach(img => {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          img.addEventListener('load', () => {
            img.classList.add('loaded');
          });
          observer.unobserve(img);
        }
      });
    }, {
      rootMargin: '100px'
    });

    images.forEach(img => observer.observe(img));
  };

  return { init };
})();

/* ----------------------------------------
   Back to Top Module
   ---------------------------------------- */
const BackToTop = (() => {
  let btn = null;

  const createButton = () => {
    btn = document.createElement('button');
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<i class="fas fa-chevron-up"></i>';
    document.body.appendChild(btn);

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const onScroll = () => {
    if (!btn) return;
    if (window.scrollY > 300) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  };

  const init = () => {
    createButton();
    window.addEventListener('scroll', onScroll, { passive: true });
  };

  return { init };
})();

/* ----------------------------------------
   Newsletter Form
   ---------------------------------------- */
const NewsletterForm = (() => {
  const showToast = (message, type = 'success') => {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
      <i class="toast__icon fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
      <span class="toast__message">${message}</span>
      <button class="toast__close" aria-label="Close"><i class="fas fa-times"></i></button>
    `;

    document.body.appendChild(toast);

    toast.querySelector('.toast__close').addEventListener('click', () => toast.remove());

    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 5000);
  };

  const init = () => {
    const forms = document.querySelectorAll('.newsletter__form');

    forms.forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('.newsletter__input');
        const email = input.value.trim();
        const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

        if (!email) {
          showToast('Please enter your email address.', 'error');
          return;
        }

        if (!emailRegex.test(email)) {
          showToast('Please enter a valid email address.', 'error');
          return;
        }

        showToast('Thank you for subscribing! 🎉', 'success');
        input.value = '';
      });
    });
  };

  return { init };
})();

/* ----------------------------------------
   Smooth Scroll for Anchor Links
   ---------------------------------------- */
const SmoothScroll = (() => {
  const init = () => {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const targetId = link.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navbarH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navbar-h')) || 70;
        const top = target.getBoundingClientRect().top + window.scrollY - navbarH;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  };

  return { init };
})();

/* ----------------------------------------
   Initialize All Modules
   ---------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  DarkMode.init();
  MobileMenu.init();
  StickyHeader.init();
  ActiveNavLink.init();
  ScrollReveal.init();
  LazyLoad.init();
  BackToTop.init();
  NewsletterForm.init();
  SmoothScroll.init();
});
