import { DEFAULTS, ICONS } from "./const.js";

export default class JustGallery {
  constructor(options = {}) {
    this.options = {
      ...DEFAULTS,
      ...options,
    };

    this.items = [];
    this.index = 0;
    this._imageTransitionId = 0;
    this._hasRenderedImage = false;

    this.isOpen = false;
    this.scale = 1;

    this.translateX = 0;
    this.translateY = 0;

    this.dragState = null;
    this.touchState = null;

    this.slideshowTimer = null;
    this.previousFocus = null;

    this._createViewer();
    this.refresh();

    this._handleDocumentClick = this._handleDocumentClick.bind(this);

    this._handleKeydown = this._handleKeydown.bind(this);

    this._handleResize = this._handleResize.bind(this);

    document.addEventListener("click", this._handleDocumentClick);

    if (this.options.keyboard) {
      document.addEventListener("keydown", this._handleKeydown);
    }

    window.addEventListener("resize", this._handleResize);
  }

  // ----------------------------------
  // INITIALIZATION
  // ----------------------------------

  _createButton(action, label, icon) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "jg__button";
    button.dataset.action = action;

    button.setAttribute("aria-label", label);
    button.title = label;

    button.innerHTML = `
            <svg viewBox="0 0 24 24"
                 aria-hidden="true">
                ${icon}
            </svg>
        `;

