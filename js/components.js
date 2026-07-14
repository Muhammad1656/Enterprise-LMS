'use strict';

/* =============================================
   EduVerse LMS — Interactive Components
   components.js — Carousel, Accordion, Counters,
                    Filter, Pagination, Tabs
   ============================================= */

/* ----------------------------------------
   Testimonial Slider
   ---------------------------------------- */
const TestimonialSlider = (() => {
  const sliders = [];

  class Slider {
    constructor(el) {
      this.container = el;
      this.track = el.querySelector('.testimonial-slider__track');
      this.slides = Array.from(el.querySelectorAll('.testimonial-slider__slide'));
      this.prevBtn = el.querySelector('.testimonial-slider__btn--prev');
      this.nextBtn = el.querySelector('.testimonial-slider__btn--next');
      this.dotsContainer = el.querySelector('.testimonial-slider__dots');
      this.currentIndex = 0;
      this.slidesPerView = 1;
      this.autoPlayInterval = null;
      this.touchStartX = 0;
      this.touchEndX = 0;
      this.isDragging = false;

      if (this.slides.length === 0) return;

      this.calculateSlidesPerView();
      this.createDots();
      this.bindEvents();
      this.goTo(0);
      this.startAutoPlay();
    }

    calculateSlidesPerView() {
      const width = window.innerWidth;
      if (width >= 1024) {
        this.slidesPerView = 3;
      } else if (width >= 768) {
        this.slidesPerView = 2;
      } else {
        this.slidesPerView = 1;
      }
    }

    get maxIndex() {
      return Math.max(0, this.slides.length - this.slidesPerView);
    }

    createDots() {
      if (!this.dotsContainer) return;
      this.dotsContainer.innerHTML = '';

      const dotCount = this.maxIndex + 1;
      for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement('button');
        dot.className = 'testimonial-slider__dot';
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        if (i === 0) dot.classList.add('testimonial-slider__dot--active');
        dot.addEventListener('click', () => this.goTo(i));
        this.dotsContainer.appendChild(dot);
      }
    }

    updateDots() {
      if (!this.dotsContainer) return;
      const dots = this.dotsContainer.querySelectorAll('.testimonial-slider__dot');
      dots.forEach((dot, i) => {
        dot.classList.toggle('testimonial-slider__dot--active', i === this.currentIndex);
      });
    }

    goTo(index) {
      this.currentIndex = Math.max(0, Math.min(index, this.maxIndex));
      const slideWidth = 100 / this.slidesPerView;
      const offset = -(this.currentIndex * slideWidth);
      this.track.style.transform = `translateX(${offset}%)`;
      this.updateDots();
    }

    prev() {
      this.goTo(this.currentIndex <= 0 ? this.maxIndex : this.currentIndex - 1);
    }

    next() {
      this.goTo(this.currentIndex >= this.maxIndex ? 0 : this.currentIndex + 1);
    }

    startAutoPlay() {
      this.stopAutoPlay();
      this.autoPlayInterval = setInterval(() => this.next(), 5000);
    }

    stopAutoPlay() {
      if (this.autoPlayInterval) {
        clearInterval(this.autoPlayInterval);
        this.autoPlayInterval = null;
      }
    }

    bindEvents() {
      if (this.prevBtn) {
        this.prevBtn.addEventListener('click', () => {
          this.prev();
          this.startAutoPlay();
        });
      }

      if (this.nextBtn) {
        this.nextBtn.addEventListener('click', () => {
          this.next();
          this.startAutoPlay();
        });
      }

      this.container.addEventListener('mouseenter', () => this.stopAutoPlay());
      this.container.addEventListener('mouseleave', () => this.startAutoPlay());

      this.track.addEventListener('touchstart', (e) => {
        this.touchStartX = e.changedTouches[0].screenX;
        this.isDragging = true;
        this.stopAutoPlay();
      }, { passive: true });

      this.track.addEventListener('touchmove', (e) => {
        if (!this.isDragging) return;
        this.touchEndX = e.changedTouches[0].screenX;
      }, { passive: true });

      this.track.addEventListener('touchend', () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        const diff = this.touchStartX - this.touchEndX;
        const threshold = 50;

        if (Math.abs(diff) > threshold) {
          if (diff > 0) {
            this.next();
          } else {
            this.prev();
          }
        }
        this.startAutoPlay();
      });

      let resizeTimeout;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          this.calculateSlidesPerView();
          this.createDots();
          this.goTo(Math.min(this.currentIndex, this.maxIndex));
        }, 250);
      });
    }
  }

  const init = () => {
    document.querySelectorAll('.testimonial-slider').forEach(el => {
      sliders.push(new Slider(el));
    });
  };

  return { init };
})();

