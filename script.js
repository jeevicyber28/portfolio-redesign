/**
 * JEEVIRAJ V PORTFOLIO — INTERACTIVE SCRIPTS
 * Spotlight & Octocat Minimalist Template with User Photo Default & Red Theme
 */

document.addEventListener('DOMContentLoaded', () => {

  // ------------------------------------------------------------------------
  // 1. HANGING BADGE CARD: SWAY PHYSICS & SWITCHER
  // ------------------------------------------------------------------------
  const hangingCard = document.getElementById('hangingCard');
  const heroSection = document.querySelector('.hero-section');
  const cardToggleBtn = document.getElementById('cardToggleBtn');
  const mascotView = document.getElementById('mascotView');
  const portraitView = document.getElementById('portraitView');
  const toggleMascot = document.getElementById('toggleMascot');
  const togglePhoto = document.getElementById('togglePhoto');

  let baseAngle = 5.5; // Natural resting tilt of the hanging card

  // Realistic mouse-reactive sway
  if (heroSection && hangingCard) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = hangingCard.getBoundingClientRect();
      const cardCenterX = rect.left + rect.width / 2;
      const mouseDeltaX = (e.clientX - cardCenterX) / window.innerWidth;
      
      const dynamicTilt = baseAngle + (mouseDeltaX * 12);
      hangingCard.style.transform = `rotate(${dynamicTilt.toFixed(2)}deg)`;
    });

    heroSection.addEventListener('mouseleave', () => {
      hangingCard.style.transform = `rotate(${baseAngle}deg)`;
    });
  }

  // Toggle between Photo and Mascot (Photo is default)
  function setCardView(view) {
    if (!portraitView || !mascotView) return;
    if (view === 'photo') {
      portraitView.classList.add('active');
      mascotView.classList.remove('active');
      if (togglePhoto) togglePhoto.classList.add('active');
      if (toggleMascot) toggleMascot.classList.remove('active');
    } else {
      mascotView.classList.add('active');
      portraitView.classList.remove('active');
      if (toggleMascot) toggleMascot.classList.add('active');
      if (togglePhoto) togglePhoto.classList.remove('active');
    }
  }

  if (cardToggleBtn) {
    cardToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!portraitView) return;
      const isPhoto = portraitView.classList.contains('active');
      setCardView(isPhoto ? 'mascot' : 'photo');
    });
  }

  if (hangingCard) {
    hangingCard.addEventListener('click', (e) => {
      if (e.target.closest('#cardToggleBtn') || !portraitView) return;
      const isPhoto = portraitView.classList.contains('active');
      setCardView(isPhoto ? 'mascot' : 'photo');
    });
  }


  // ------------------------------------------------------------------------
  // 2. MOBILE NAVIGATION MENU
  // ------------------------------------------------------------------------
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  function setMobileMenu(open) {
    if (!navMenu || !mobileToggle) return;
    navMenu.classList.toggle('open', open);
    mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      setMobileMenu(!navMenu.classList.contains('open'));
    });

    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        setMobileMenu(false);
      });
    });
  }


  // ------------------------------------------------------------------------
  // 3. SCROLL SPY ACTIVE NAV LINK (rAF-throttled)
  // ------------------------------------------------------------------------
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  let scrollTicking = false;

  function updateActiveNavLink() {
    const scrollPos = window.scrollY + 140;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateActiveNavLink);
    }
  }, { passive: true });


  // ------------------------------------------------------------------------
  // 4. CERTIFICATES FILTERING & SEARCH
  // ------------------------------------------------------------------------
  const certTabBtns = document.querySelectorAll('.cert-tab-btn');
  const certItems = document.querySelectorAll('.cert-item');
  const certSearchInput = document.getElementById('certSearchInput');

  function filterCertificates() {
    const activeTab = document.querySelector('.cert-tab-btn.active');
    const filter = activeTab ? activeTab.dataset.filter : 'all';
    const query = certSearchInput ? certSearchInput.value.trim().toLowerCase() : '';

    certItems.forEach(item => {
      const cat = item.dataset.cat || '';
      const title = (item.dataset.title || '').toLowerCase();
      const issuer = (item.dataset.issuer || '').toLowerCase();

      const cats = cat.split(/\s+/);
      const matchesCat = (filter === 'all' || cats.includes(filter) || cat === filter);
      const matchesQuery = (query === '' || title.includes(query) || issuer.includes(query));

      if (matchesCat && matchesQuery) {
        item.style.display = 'flex';
      } else {
        item.style.display = 'none';
      }
    });
  }

  certTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      certTabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      filterCertificates();
    });
  });

  if (certSearchInput) {
    certSearchInput.addEventListener('input', filterCertificates);
  }


  // ------------------------------------------------------------------------
  // 5. LIGHTBOX MODAL FOR CERTIFICATES & TROPHY PREVIEWS
  // ------------------------------------------------------------------------
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  let lastFocusedTrigger = null;

  function openLightbox(fullSrc, title, triggerEl) {
    if (lightboxModal && lightboxImage && fullSrc) {
      lastFocusedTrigger = triggerEl || document.activeElement;
      lightboxImage.src = fullSrc;
      lightboxImage.alt = title || 'Certificate Preview';
      lightboxTitle.textContent = title || 'Preview';
      lightboxModal.classList.add('open');
      lightboxModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (lightboxCloseBtn) lightboxCloseBtn.focus();
    }
  }

  document.querySelectorAll('.cert-item').forEach(item => {
    item.addEventListener('click', () => {
      openLightbox(item.dataset.full, item.dataset.title, item);
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item.dataset.full, item.dataset.title, item);
      }
    });
  });

  document.querySelectorAll('[data-lightbox-img]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(el.dataset.lightboxImg, el.dataset.lightboxTitle, el);
    });
  });

  function closeLightbox() {
    if (lightboxModal) {
      lightboxModal.classList.remove('open');
      lightboxModal.setAttribute('aria-hidden', 'true');
      if (lightboxImage) lightboxImage.removeAttribute('src');
      document.body.style.overflow = '';
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
        lastFocusedTrigger.focus();
      }
      lastFocusedTrigger = null;
    }
  }

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener('click', closeLightbox);
  }

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightboxModal && lightboxModal.classList.contains('open')) {
        closeLightbox();
      } else if (navMenu && navMenu.classList.contains('open')) {
        setMobileMenu(false);
        if (mobileToggle) mobileToggle.focus();
      }
    }
  });


  // ------------------------------------------------------------------------
  // 6. COPY TO CLIPBOARD (WITH EXEC-COMMAND FALLBACK) & TOAST POPUP
  // ------------------------------------------------------------------------
  const toastPopup = document.getElementById('toastPopup');
  const toastMessage = document.getElementById('toastMessage');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastPopup || !toastMessage) return;
    toastMessage.textContent = msg;
    toastPopup.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastPopup.classList.remove('show');
    }, 3000);
  }

  function legacyCopyText(text) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    let copied = false;
    try {
      temp.select();
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    } finally {
      document.body.removeChild(temp);
    }
    return copied;
  }

  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const textToCopy = btn.dataset.copy;
      if (!textToCopy) return;

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`Copied to clipboard: ${textToCopy}`);
        }).catch(() => {
          showToast(
            legacyCopyText(textToCopy)
              ? `Copied to clipboard: ${textToCopy}`
              : `Unable to copy automatically — please copy: ${textToCopy}`
          );
        });
      } else {
        showToast(
          legacyCopyText(textToCopy)
            ? `Copied to clipboard: ${textToCopy}`
            : `Unable to copy automatically — please copy: ${textToCopy}`
        );
      }
    });
  });

});
