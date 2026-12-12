# Just Gallery

Lightweight image gallery for vanilla JavaScript.

## Installation

npm install just-gallery

## Usage

import JustGallery from 'just-gallery';
import 'just-gallery/style.css';

const gallery = new JustGallery({
    selector: '[data-just-gallery]',
    thumbnails: true,
    captions: true,
    zoom: true,
    keyboard: true,
    touch: true
});

## HTML

<div class="gallery">

    <a
        href="/images/1.jpg"
        data-just-gallery="portfolio"
        data-caption="First image">

        <img src="/images/thumb-1.jpg" alt="First image">

    </a>

    <a
        href="/images/2.jpg"
        data-just-gallery="portfolio"
        data-caption="Second image">

        <img src="/images/thumb-2.jpg" alt="Second image">

    </a>

</div>

## Options

selector             Gallery selector
loop                 Loop navigation
keyboard             Keyboard navigation
touch                Touch navigation
zoom                 Zoom support
thumbnails           Show thumbnails
captions             Show captions
fullscreen           Fullscreen button
slideshow            Slideshow button
slideshowInterval    Slideshow interval
closeOnBackdrop      Close on backdrop click
maxZoom              Maximum zoom level

## API

gallery.open(0);
gallery.close();
gallery.next();
gallery.prev();
gallery.goTo(1);
gallery.zoomIn();
gallery.zoomOut();
gallery.resetZoom();
gallery.toggleFullscreen();
gallery.refresh();
gallery.destroy();

## License

MIT