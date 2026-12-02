(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  const introActive = document.documentElement.classList.contains('intro-active');

  const targets = Array.from(document.querySelectorAll(
    '.hero h1, .page-hero h1, .section-title, .cta h2, .quote-block blockquote'
  ));
  if (!targets.length) return;

  const splitWords = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => node.nodeValue && node.nodeValue.trim()
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.append(part);
          return;
        }
        const word = document.createElement('span');
        word.className = 'tr-word';
        const inner = document.createElement('span');
        inner.className = 'tr-word-in';
        inner.textContent = part;
        word.append(inner);
        frag.append(word);
      });
      node.parentNode.replaceChild(frag, node);
    });
  };

  targets.forEach((el) => {
    const label = el.textContent.trim();
    if (!label) return;
    splitWords(el);
    el.setAttribute('data-tr', '');
    el.querySelectorAll('.tr-word-in').forEach((word, i) => {
      word.style.setProperty('--i', String(Math.min(i, 9)));
    });
    if (el.closest('.hero, .page-hero')) {
      el.style.setProperty('--tr-delay', introActive ? '1060ms' : '160ms');
    }
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('tr-in', entry.isIntersecting);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

  targets.forEach((el) => {
    if (el.hasAttribute('data-tr')) io.observe(el);
  });

  document.documentElement.classList.add('tr-ready');
})();
