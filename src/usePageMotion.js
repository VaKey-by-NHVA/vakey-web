import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function usePageMotion(scope) {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const select = gsap.utils.selector(scope);
      const intro = gsap.timeline({
        defaults: { duration: 0.65, ease: 'power2.out' },
      });

      // Keep links visible and focusable throughout the entrance.
      intro.from('.hero-copy > :not(.button)', {
        y: 18, opacity: 0.25, stagger: 0.08, clearProps: 'transform,opacity',
      })
        .from('.art .character', {
          y: 24, scale: 0.92, opacity: 0.25,
          transformOrigin: '50% 85%', stagger: 0.12,
          ease: 'back.out(1.3)', clearProps: 'transform,opacity',
        }, 0.15)
        .from('.floating-key', {
          y: 16, opacity: 0.25, stagger: 0.1,
          clearProps: 'transform,opacity',
        }, 0.3)
        .from('.underlined svg', {
          scaleX: 0, transformOrigin: 'left center',
          duration: 0.7, clearProps: 'transform',
        }, 0.4)
        .to('.art .character', {
          y: -7, duration: 0.65, repeat: 1, yoyo: true,
          stagger: 0.08, ease: 'sine.inOut', clearProps: 'transform',
        }, 1);

      const reveals = select(
        '.preview-intro, .editor, .section-heading, .feature-card, .setup > div, .steps li, .download-section',
      ).map((element) => {
        const tween = gsap.from(element, {
          // Keep preview controls stationary when scrolling to click them.
          y: element.matches('.editor') ? 0 : 22,
          opacity: 0.35, duration: 0.65, ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: element, start: 'clamp(top 90%)', once: true,
          },
        });
        // Keyboard navigation must never wait for a scroll animation.
        const revealOnFocus = () => tween.progress(1);
        element.addEventListener('focusin', revealOnFocus);
        return () => element.removeEventListener('focusin', revealOnFocus);
      });

      gsap.from('.closing-star', {
        rotation: -25, scale: 0.75, duration: 0.9, ease: 'back.out(1.4)',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: select('.download-section')[0], start: 'clamp(top 85%)', once: true,
        },
      });

      // Font loading can change section positions; avoid refreshing after unmount.
      let active = true;
      document.fonts.ready.then(() => {
        if (active) ScrollTrigger.refresh();
      });
      return () => {
        active = false;
        reveals.forEach((removeListener) => removeListener());
      };
    });
    return () => media.revert();
  }, { scope });
}

export function usePreviewMotion(scope, language) {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('#typing-preview', {
        y: 5, opacity: 0.55, duration: 0.25, ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    });
    return () => media.revert();
  }, { scope, dependencies: [language], revertOnUpdate: true });
}
