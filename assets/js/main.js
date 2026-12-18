// Theme & Navigation Controls
const menuButton = document.querySelector('[data-menu-toggle]');
const mobileMenu = document.querySelector('[data-mobile-menu]');
const themeButton = document.querySelector('[data-theme-toggle]');
const themeLabel = document.querySelector('[data-theme-label]');

const setThemeLabel = () => {
    const isLight = document.documentElement.dataset.theme === 'light';

    if (themeLabel) {
        themeLabel.textContent = isLight ? 'Dark Mode' : 'Light Mode';
    }
};

setThemeLabel();

menuButton?.addEventListener('click', () => {
    if (!mobileMenu) {
        return;
    }

    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    mobileMenu.hidden = isOpen;
});

mobileMenu?.addEventListener('click', (event) => {
    const target = event.target;

    if (!(target instanceof HTMLAnchorElement) || !menuButton) {
        return;
    }

    menuButton.setAttribute('aria-expanded', 'false');
    mobileMenu.hidden = true;
});

themeButton?.addEventListener('click', () => {
    const currentTheme = document.documentElement.dataset.theme || 'dark';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem('theme', nextTheme);
    setThemeLabel();
});

// ==========================================================================
// Interactive Fullscreen Gallery Lightbox
// ==========================================================================
(() => {
    const galleryModal = document.getElementById('galleryModal');
    const galleryDataElement = document.getElementById('galleryData');

    if (!galleryModal || !galleryDataElement) {
        return;
    }

    let galleryItems = [];
    try {
        galleryItems = JSON.parse(galleryDataElement.textContent || '[]');
    } catch (e) {
        console.error('Failed to parse gallery data JSON', e);
        return;
    }

    if (!Array.isArray(galleryItems) || galleryItems.length === 0) {
        return;
    }

    const modalTitle = document.getElementById('modalImageTitle');
    const modalImage = document.getElementById('modalMainImage');
    const modalCounter = document.getElementById('modalImageCounter');
    const modalDesc = document.getElementById('modalImageDesc');
    const prevButton = document.querySelector('[data-gallery-prev]');
    const nextButton = document.querySelector('[data-gallery-next]');
    const closeButton = document.querySelector('[data-gallery-close]');
    const backdrop = document.querySelector('[data-gallery-backdrop]');
    const triggerButtons = document.querySelectorAll('[data-gallery-item]');

    let currentIndex = 0;
    let lastActiveElement = null;

    const renderImage = (index) => {
        if (index < 0) {
            index = galleryItems.length - 1;
        } else if (index >= galleryItems.length) {
            index = 0;
        }

        currentIndex = index;
        const item = galleryItems[currentIndex];
        if (!item) return;

        if (modalImage) {
            modalImage.style.opacity = '0';
            const rawUrl = item.image_url || '';
            const fullUrl = rawUrl.startsWith('/') || rawUrl.startsWith('http') ? rawUrl : '/' + rawUrl;
            modalImage.src = fullUrl;
            modalImage.alt = item.title || 'Gallery image';
            modalImage.onload = () => {
                modalImage.style.opacity = '1';
            };
        }

        if (modalTitle) {
            modalTitle.textContent = item.title || 'Gallery Preview';
        }

        if (modalCounter) {
            modalCounter.textContent = `${currentIndex + 1} / ${galleryItems.length}`;
        }

        if (modalDesc) {
            modalDesc.textContent = item.description || '';
        }
    };

    const openModal = (index) => {
        lastActiveElement = document.activeElement;
        galleryModal.hidden = false;
        galleryModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        renderImage(index);
        closeButton?.focus();
    };

    const closeModal = () => {
        galleryModal.hidden = true;
        galleryModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (lastActiveElement instanceof HTMLElement) {
            lastActiveElement.focus();
        }
    };

    const prevImage = () => {
        renderImage(currentIndex - 1);
    };

    const nextImage = () => {
        renderImage(currentIndex + 1);
    };

    // Attach Click Events to Gallery Grid Cards
    triggerButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index') || '0', 10);
            openModal(idx);
        });
    });

    closeButton?.addEventListener('click', closeModal);
    backdrop?.addEventListener('click', closeModal);
    prevButton?.addEventListener('click', (e) => {
        e.stopPropagation();
        prevImage();
    });
    nextButton?.addEventListener('click', (e) => {
        e.stopPropagation();
        nextImage();
    });

    // Keyboard navigation (Escape, ArrowLeft, ArrowRight)
    document.addEventListener('keydown', (event) => {
        if (!galleryModal || galleryModal.hidden) {
            if (event.key === 'Escape' && mobileMenu && !mobileMenu.hidden) {
                menuButton?.setAttribute('aria-expanded', 'false');
                mobileMenu.hidden = true;
            }
            return;
        }

        if (event.key === 'Escape') {
            event.preventDefault();
            closeModal();
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            prevImage();
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            nextImage();
        }
    });
})();