/* ----------------------------------------
   Accordion Component
   ---------------------------------------- */
const Accordion = (() => {
  const init = () => {
    document.addEventListener('click', (e) => {
      const header = e.target.closest('.accordion__header');
      if (!header) return;

      const item = header.closest('.accordion__item');
      const accordion = header.closest('.accordion');
      const body = item.querySelector('.accordion__body');

      if (!item || !body) return;

      const isActive = item.classList.contains('accordion__item--active');

      const singleOpen = accordion && accordion.dataset.singleOpen !== 'false';
      if (singleOpen) {
        const siblings = accordion.querySelectorAll('.accordion__item--active');
        siblings.forEach(sibling => {
          if (sibling !== item) {
            sibling.classList.remove('accordion__item--active');
            const sibBody = sibling.querySelector('.accordion__body');
            if (sibBody) sibBody.style.maxHeight = '0px';
            const sibHeader = sibling.querySelector('.accordion__header');
            if (sibHeader) sibHeader.setAttribute('aria-expanded', 'false');
          }
        });
      }

      if (isActive) {
        item.classList.remove('accordion__item--active');
        body.style.maxHeight = '0px';
        header.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('accordion__item--active');
        body.style.maxHeight = body.scrollHeight + 'px';
        header.setAttribute('aria-expanded', 'true');
      }
    });
  };

  return { init };
})();

/* ----------------------------------------
   Animated Counter
   ---------------------------------------- */