    return button;
  }

  _createViewer() {
    this.root = document.createElement("div");

    this.root.className = "jg";
    this.root.setAttribute("role", "dialog");
    this.root.setAttribute("aria-modal", "true");
    this.root.setAttribute("aria-label", "Image gallery");
    this.root.setAttribute("aria-hidden", "true");

    this.root.innerHTML = `
            <div class="jg__backdrop"></div>

            <div class="jg__container">

                <div class="jg__toolbar">

                    <div class="jg__counter"></div>

                    <div class="jg__actions"></div>

                </div>

                <button
                    class="jg__button jg__navigation jg__prev"
                    data-action="prev"
                    aria-label="Previous image">
                    <svg viewBox="0 0 24 24">
                        ${ICONS.prev}
                    </svg>
                </button>

                <div class="jg__image-container">
                    <img
                        class="jg__image"
                        draggable="false"
                        alt="">
                </div>

                <button
                    class="jg__button jg__navigation jg__next"
                    data-action="next"
                    aria-label="Next image">
                    <svg viewBox="0 0 24 24">
                        ${ICONS.next}
                    </svg>
                </button>

                <div class="jg__caption"></div>

                <div class="jg__thumbnails"></div>

            </div>
        `;

    document.body.appendChild(this.root);

    this.image = this.root.querySelector(".jg__image");

    this.counter = this.root.querySelector(".jg__counter");

    this.caption = this.root.querySelector(".jg__caption");

    this.thumbnails = this.root.querySelector(".jg__thumbnails");

    this.imageContainer = this.root.querySelector(".jg__image-container");

    this.actions = this.root.querySelector(".jg__actions");

    this._createToolbar();

    this._bindEvents();
  }

  _createToolbar() {
    const buttons = [];

    if (this.options.zoom) {
      buttons.push(
        this._createButton("zoom-out", "Zoom out", ICONS.zoomOut),
        this._createButton("zoom-in", "Zoom in", ICONS.zoomIn),
      );
    }

    if (this.options.fullscreen) {
      buttons.push(
        this._createButton("fullscreen", "Fullscreen", ICONS.fullscreen),
      );
    }

    if (this.options.slideshow) {
      buttons.push(
        this._createButton("slideshow", "Start slideshow", ICONS.play),
      );
    }

    buttons.push(this._createButton("close", "Close", ICONS.close));

    buttons.forEach((button) => {
      this.actions.appendChild(button);
    });
  }

  _bindEvents() {
    this.root.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");

      if (button) {
        this._handleAction(button.dataset.action);
        return;
      }

      if (
        event.target.classList.contains("jg__backdrop") &&
        this.options.closeOnBackdrop
      ) {
        this.close();
      }
    });

    this.image.addEventListener("pointerdown", (event) =>
      this._startDrag(event),
    );

    this.image.addEventListener("dragstart", (event) => event.preventDefault());

    this.root.addEventListener("wheel", (event) => this._handleWheel(event), {
      passive: false,
    });

    this.root.addEventListener(
      "touchstart",
      (event) => this._startTouch(event),
      { passive: true },
    );

    this.root.addEventListener("touchend", (event) => this._endTouch(event), {
      passive: true,
    });

    window.addEventListener("pointermove", (event) => this._moveDrag(event));

    window.addEventListener("pointerup", () => this._endDrag());

    window.addEventListener("pointercancel", () => this._endDrag());
  }

  _handleAction(action) {
    const actions = {
      close: () => this.close(),
      prev: () => this.prev(),
      next: () => this.next(),
      "zoom-in": () => this.zoomIn(),
      "zoom-out": () => this.zoomOut(),
      fullscreen: () => this.toggleFullscreen(),
      slideshow: () => this.toggleSlideshow(),
    };

    actions[action]?.();
  }

  _setImage(src, alt, animate = false) {
    const transitionId = ++this._imageTransitionId;

    const duration = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? 0
      : this.options.animationDuration;

    const showImage = () => {
      if (transitionId !== this._imageTransitionId) return;

      this.image.onload = () => {
        if (transitionId !== this._imageTransitionId) return;

        this.image.classList.remove(
          "jg__image--loading",
          "jg__image--fade-out",
        );
      };

      this.image.onerror = () => {
        if (transitionId !== this._imageTransitionId) return;

        this.image.classList.remove(
          "jg__image--loading",
          "jg__image--fade-out",
        );
      };

      this.image.alt = alt;
      this.image.src = src;
    };

    if (!animate || !this.image.src || !duration) {
      this.image.classList.remove("jg__image--fade-out");
      this.image.classList.add("jg__image--loading");
      showImage();
      return;
    }

    const preload = new Image();

    preload.onload = () => {
      if (transitionId !== this._imageTransitionId) return;

      this.image.classList.add("jg__image--fade-out");

      window.setTimeout(() => {
        if (transitionId !== this._imageTransitionId) return;

        this.image.classList.add("jg__image--loading");
        showImage();
      }, duration);
    };

    preload.onerror = () => {
      if (transitionId !== this._imageTransitionId) return;

      this.image.classList.remove("jg__image--fade-out");
      this.image.classList.add("jg__image--loading");
      showImage();
    };

    preload.src = src;
  }

  // ----------------------------------
  // GALLERY
  // ----------------------------------

  refresh() {
    this.items = [...document.querySelectorAll(this.options.selector)]
      .map((element) => this._readItem(element))
      .filter((item) => item.src);

    return this;
  }

  _readItem(element) {
    const image = element.matches("img")
      ? element
      : element.querySelector("img");

    return {
      src:
        element.getAttribute("href") ||
        element.dataset.src ||
        image?.currentSrc ||
        image?.src ||
        "",

      thumb: element.dataset.thumb || image?.currentSrc || image?.src || "",

      caption: element.dataset.caption || image?.alt || "",

      element,
    };
  }

  _handleDocumentClick(event) {
    const trigger = event.target.closest(this.options.selector);

    if (!trigger) return;

    const groupName = trigger.dataset.justGallery;

    const elements = [...document.querySelectorAll(this.options.selector)];

    const group = groupName
      ? elements.filter((element) => element.dataset.justGallery === groupName)
      : [trigger];

    this.items = group
      .map((element) => this._readItem(element))
      .filter((item) => item.src);

    const index = this.items.findIndex((item) => item.element === trigger);

    if (index < 0) return;

    event.preventDefault();

    this.open(index);
  }

  // ----------------------------------
  // OPEN / CLOSE
  // ----------------------------------

  open(index = 0) {
    if (!this.items.length) {
      this.refresh();
    }

    if (!this.items.length) return this;

    this.index = Math.max(0, Math.min(index, this.items.length - 1));

    this.previousFocus = document.activeElement;

    this.isOpen = true;

    this.root.classList.add("jg--open");

    this.root.setAttribute("aria-hidden", "false");

    document.documentElement.classList.add("jg-scroll-locked");

    this._hasRenderedImage = false;

    this._render();

    this.root.querySelector('[data-action="close"]')?.focus();

    this.options.onOpen?.(this.index, this.items[this.index]);

    return this;
  }

  close() {
    if (!this.isOpen) return this;

    this.stopSlideshow();

    this.isOpen = false;

    this.root.classList.remove("jg--open");

    this.root.setAttribute("aria-hidden", "true");

    document.documentElement.classList.remove("jg-scroll-locked");

    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }

    this.previousFocus?.focus?.();

    this.options.onClose?.(this.index);

    return this;
  }

  // ----------------------------------
  // RENDER
  // ----------------------------------

  _render() {
    const item = this.items[this.index];

    this.resetZoom();

    this._setImage(
      item.src,
      item.caption,
      this.isOpen && this._hasRenderedImage,
    );

    this._hasRenderedImage = true;

    this.counter.textContent = `${this.index + 1} / ${this.items.length}`;

    this.caption.textContent = this.options.captions ? item.caption : "";

    this.caption.hidden = !this.options.captions || !item.caption;

    this.root.querySelector('[data-action="prev"]').hidden =
      this.items.length < 2;

    this.root.querySelector('[data-action="next"]').hidden =
      this.items.length < 2;

    if (this.options.thumbnails) {
      this._renderThumbnails();
    }

    this.options.onChange?.(this.index, item);
  }

  _renderThumbnails() {
    this.thumbnails.replaceChildren();

    this.items.forEach((item, index) => {
      const button = document.createElement("button");

      button.type = "button";

      button.className =
        "jg__thumbnail" + (index === this.index ? " is-active" : "");

      button.setAttribute("aria-label", `Open image ${index + 1}`);

      const image = document.createElement("img");

      image.src = item.thumb || item.src;
      image.alt = "";

      button.appendChild(image);

      button.addEventListener("click", () => {
        this.goTo(index);
      });

      this.thumbnails.appendChild(button);
    });

    this.thumbnails.querySelector(".is-active")?.scrollIntoView?.({
      block: "nearest",
      inline: "center",
    });
  }

  // ----------------------------------
  // NAVIGATION
  // ----------------------------------

  next() {
    if (this.index < this.items.length - 1) {
      this.goTo(this.index + 1);
    } else if (this.options.loop) {
      this.goTo(0);
    }

    return this;
  }

  prev() {
    if (this.index > 0) {
      this.goTo(this.index - 1);
    } else if (this.options.loop) {
      this.goTo(this.items.length - 1);
    }

    return this;
  }

  goTo(index) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= this.items.length ||
      index === this.index
    ) {
      return this;
    }

    this.index = index;

    this._render();

    return this;
  }

  // ----------------------------------
  // ZOOM
  // ----------------------------------

  _setZoom(value) {
    this.scale = Math.max(1, Math.min(this.options.maxZoom, value));

    if (this.scale === 1) {
      this.translateX = 0;
      this.translateY = 0;
    }

    this._applyTransform();
  }

  zoomIn() {
    this._setZoom(this.scale + 0.25);
    return this;
  }

  zoomOut() {
    this._setZoom(this.scale - 0.25);
    return this;
  }

  resetZoom() {
    this.scale = 1;
    this.translateX = 0;
    this.translateY = 0;

    this._applyTransform();

    return this;
  }

  _applyTransform() {
    this.image.style.transform = `
            translate(
                ${this.translateX}px,
                ${this.translateY}px
            )
            scale(${this.scale})
        `;

    this.image.style.cursor = this.scale > 1 ? "grab" : "default";
  }

  _handleWheel(event) {
    if (!this.isOpen) return;

    return;
  }

  // ----------------------------------
  // DRAG
  // ----------------------------------

  _startDrag(event) {
    if (this.scale <= 1 || event.button !== 0) return;

    this.dragState = {
      x: event.clientX,
      y: event.clientY,
      tx: this.translateX,
      ty: this.translateY,
    };

    this.image.setPointerCapture?.(event.pointerId);
  }

  _moveDrag(event) {
    if (!this.dragState) return;

    this.translateX = this.dragState.tx + event.clientX - this.dragState.x;

    this.translateY = this.dragState.ty + event.clientY - this.dragState.y;

    this._applyTransform();
  }

  _endDrag() {
    this.dragState = null;
  }

  // ----------------------------------
  // TOUCH / SWIPE
  // ----------------------------------

  _startTouch(event) {
    if (!this.options.touch || this.scale > 1 || event.touches.length !== 1) {
      return;
    }

    const touch = event.touches[0];

    this.touchState = {
      x: touch.clientX,
      y: touch.clientY,
    };
  }

  _endTouch(event) {
    if (!this.touchState || this.scale > 1 || !event.changedTouches.length) {
      return;
    }

    const touch = event.changedTouches[0];

    const dx = touch.clientX - this.touchState.x;
    const dy = touch.clientY - this.touchState.y;

    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
      dx < 0 ? this.next() : this.prev();
    }

    this.touchState = null;
  }

  // ----------------------------------
  // FULLSCREEN
  // ----------------------------------

  async toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await this.root.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Fullscreen may be unavailable.
    }

    return this;
  }

  // ----------------------------------
  // SLIDESHOW
  // ----------------------------------

  toggleSlideshow() {
    if (this.slideshowTimer) {
      this.stopSlideshow();
      return this;
    }

    const button = this.root.querySelector('[data-action="slideshow"]');

    if (button) {
      button.innerHTML = `
                <svg viewBox="0 0 24 24">
                    ${ICONS.pause}
                </svg>
            `;

      button.setAttribute("aria-label", "Pause slideshow");
    }

    this.slideshowTimer = window.setInterval(
      () => this.next(),
      this.options.slideshowInterval,
    );

    return this;
  }

  stopSlideshow() {
    if (this.slideshowTimer) {
      clearInterval(this.slideshowTimer);
    }

    this.slideshowTimer = null;

    const button = this.root.querySelector('[data-action="slideshow"]');

    if (button) {
      button.innerHTML = `
                <svg viewBox="0 0 24 24">
                    ${ICONS.play}
                </svg>
            `;

      button.setAttribute("aria-label", "Start slideshow");
    }

    return this;
  }

  // ----------------------------------
  // KEYBOARD
  // ----------------------------------

  _handleKeydown(event) {
    if (!this.isOpen) return;

    switch (event.key) {
      case "Escape":
        this.close();
        break;

      case "ArrowRight":
        this.next();
        break;

      case "ArrowLeft":
        this.prev();
        break;

      case "+":
      case "=":
        this.zoomIn();
        break;

      case "-":
        this.zoomOut();
        break;
    }
  }

  _handleResize() {
    this.resetZoom();
  }

  // ----------------------------------
  // DESTROY
  // ----------------------------------

  destroy() {
    this.close();

    document.removeEventListener("click", this._handleDocumentClick);

    document.removeEventListener("keydown", this._handleKeydown);

    window.removeEventListener("resize", this._handleResize);

    this.root.remove();

    return this;
  }
}
