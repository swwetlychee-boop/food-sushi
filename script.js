document.addEventListener('DOMContentLoaded', async () => {
  const modal = document.getElementById('info-modal');
  const modalClose = document.getElementById('modal-close');
  const foodTitle = document.getElementById('food-title');
  const foodRating = document.getElementById('food-rating');
  const foodDescription = document.getElementById('food-description');
  const container = document.querySelector('.image-container');
  const cacheBust = '?v=' + Date.now();
  const reviewMap = {};

  function normalizeName(name = '') {
    return String(name).replace(/\s+/g, '').replace(/[：:]/g, '').toLowerCase();
  }

  function renderStars(rating = 0) {
    const stars = Math.max(0, Math.min(5, Number(rating) || 0));
    foodRating.innerHTML = Array.from({ length: 5 }, (_, index) => {
      const filled = index < stars ? 'filled' : '';
      return `
        <span class="star-icon ${filled}">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.5l2.9 6.1 6.7.9-4.8 4.6 1.1 6.6-6-3.2-6 3.2 1.1-6.6-4.8-4.6 6.7-.9L12 2.5z"></path>
          </svg>
        </span>
      `;
    }).join('');
  }

  function parse123Content(text) {
    const blocks = text.split(/\n\s*\n+/).filter(Boolean);
    blocks.forEach((block) => {
      const lines = block.split(/\n/).map(line => line.trim()).filter(Boolean);
      if (!lines.length) return;

      const firstLine = lines[0].replace(/[：:]\s*$/, '').trim();
      const starLine = lines.find(line => /\d+颗星/.test(line));
      const descLine = lines.find(line => /^描述[:：]/.test(line));

      const stars = Number((starLine || '').match(/(\d+)/)?.[1] || 0);
      const description = (descLine || '').replace(/^描述[:：]\s*/, '').trim();

      if (firstLine) {
        reviewMap[normalizeName(firstLine)] = { stars, description };
      }
    });
  }

  async function loadReviews() {
    try {
      const response = await fetch('./123.txt' + cacheBust, { cache: 'no-store' });
      if (!response.ok) throw new Error('123.txt load failed');
      const text = await response.text();
      parse123Content(text);
    } catch (error) {
      console.warn('123.txt parse failed', error);
    }
  }

  function openModalFromElement(el) {
    const name = el.dataset.name || '未命名';
    const matchKey = normalizeName(name);
    const review = reviewMap[matchKey] || { stars: 0, description: '' };

    foodTitle.textContent = name;
    renderStars(review.stars);
    foodDescription.textContent = review.description || '暂无评价';
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    modalClose.focus();
  }

  function createHotspot({ name = '', top = 10, left = 10, width = 12, height = 12 } = {}) {
    const hs = document.createElement('div');
    hs.className = 'hotspot';
    hs.setAttribute('tabindex', '0');
    hs.dataset.name = name;
    hs.style.top = top + '%';
    hs.style.left = left + '%';
    hs.style.width = width + '%';
    hs.style.height = height + '%';

    const radiusX = Math.max(26, Math.min(72, 30 + Number(width) * 0.7));
    const radiusY = Math.max(24, Math.min(74, 30 + Number(height) * 0.8));
    hs.style.borderRadius = `${radiusX}% ${100 - radiusX}% ${65}% ${35}% / ${radiusY}% ${42}% ${58}% ${68}%`;

    container.appendChild(hs);

    hs.addEventListener('click', () => openModalFromElement(hs));
    hs.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openModalFromElement(hs);
      }
    });

    return hs;
  }

  async function loadHotspots() {
    try {
      const res = await fetch('./hotspots.json' + cacheBust, { cache: 'no-store' });
      if (!res.ok) throw new Error('load failed');
      const data = await res.json();
      data.forEach(item => createHotspot(item));
    } catch (err) {
      console.warn('hotspots.json load failed:', err);
    }
  }

  modalClose.addEventListener('click', () => {
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.classList.contains('hidden')) {
      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
    }
  });

  await loadReviews();
  await loadHotspots();
});
