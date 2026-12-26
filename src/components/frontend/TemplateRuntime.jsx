'use client';

import { useEffect } from 'react';
const templateAssets = '/careold/assets/';

const scripts = [
  'vendors/jquery/jquery-3.7.1.min.js',
  'vendors/jquery-appear/jquery.appear.min.js',
  'vendors/owl-carousel/js/owl.carousel.min.js',
  'vendors/wow/wow.js',
  'vendors/imagesloaded/imagesloaded.min.js',
  'vendors/isotope/isotope.js',
  'vendors/jarallax/jarallax.min.js',
  'vendors/jquery-magnific-popup/jquery.magnific-popup.min.js',
  'vendors/tilt/tilt.jquery.js',
  'vendors/gsap/gsap.js',
  'vendors/gsap/scrolltrigger.min.js',
  'vendors/gsap/splittext.min.js',
  'vendors/gsap/careold-split.js',
  'js/careold.js',
];

let loaded;
function loadScript(path) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = templateAssets + path;
    script.onload = resolve;
    script.onerror = reject;
    document.body.append(script);
  });
}

export default function TemplateRuntime() {
  useEffect(() => {
    const finish = () => {
      window.setTimeout(() => {
        const loader = document.querySelector('.careold-site .preloader');
        if (loader) loader.hidden = true;
      }, 500);
    };
    // Public navigation uses document links, so the original jQuery DOM mutations are
    // initialised once per page and never receive a React reconciliation pass.
    loaded ||= scripts.reduce((previous, script) => previous.then(() => loadScript(script)), Promise.resolve());
    loaded.then(finish, () => { document.body.classList.add('careold-script-unavailable'); finish(); });
    const fallback = setTimeout(finish, 2500);
    const dismiss = (event) => {
      if (event.key !== 'Escape') return;
      document.querySelector('.mobile-nav__wrapper.expanded .mobile-nav__close')?.click();
      document.querySelector('.search-popup.active .search-popup__overlay')?.click();
    };
    document.addEventListener('keydown', dismiss);
    return () => {
      clearTimeout(fallback);
      document.removeEventListener('keydown', dismiss);
    };
  }, []);
  return null;
}
