const DEFAULTS = {
    selector: '[data-just-gallery]',
    loop: true,
    keyboard: true,
    touch: true,
    zoom: true,
    thumbnails: true,
    captions: true,
    fullscreen: true,
    slideshow: false,
    slideshowInterval: 3000,
    closeOnBackdrop: true,
    maxZoom: 4,
    animationDuration: 220,

    onOpen: null,
    onClose: null,
    onChange: null
};

const ICONS = {
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    prev: '<path d="m15 18-6-6 6-6"/>',
    next: '<path d="m9 18 6-6-6-6"/>',
    zoomIn: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/>',
    zoomOut: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6"/>',
    fullscreen: '<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"/>',
    play: '<path d="m8 5 12 7-12 7z"/>',
    pause: '<path d="M8 5h3v14H8zM15 5h3v14h-3z"/>'
};

export { DEFAULTS, ICONS };
