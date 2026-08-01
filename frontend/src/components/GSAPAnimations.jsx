import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function GSAPAnimations() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Animate cards on scroll
    const cards = container.querySelectorAll('[data-gsap-card]');
    cards.forEach((card, idx) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 80%',
          end: 'top 20%',
          toggleActions: 'play none none reverse',
        },
        opacity: 0,
        y: 50,
        rotation: 5,
        duration: 0.8,
        delay: idx * 0.1,
        ease: 'back.out',
      });
    });

    // Animate metrics counter
    const metrics = container.querySelectorAll('[data-gsap-counter]');
    metrics.forEach((metric) => {
      const finalValue = parseInt(metric.getAttribute('data-gsap-counter'));
      gsap.from(metric, {
        scrollTrigger: {
          trigger: metric,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
        textContent: 0,
        duration: 2,
        ease: 'power2.out',
        snap: { textContent: 1 },
        onUpdate: function () {
          metric.textContent = Math.floor(this.targets()[0].textContent);
        },
      });
    });

    // Animate progress bars
    const progressBars = container.querySelectorAll('[data-gsap-progress]');
    progressBars.forEach((bar) => {
      const maxValue = parseFloat(bar.getAttribute('data-gsap-progress'));
      gsap.from(bar, {
        scrollTrigger: {
          trigger: bar,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
        width: 0,
        duration: 1.5,
        ease: 'power2.out',
      });
    });

    // Stagger list items
    const listItems = container.querySelectorAll('[data-gsap-list-item]');
    gsap.from(listItems, {
      scrollTrigger: {
        trigger: container,
        start: 'top 80%',
        toggleActions: 'play none none reverse',
      },
      opacity: 0,
      x: -30,
      duration: 0.6,
      stagger: 0.1,
      ease: 'power2.out',
    });

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return <div ref={containerRef}><slot /></div>;
}

// Utility function to add GSAP animations to elements
export const useGSAPAnimation = (ref, animation = 'fadeInUp') => {
  useEffect(() => {
    if (!ref.current) return;

    const animations = {
      fadeInUp: {
        opacity: [0, 1],
        y: [50, 0],
        duration: 0.8,
        ease: 'power2.out',
      },
      fadeInLeft: {
        opacity: [0, 1],
        x: [-50, 0],
        duration: 0.8,
        ease: 'power2.out',
      },
      slideIn: {
        opacity: [0, 1],
        x: [-100, 0],
        duration: 1,
        ease: 'back.out',
      },
      pulse: {
        scale: [1, 1.05, 1],
        duration: 1,
        repeat: -1,
        ease: 'sine.inOut',
      },
      bounce: {
        y: [0, -10, 0],
        duration: 0.6,
        repeat: -1,
        ease: 'power1.inOut',
      },
    };

    const config = animations[animation] || animations.fadeInUp;
    gsap.to(ref.current, config);
  }, [animation]);
};

// Hover animation helper
export const useHoverAnimation = (ref, scale = 1.05) => {
  useEffect(() => {
    if (!ref.current) return;

    const element = ref.current;
    const tl = gsap.timeline({ paused: true });

    tl.to(element, {
      scale,
      duration: 0.3,
      ease: 'power2.out',
    });

    element.addEventListener('mouseenter', () => tl.play());
    element.addEventListener('mouseleave', () => tl.reverse());

    return () => {
      element.removeEventListener('mouseenter', () => tl.play());
      element.removeEventListener('mouseleave', () => tl.reverse());
    };
  }, [scale]);
};

// Text animation helper
export const useTextAnimation = (ref, text) => {
  useEffect(() => {
    if (!ref.current) return;

    gsap.to(ref.current, {
      duration: 0.5,
      text,
      snap: { text: 1 },
      ease: 'none',
    });
  }, [text]);
};
