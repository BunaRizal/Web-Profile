document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyLinkBtn = document.getElementById('copy-link-btn');
  const mobileShareBtn = document.getElementById('mobile-share-btn');
  const desktopShareBtn = document.getElementById('desktop-share-btn');
  const feedbackStatus = document.getElementById('feedback-status');
  const scrollProgress = document.getElementById('scroll-progress');
  const skySun = document.querySelector('.sky-sun');
  const skyWaveBack = document.querySelector('.sky-wave-back');
  const skyWaveFront = document.querySelector('.sky-wave-front');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function syncThemeLabel() {
    const isDark = root.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.textContent = isDark ? 'Mode Siang' : 'Mode Senja';
  }

  syncThemeLabel();

  themeToggle.addEventListener('click', () => {
    const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', nextTheme);
    syncThemeLabel();
    try {
      localStorage.setItem('vice-bio-mobile-theme', nextTheme);
    } catch (e) {
      // Ignore storage errors inside restricted social media webviews.
    }
  });

  // Trigger choreographed entrance reveal transitions when sections enter the viewport.
  const revealItems = document.querySelectorAll('.reveal-item');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Scroll-linked reading progress bar and postcard sky depth parallax.
  let ticking = false;

  function updateScrollMotion() {
    ticking = false;
    const scrollTop = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const ratio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (prefersReducedMotion.matches) {
      return;
    }

    const clampedOffset = Math.min(scrollTop, 260);
    if (skySun) {
      skySun.style.transform = `translate3d(${(-clampedOffset * 0.06).toFixed(1)}px, ${(clampedOffset * 0.14).toFixed(1)}px, 0)`;
    }
    if (skyWaveBack) {
      skyWaveBack.style.transform = `translate3d(${(clampedOffset * 0.04).toFixed(1)}px, ${(clampedOffset * 0.05).toFixed(1)}px, 0)`;
    }
    if (skyWaveFront) {
      skyWaveFront.style.transform = `translate3d(${(-clampedOffset * 0.05).toFixed(1)}px, 0, 0)`;
    }
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollMotion);
      ticking = true;
    }
  }

  updateScrollMotion();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  function showFeedback(message) {
    feedbackStatus.textContent = message;
  }

  async function copyToClipboard(text, successMsg, errorMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showFeedback(successMsg);
    } catch (e) {
      showFeedback(errorMsg);
    }
  }

  // Use native mobile share sheet when supported, falling back to clipboard copy.
  async function handleSharePage() {
    const shareData = {
      title: document.title,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        showFeedback('Tautan halaman siap dibagikan.');
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') {
          return;
        }
      }
    }

    await copyToClipboard(
      window.location.href,
      'Tautan halaman berhasil disalin.',
      'Gagal menyalin otomatis. Salin alamat dari bilah browser.'
    );
  }

  mobileShareBtn.addEventListener('click', () => {
    handleSharePage();
    feedbackStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  desktopShareBtn.addEventListener('click', handleSharePage);

  copyEmailBtn.addEventListener('click', () => {
    const email = copyEmailBtn.dataset.email || '';
    copyToClipboard(
      email,
      'Alamat email berhasil disalin.',
      'Gagal menyalin otomatis. Gunakan tombol Kirim Email.'
    );
  });

  copyLinkBtn.addEventListener('click', () => {
    copyToClipboard(
      window.location.href,
      'Tautan halaman berhasil disalin.',
      'Gagal menyalin otomatis. Salin alamat dari bilah browser.'
    );
  });
});
