const CONFIG = {
  stickyHeaderTrigger: 300,
  carouselAutoplay: false,
  autoplayInterval: 5000,
};

const stickyHeader = document.getElementById ('stickyHeader');
const mobileMenuBtn = document.getElementById ('mobileMenuBtn');
const navMenu = document.getElementById ('navMenu');
const carouselTrack = document.getElementById ('carouselTrack');
const prevBtn = document.getElementById ('prevBtn');
const nextBtn = document.getElementById ('nextBtn');
const indicatorsContainer = document.getElementById ('indicators');
const contactForm = document.getElementById ('contactForm');

let currentSlide = 0;
let carouselItems = [];
let autoplayTimer = null;

document.addEventListener ('DOMContentLoaded', () => {
  initCarousel ();
  setupEventListeners ();
  setupScrollListeners ();
  setupMobileMenu ();
});

function initCarousel () {
  carouselItems = document.querySelectorAll ('.carousel-item');

  carouselItems.forEach ((_, index) => {
    const indicator = document.createElement ('button');
    indicator.classList.add ('indicator');
    if (index === 0) indicator.classList.add ('active');
    indicator.setAttribute ('aria-label', `Go to slide ${index + 1}`);

    indicator.addEventListener ('click', () => {
      goToSlide (index);
    });

    indicatorsContainer.appendChild (indicator);
  });

  if (CONFIG.carouselAutoplay) {
    startAutoplay ();
  }
}

function updateCarousel () {
  const offset = -currentSlide * 100;
  carouselTrack.style.transform = `translateX(${offset}%)`;

  document.querySelectorAll ('.indicator').forEach ((indicator, index) => {
    indicator.classList.toggle ('active', index === currentSlide);
  });
}

function goToSlide (slideIndex) {
  currentSlide = slideIndex;
  updateCarousel ();

  if (CONFIG.carouselAutoplay) {
    clearTimeout (autoplayTimer);
    startAutoplay ();
  }
}

function nextSlide () {
  currentSlide = (currentSlide + 1) % carouselItems.length;
  updateCarousel ();

  if (CONFIG.carouselAutoplay) {
    clearTimeout (autoplayTimer);
    startAutoplay ();
  }
}

function prevSlide () {
  currentSlide =
    (currentSlide - 1 + carouselItems.length) % carouselItems.length;
  updateCarousel ();

  if (CONFIG.carouselAutoplay) {
    clearTimeout (autoplayTimer);
    startAutoplay ();
  }
}

function startAutoplay () {
  autoplayTimer = setTimeout (() => {
    nextSlide ();
    startAutoplay ();
  }, CONFIG.autoplayInterval);
}

function stopAutoplay () {
  clearTimeout (autoplayTimer);
}

function handleScroll () {
  const scrollPosition = window.scrollY;

  if (scrollPosition > CONFIG.stickyHeaderTrigger) {
    stickyHeader.classList.add ('visible');
  } else {
    stickyHeader.classList.remove ('visible');
  }
}

function setupMobileMenu () {
  mobileMenuBtn.addEventListener ('click', () => {
    mobileMenuBtn.classList.toggle ('active');
    navMenu.classList.toggle ('active');
  });

  navMenu.querySelectorAll ('a').forEach (link => {
    link.addEventListener ('click', () => {
      mobileMenuBtn.classList.remove ('active');
      navMenu.classList.remove ('active');
    });
  });

  document.addEventListener ('click', e => {
    if (!mobileMenuBtn.contains (e.target) && !navMenu.contains (e.target)) {
      mobileMenuBtn.classList.remove ('active');
      navMenu.classList.remove ('active');
    }
  });
}

function handleFormSubmit (e) {
  e.preventDefault ();

  const formData = new FormData (contactForm);

  const name =
    formData.get ('name') ||
    contactForm.querySelector ('input[type="text"]').value;
  const email =
    formData.get ('email') ||
    contactForm.querySelector ('input[type="email"]').value;
  const message =
    formData.get ('message') || contactForm.querySelector ('textarea').value;

  if (!name.trim () || !email.trim () || !message.trim ()) {
    alert ('Please fill in all fields');
    return;
  }

  if (!isValidEmail (email)) {
    alert ('Please enter a valid email address');
    return;
  }

  alert (
    'Thank you! Your message has been received. We will get back to you soon.'
  );

  contactForm.reset ();
}

