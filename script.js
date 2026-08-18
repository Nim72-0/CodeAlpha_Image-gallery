// ============================================================
// LUMINÉ GALLERY - MAIN APPLICATION
// ============================================================

(function() {
  'use strict';

  // ============================================================
  // CONFIGURATION
  // ============================================================
  const CONFIG = {
    LIGHTBOX_TRANSITION: 160,
    FORM_DELAY: 1500,
    DEBOUNCE_WAIT: 10,
    IMAGE_HEIGHT: 270,
    MAX_FILENAME_LENGTH: 14
  };

  // ============================================================
  // DEFAULT DATA
  // ============================================================
  const DEFAULT_IMAGES = [
    { src: 'https://picsum.photos/id/1015/400/300', title: 'Mountain Horizon', category: 'nature' },
    { src: 'https://picsum.photos/id/1018/400/300', title: 'Alpine Lake', category: 'nature' },
    { src: 'https://picsum.photos/id/1074/400/300', title: 'Royal Tiger', category: 'animal' },
    { src: 'https://picsum.photos/id/1027/400/300', title: 'Sleeping Panda', category: 'animal' },
    { src: 'https://picsum.photos/id/21/400/300', title: 'Manhattan', category: 'city' },
    { src: 'https://picsum.photos/id/47/400/300', title: 'Dubai Skyline', category: 'city' },
    { src: 'https://picsum.photos/id/292/400/300', title: 'Neapolitan Pizza', category: 'food' },
    { src: 'https://picsum.photos/id/428/400/300', title: 'Gourmet Burger', category: 'food' }
  ];

  // ============================================================
  // STATE
  // ============================================================
  let state = {
    data: [],
    currentFilter: 'all',
    currentSearch: '',
    currentImages: [],
    currentIndex: 0,
    pendingFile: null
  };

  // ============================================================
  // DOM CACHE
  // ============================================================
  const DOM = {
    gallery: document.getElementById('galleryContainer'),
    filterBtns: document.querySelectorAll('#filterButtons button'),
    searchBox: document.getElementById('searchBox'),
    lightbox: document.getElementById('lightbox'),
    lightboxImg: document.getElementById('lightbox-img'),
    closeBtn: document.querySelector('.close'),
    prevBtn: document.querySelector('.prev'),
    nextBtn: document.querySelector('.next'),
    imageCount: document.getElementById('imageCount'),
    urlInput: document.getElementById('imageUrlInput'),
    titleInput: document.getElementById('imageTitleInput'),
    categorySelect: document.getElementById('categorySelect'),
    addBtn: document.getElementById('addPhotoBtn'),
    phoneFileInput: document.getElementById('phoneFileInput'),
    fileNameSpan: document.getElementById('file-name')
  };

  // ============================================================
  // UTILITY FUNCTIONS
  // ============================================================
  const utils = {
    debounce: function(func, wait = CONFIG.DEBOUNCE_WAIT) {
      let timeout;
      return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
      };
    },

    truncateFilename: function(name, max = CONFIG.MAX_FILENAME_LENGTH) {
      if (!name) return 'No file';
      return name.length > max ? name.slice(0, max - 1) + '…' : name;
    },

    generateRandomURL: function() {
      return 'https://picsum.photos/400/300?random=' + Math.floor(Math.random() * 900 + 100);
    },

    isValidImageURL: function(url) {
      if (!url) return false;
      const trimmed = url.trim();
      return trimmed.startsWith('http://') || trimmed.startsWith('https://');
    },

    getImageSrc: function(url) {
      let src = url.trim();
      if (!src.startsWith('http://') && !src.startsWith('https://')) {
        src = 'https://' + src;
      }
      return src;
    },

    getPlaceholderImage: function() {
      return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23e2e8f0'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2394a3b8'%3EImage%3C/text%3E%3C/svg%3E";
    }
  };

  // ============================================================
  // RENDER FUNCTIONS
  // ============================================================
  function renderGallery() {
    const gallery = DOM.gallery;
    gallery.innerHTML = '';

    const search = state.currentSearch.toLowerCase().trim();
    const filtered = state.data.filter(item => {
      const matchFilter = state.currentFilter === 'all' || item.category === state.currentFilter;
      const matchSearch = item.title.toLowerCase().includes(search) || 
                          item.category.includes(search);
      return matchFilter && matchSearch;
    });

    state.currentImages = filtered;

    if (filtered.length === 0) {
      gallery.innerHTML = `
        <p style="grid-column:1/-1; text-align:center; color:#64748b; padding:4rem 0; font-size:1.1rem; font-weight:500;">
          ✨ No images found. Add some magic!
        </p>
      `;
      DOM.imageCount.textContent = state.data.length;
      return;
    }

    filtered.forEach((item, idx) => {
      const div = document.createElement('div');
      div.className = `image ${item.category}`;
      div.innerHTML = `
        <img src="${item.src}" alt="${item.title}" loading="lazy" onerror="this.src='${utils.getPlaceholderImage()}'">
        <div class="content">
          <h3>${item.title}</h3>
          <p>${item.category}</p>
        </div>
      `;
      div.addEventListener('click', () => {
        const visibleIdx = state.currentImages.indexOf(item);
        if (visibleIdx !== -1) openLightbox(visibleIdx);
      });
      gallery.appendChild(div);
    });

    DOM.imageCount.textContent = state.data.length;
  }

  // ============================================================
  // LIGHTBOX FUNCTIONS
  // ============================================================
  function openLightbox(index) {
    if (!state.currentImages.length) return;
    state.currentIndex = (index + state.currentImages.length) % state.currentImages.length;
    const img = DOM.lightboxImg;
    img.style.opacity = '0';
    img.src = state.currentImages[state.currentIndex].src;
    img.alt = state.currentImages[state.currentIndex].title;
    DOM.lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { img.style.opacity = '1'; }, 40);
  }

  function closeLightbox() {
    DOM.lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function navigateLightbox(delta) {
    if (!state.currentImages.length) return;
    const img = DOM.lightboxImg;
    img.style.opacity = '0';
    setTimeout(() => {
      state.currentIndex = (state.currentIndex + delta + state.currentImages.length) % state.currentImages.length;
      img.src = state.currentImages[state.currentIndex].src;
      img.alt = state.currentImages[state.currentIndex].title;
      setTimeout(() => { img.style.opacity = '1'; }, 50);
    }, CONFIG.LIGHTBOX_TRANSITION);
  }

  // ============================================================
  // ADD PHOTO FUNCTIONS
  // ============================================================
  function addPhoto() {
    const url = DOM.urlInput.value.trim();
    const title = DOM.titleInput.value.trim() || 'Untitled';
    const category = DOM.categorySelect.value;

    // Handle phone file upload
    if (state.pendingFile) {
      const reader = new FileReader();
      reader.onload = (e) => {
        state.data.push({ 
          src: e.target.result, 
          title: title, 
          category: category 
        });
        state.pendingFile = null;
        DOM.fileNameSpan.textContent = 'No file';
        DOM.phoneFileInput.value = '';
        resetForm();
        renderGallery();
      };
      reader.readAsDataURL(state.pendingFile);
      return;
    }

    // Handle URL upload
    if (!url) {
      alert('📸 Please enter an image URL or choose a phone photo.');
      return;
    }

    if (!utils.isValidImageURL(url)) {
      alert('⚠️ Please enter a valid image URL starting with http:// or https://');
      return;
    }

    state.data.push({ 
      src: utils.getImageSrc(url), 
      title: title, 
      category: category 
    });
    resetForm();
    renderGallery();
  }

  function resetForm() {
    DOM.urlInput.value = utils.generateRandomURL();
    DOM.titleInput.value = '';
  }

  // ============================================================
  // FILTER & SEARCH
  // ============================================================
  function filterGallery() {
    DOM.filterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === state.currentFilter);
    });
    renderGallery();
  }

  function updateSearch(value) {
    state.currentSearch = value;
    renderGallery();
  }

  // ============================================================
  // PHONE FILE HANDLING
  // ============================================================
  function handlePhoneFileUpload() {
    const input = DOM.phoneFileInput;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      if (file.type.startsWith('image/')) {
        state.pendingFile = file;
        DOM.fileNameSpan.textContent = utils.truncateFilename(file.name);
        if (!DOM.titleInput.value.trim() || DOM.titleInput.value === 'Serene View') {
          DOM.titleInput.value = file.name.replace(/\.[^/.]+$/, '');
        }
      } else {
        alert('⚠️ Only image files are allowed.');
        input.value = '';
        DOM.fileNameSpan.textContent = 'No file';
        state.pendingFile = null;
      }
    } else {
      DOM.fileNameSpan.textContent = 'No file';
      state.pendingFile = null;
    }
  }

  // ============================================================
  // KEYBOARD SHORTCUTS
  // ============================================================
  function handleKeyboardShortcuts(e) {
    if (!DOM.lightbox.classList.contains('active')) return;
    switch (e.key) {
      case 'Escape': closeLightbox(); break;
      case 'ArrowLeft': navigateLightbox(-1); break;
      case 'ArrowRight': navigateLightbox(1); break;
    }
  }

  // ============================================================
  // INITIALIZATION
  // ============================================================
  function init() {
    // Load default data
    state.data = DEFAULT_IMAGES.map(item => ({ ...item }));

    // Render initial gallery
    renderGallery();
    filterGallery();

    // Set initial random URL
    DOM.urlInput.value = utils.generateRandomURL();

    // ===== EVENT LISTENERS =====    // Search
    DOM.searchBox.addEventListener('input', (e) => {
      updateSearch(e.target.value);
    });

    // Filter buttons
    DOM.filterBtns.forEach(btn => {
      btn.addEventListener('click', function() {
        state.currentFilter = this.dataset.filter;
        filterGallery();
      });
    });

    // Add photo button
    DOM.addBtn.addEventListener('click', addPhoto);

    // Enter key on form fields
    [DOM.urlInput, DOM.titleInput, DOM.categorySelect].forEach(el => {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addPhoto();
      });
    });

    // Phone file upload
    DOM.phoneFileInput.addEventListener('change', handlePhoneFileUpload);

    // Lightbox events
    DOM.closeBtn.addEventListener('click', closeLightbox);
    DOM.lightbox.addEventListener('click', (e) => {
      if (e.target === DOM.lightbox) closeLightbox();
    });
    DOM.prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateLightbox(-1);
    });
    DOM.nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateLightbox(1);
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);

    // ===== CONSOLE BRANDING =====
    console.log('%c✨ Luminé Gallery loaded!', 'font-size: 18px; font-weight: bold; color: #f97316;');
    console.log('%c📸 ' + state.data.length + ' images ready', 'color: #64748b;');
    console.log('%c🖼️ Add photos via URL or phone upload', 'color: #64748b;');
  }

  // Start the application
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();