document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyLinkBtn = document.getElementById('copy-link-btn');
  const statusMessage = document.getElementById('status-message');

  function syncThemeState() {
    const isDark = root.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.textContent = isDark ? 'Mode Siang' : 'Mode Senja';
  }

  syncThemeState();

  themeToggle.addEventListener('click', () => {
    const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', nextTheme);
    syncThemeState();
    try {
      localStorage.setItem('vice-bio-theme', nextTheme);
    } catch (e) {
      // Ignore storage failures inside restricted social app browsers.
    }
  });

  // Trigger entrance transitions when elements enter the viewport.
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
      { threshold: 0.1 }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  async function copyToClipboard(text, successText, errorText) {
    try {
      await navigator.clipboard.writeText(text);
      statusMessage.textContent = successText;
    } catch (e) {
      statusMessage.textContent = errorText;
    }
  }

  copyEmailBtn.addEventListener('click', () => {
    const email = copyEmailBtn.dataset.email || '';
    copyToClipboard(
      email,
      'Alamat email berhasil disalin.',
      'Gagal menyalin otomatis. Gunakan tombol Kirim Email di sebelah kiri.'
    );
  });

  copyLinkBtn.addEventListener('click', () => {
    copyToClipboard(
      window.location.href,
      'Link halaman bio berhasil disalin.',
      'Gagal menyalin otomatis. Salin URL langsung dari bilah alamat browser.'
    );
  });
});