const AnimatedCounter = (() => {
  const formatNumber = (num) => {
    return num.toLocaleString('en-US');
  };

  const animateValue = (el, start, end, duration) => {
    const startTime = performance.now();
    const suffix = el.dataset.suffix || '';

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.floor(start + (end - start) * easeOut);

      el.textContent = formatNumber(currentVal) + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  const init = () => {
    const counters = document.querySelectorAll('[data-count]');
    if (counters.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      counters.forEach(el => {
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        el.textContent = formatNumber(target) + suffix;
      });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          animateValue(el, 0, target, 2000);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => {
      el.textContent = '0';
      observer.observe(el);
    });
  };

  return { init };
})();

/* ----------------------------------------
   Course Filter & Search
   ---------------------------------------- */
const CourseFilter = (() => {
  let allCards = [];
  let filteredCards = [];
  let searchInput = null;
  let sortSelect = null;
  let countDisplay = null;

  const getActiveFilters = () => {
    const filters = {};
    const checkboxes = document.querySelectorAll('.filter-sidebar__checkbox:checked');

    checkboxes.forEach(cb => {
      const group = cb.dataset.filterGroup;
      const value = cb.dataset.filterValue;

      if (!filters[group]) filters[group] = [];
      filters[group].push(value.toLowerCase());
    });

    return filters;
  };

  const matchesFilters = (card, filters) => {
    for (const [group, values] of Object.entries(filters)) {
      const cardValue = (card.dataset[group] || '').toLowerCase();
      if (!values.includes(cardValue)) return false;
    }
    return true;
  };

  const matchesSearch = (card, query) => {
    if (!query) return true;
    const title = (card.querySelector('.course-card__title')?.textContent || '').toLowerCase();
    const category = (card.querySelector('.course-card__category')?.textContent || '').toLowerCase();
    const instructor = (card.querySelector('.course-card__instructor-name')?.textContent || '').toLowerCase();
    return title.includes(query) || category.includes(query) || instructor.includes(query);
  };

  const sortCards = (cards, sortBy) => {
    const sorted = [...cards];

    switch (sortBy) {
      case 'price-low':
        sorted.sort((a, b) => {
          const priceA = parseFloat(a.dataset.price) || 0;
          const priceB = parseFloat(b.dataset.price) || 0;
          return priceA - priceB;
        });
        break;
      case 'price-high':
        sorted.sort((a, b) => {
          const priceA = parseFloat(a.dataset.price) || 0;
          const priceB = parseFloat(b.dataset.price) || 0;
          return priceB - priceA;
        });
        break;
      case 'rating':
        sorted.sort((a, b) => {
          const ratingA = parseFloat(a.dataset.rating) || 0;
          const ratingB = parseFloat(b.dataset.rating) || 0;
          return ratingB - ratingA;
        });
        break;
      case 'popular':
        sorted.sort((a, b) => {
          const studentsA = parseInt(a.dataset.students) || 0;
          const studentsB = parseInt(b.dataset.students) || 0;
          return studentsB - studentsA;
        });
        break;
      default:
        break;
    }

    return sorted;
  };

  const applyFilters = () => {
    const filters = getActiveFilters();
    const searchQuery = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const sortBy = sortSelect ? sortSelect.value : 'default';

    filteredCards = allCards.filter(card => {
      return matchesFilters(card, filters) && matchesSearch(card, searchQuery);
    });

    filteredCards = sortCards(filteredCards, sortBy);

    allCards.forEach(card => {
      card.style.display = 'none';
      card.style.opacity = '0';
    });

    filteredCards.forEach((card, index) => {
      card.style.display = '';
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, index * 50);
    });

    if (countDisplay) {
      countDisplay.textContent = `Showing ${filteredCards.length} of ${allCards.length} courses`;
    }

    if (typeof Pagination !== 'undefined' && Pagination.update) {
      Pagination.update(filteredCards);
    }
  };

  const init = () => {
    const container = document.querySelector('.courses-layout');
    if (!container) return;

    allCards = Array.from(document.querySelectorAll('.course-card'));
    filteredCards = [...allCards];
    searchInput = document.querySelector('.filter-sidebar__search-input');
    sortSelect = document.querySelector('.courses-layout__sort-select');
    countDisplay = document.querySelector('.courses-layout__count');

    document.querySelectorAll('.filter-sidebar__checkbox').forEach(cb => {
      cb.addEventListener('change', applyFilters);
    });

    if (searchInput) {
      let debounce;
      searchInput.addEventListener('input', () => {
        clearTimeout(debounce);
        debounce = setTimeout(applyFilters, 300);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', applyFilters);
    }

    const clearBtn = document.querySelector('.filter-sidebar__clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.filter-sidebar__checkbox').forEach(cb => {
          cb.checked = false;
        });
        if (searchInput) searchInput.value = '';
        if (sortSelect) sortSelect.value = 'default';
        applyFilters();
      });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('q');
    if (searchQuery && searchInput) {
      searchInput.value = searchQuery;
      applyFilters();
    }
  };

  return { init, getFilteredCards: () => filteredCards };
})();

/* ----------------------------------------
   Pagination
   ---------------------------------------- */
const Pagination = (() => {
  let currentPage = 1;
  const itemsPerPage = 6;
  let cards = [];
  let paginationContainer = null;

  const getTotalPages = () => Math.ceil(cards.length / itemsPerPage);

  const showPage = (page) => {
    currentPage = page;
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;

    cards.forEach((card, index) => {
      if (index >= start && index < end) {
        card.style.display = '';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      } else {
        card.style.display = 'none';
      }
    });

    renderPagination();

    window.scrollTo({
      top: (document.querySelector('.courses-layout__main') || document.body).offsetTop - 100,
      behavior: 'smooth'
    });
  };

  const renderPagination = () => {
    if (!paginationContainer) return;

    const totalPages = getTotalPages();
    if (totalPages <= 1) {
      paginationContainer.innerHTML = '';
      return;
    }

    let html = '<ul class="pagination__list">';

    html += `<li><a href="#" class="pagination__link ${currentPage === 1 ? 'pagination__link--disabled' : ''}" data-page="prev" aria-label="Previous page"><i class="fas fa-chevron-left"></i></a></li>`;

    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
      html += `<li><a href="#" class="pagination__link" data-page="1">1</a></li>`;
      if (startPage > 2) {
        html += `<li><span class="pagination__link pagination__link--disabled">...</span></li>`;
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      html += `<li><a href="#" class="pagination__link ${i === currentPage ? 'pagination__link--active' : ''}" data-page="${i}">${i}</a></li>`;
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        html += `<li><span class="pagination__link pagination__link--disabled">...</span></li>`;
      }
      html += `<li><a href="#" class="pagination__link" data-page="${totalPages}">${totalPages}</a></li>`;
    }

    html += `<li><a href="#" class="pagination__link ${currentPage === totalPages ? 'pagination__link--disabled' : ''}" data-page="next" aria-label="Next page"><i class="fas fa-chevron-right"></i></a></li>`;

    html += '</ul>';
    paginationContainer.innerHTML = html;
  };

  const update = (newCards) => {
    cards = newCards;
    currentPage = 1;
    showPage(1);
  };

  const init = () => {
    paginationContainer = document.querySelector('.pagination');
    if (!paginationContainer) return;

    cards = Array.from(document.querySelectorAll('.course-card')).filter(
      card => card.style.display !== 'none'
    );

    if (cards.length === 0) return;

    paginationContainer.addEventListener('click', (e) => {
      e.preventDefault();
      const link = e.target.closest('.pagination__link');
      if (!link || link.classList.contains('pagination__link--disabled') || link.classList.contains('pagination__link--active')) return;

      const page = link.dataset.page;

      if (page === 'prev') {
        showPage(currentPage - 1);
      } else if (page === 'next') {
        showPage(currentPage + 1);
      } else {
        showPage(parseInt(page, 10));
      }
    });

    showPage(1);
  };

  return { init, update };
})();

