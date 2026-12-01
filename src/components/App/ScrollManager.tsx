import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const id = hash.replace('#', '');
    let observer: MutationObserver | null = null;

    const scrollToElementWithOffset = (el: HTMLElement, offset = 100) => {
      const y = el.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    };

    const tryScroll = () => {
      const el = document.getElementById(id);
      if (el) {
        scrollToElementWithOffset(el);
        if (observer) observer.disconnect();
      }
    };

    // Try immediately
    tryScroll();

    // If not found, observe DOM changes
    if (!document.getElementById(id)) {
      observer = new MutationObserver(tryScroll);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    return () => {
      if (observer) observer.disconnect();
    };
  }, [pathname, hash]);

  return null;
}