function isValidEmail (email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test (email);
}

function setupEventListeners () {
  prevBtn.addEventListener ('click', prevSlide);
  nextBtn.addEventListener ('click', nextSlide);

  if (contactForm) {
    contactForm.addEventListener ('submit', handleFormSubmit);
  }

  carouselTrack.addEventListener ('mouseenter', () => {
    if (CONFIG.carouselAutoplay) {
      stopAutoplay ();
    }
  });

  carouselTrack.addEventListener ('mouseleave', () => {
    if (CONFIG.carouselAutoplay) {
      startAutoplay ();
    }
  });

  const ctaButtons = document.querySelectorAll ('.cta-button');
  ctaButtons.forEach (button => {
    button.addEventListener ('click', function (e) {
      const ripple = document.createElement ('span');
      const rect = this.getBoundingClientRect ();
      const size = Math.max (rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
    });
  });
}

function setupScrollListeners () {
  // Throttle scroll event for better performance
  let ticking = false;

  window.addEventListener (
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame (() => {
          handleScroll ();
          ticking = false;
        });
        ticking = true;
      }
    },
    {passive: true}
  );
}

document.addEventListener ('keydown', e => {
  // Only enable keyboard navigation when carousel is in focus
  if (
    document.activeElement === document.body ||
    carouselTrack.contains (document.activeElement)
  ) {
    if (e.key === 'ArrowLeft') {
      prevSlide ();
    } else if (e.key === 'ArrowRight') {
      nextSlide ();
    }
  }
});

function smoothScrollTo (selector) {
  const element = document.querySelector (selector);
  if (element) {
    element.scrollIntoView ({behavior: 'smooth'});
  }
}

function debounce (func, wait) {
  let timeout;
  return function executedFunction (...args) {
    const later = () => {
      clearTimeout (timeout);
      func (...args);
    };
    clearTimeout (timeout);
    timeout = setTimeout (later, wait);
  };
}

function getViewport () {
  return {
    width: Math.max (
      document.documentElement.clientWidth,
      window.innerWidth || 0
    ),
    height: Math.max (
      document.documentElement.clientHeight,
      window.innerHeight || 0
    ),
  };
}

function announceToScreenReaders (message) {
  const announcement = document.createElement ('div');
  announcement.setAttribute ('role', 'status');
  announcement.setAttribute ('aria-live', 'polite');
  announcement.className = 'sr-only';
  announcement.textContent = message;
  document.body.appendChild (announcement);

  setTimeout (() => {
    announcement.remove ();
  }, 1000);
}

if ('IntersectionObserver' in window) {
  const imageObserver = new IntersectionObserver ((entries, observer) => {
    entries.forEach (entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute ('data-src');
          observer.unobserve (img);
        }
      }
    });
  });

  document.querySelectorAll ('img[data-src]').forEach (img => {
    imageObserver.observe (img);
  });
}

function prefetchResources () {
  const links = [
    {rel: 'preconnect', href: 'https://fonts.googleapis.com'},
    {rel: 'preconnect', href: 'https://fonts.gstatic.com'},
  ];

  links.forEach (link => {
    const el = document.createElement ('link');
    Object.assign (el, link);
    document.head.appendChild (el);
  });
}

prefetchResources ();

window.addEventListener ('error', event => {
  console.error ('Global error:', event.error);
  // Could send error to logging service here
});

window.addEventListener ('unhandledrejection', event => {
  console.error ('Unhandled promise rejection:', event.reason);
  // Could send error to logging service here
});

if (process.env.NODE_ENV === 'development') {
  window.carouselDebug = {
    getCurrentSlide: () => currentSlide,
    getTotalSlides: () => carouselItems.length,
    goToSlide: goToSlide,
    nextSlide: nextSlide,
    prevSlide: prevSlide,
  };
}