/* ----------------------------------------
   Tabs Component
   ---------------------------------------- */
const Tabs = (() => {
  const init = () => {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.tabs__btn');
      if (!btn) return;

      const tabsContainer = btn.closest('.tabs');
      if (!tabsContainer) return;

      const targetId = btn.dataset.tab;
      const allBtns = tabsContainer.querySelectorAll('.tabs__btn');
      const allPanels = tabsContainer.querySelectorAll('.tabs__panel');

      allBtns.forEach(b => {
        b.classList.remove('tabs__btn--active');
        b.setAttribute('aria-selected', 'false');
      });
      allPanels.forEach(p => p.classList.remove('tabs__panel--active'));

      btn.classList.add('tabs__btn--active');
      btn.setAttribute('aria-selected', 'true');

      const targetPanel = tabsContainer.querySelector(`#${targetId}`);
      if (targetPanel) {
        targetPanel.classList.add('tabs__panel--active');
      }
    });

    document.addEventListener('keydown', (e) => {
      const btn = e.target.closest('.tabs__btn');
      if (!btn) return;

      const tabsNav = btn.closest('.tabs__nav');
      if (!tabsNav) return;

      const allBtns = Array.from(tabsNav.querySelectorAll('.tabs__btn'));
      const currentIndex = allBtns.indexOf(btn);
      let newIndex;

      if (e.key === 'ArrowRight') {
        newIndex = (currentIndex + 1) % allBtns.length;
      } else if (e.key === 'ArrowLeft') {
        newIndex = (currentIndex - 1 + allBtns.length) % allBtns.length;
      } else {
        return;
      }

      e.preventDefault();
      allBtns[newIndex].focus();
      allBtns[newIndex].click();
    });
  };

  return { init };
})();

/* ----------------------------------------
   Course Search (Hero)
   ---------------------------------------- */
const CourseSearch = (() => {
  const init = () => {
    const heroSearchForm = document.querySelector('.hero__search');
    if (!heroSearchForm) return;

    heroSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
    });

    const searchBtn = heroSearchForm.querySelector('.hero__search-btn');
    const searchInput = heroSearchForm.querySelector('.hero__search-input');

    if (searchBtn && searchInput) {
      searchBtn.addEventListener('click', () => {
        const query = searchInput.value.trim();
        if (query) {
          window.location.href = `courses.html?q=${encodeURIComponent(query)}`;
        }
      });

      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const query = searchInput.value.trim();
          if (query) {
            window.location.href = `courses.html?q=${encodeURIComponent(query)}`;
          }
        }
      });
    }
  };

  return { init };
})();

/* ----------------------------------------
   Initialize All Components
   ---------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  TestimonialSlider.init();
  Accordion.init();
  AnimatedCounter.init();
  CourseFilter.init();
  Pagination.init();
  Tabs.init();
  CourseSearch.init();
});
