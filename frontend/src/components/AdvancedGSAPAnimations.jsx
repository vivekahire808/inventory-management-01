import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function AdvancedGSAPAnimations({ children }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Stagger cards on scroll
    const cards = container.querySelectorAll('[data-gsap-card]');
    cards.forEach((card, idx) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          end: 'top 20%',
          toggleActions: 'play none none reverse',
        },
        opacity: 0,
        y: 60,
        rotationX: 10,
        duration: 0.8,
        delay: idx * 0.1,
        ease: 'back.out',
      });
    });

    // 2. Counter animation for metrics
    const counters = container.querySelectorAll('[data-gsap-counter]');
    counters.forEach((counter) => {
      const finalValue = parseInt(counter.getAttribute('data-gsap-counter'));
      const suffix = counter.getAttribute('data-gsap-suffix') || '';
      
      gsap.from(counter, {
        scrollTrigger: {
          trigger: counter,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
        textContent: 0,
        duration: 2.5,
        ease: 'power2.out',
        snap: { textContent: 1 },
        onUpdate: function () {
          const current = Math.floor(this.targets()[0].textContent);
          counter.textContent = current.toLocaleString() + suffix;
        },
      });
    });

    // 3. Progress bars animation
    const progressBars = container.querySelectorAll('[data-gsap-progress]');
    progressBars.forEach((bar) => {
      const targetWidth = bar.getAttribute('data-gsap-progress');
      gsap.from(bar, {
        scrollTrigger: {
          trigger: bar,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
        width: 0,
        duration: 1.5,
        ease: 'power2.out',
      });
    });

    // 4. Parallax effect for backgrounds
    const parallaxElements = container.querySelectorAll('[data-gsap-parallax]');
    parallaxElements.forEach((el) => {
      const speed = parseFloat(el.getAttribute('data-gsap-parallax')) || 0.5;
      gsap.to(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
        y: () => window.innerHeight * speed,
        ease: 'none',
      });
    });

    // 5. Stagger list items
    const listItems = container.querySelectorAll('[data-gsap-list-item]');
    gsap.from(listItems, {
      scrollTrigger: {
        trigger: container,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
      opacity: 0,
      x: -40,
      duration: 0.6,
      stagger: 0.08,
      ease: 'power2.out',
    });

    // 6. Fade in up animation
    const fadeElements = container.querySelectorAll('[data-gsap-fade]');
    fadeElements.forEach((el) => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: 'power2.out',
      });
    });

    // 7. Scale in animation
    const scaleElements = container.querySelectorAll('[data-gsap-scale]');
    scaleElements.forEach((el) => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
        opacity: 0,
        scale: 0.8,
        duration: 0.6,
        ease: 'back.out',
      });
    });

    // 8. Slide in from right
    const slideRightElements = container.querySelectorAll('[data-gsap-slide-right]');
    slideRightElements.forEach((el) => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
        opacity: 0,
        x: 50,
        duration: 0.7,
        ease: 'power2.out',
      });
    });

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return <div ref={containerRef}>{children}</div>;
}

// Hook for simple GSAP animations
export const useGSAP = (ref, animationConfig = {}) => {
  useEffect(() => {
    if (!ref.current) return;

    const {
      type = 'fadeInUp',
      duration = 0.8,
      delay = 0,
      ease = 'power2.out',
    } = animationConfig;

    const animations = {
      fadeInUp: { opacity: [0, 1], y: [50, 0] },
      fadeInLeft: { opacity: [0, 1], x: [-50, 0] },
      fadeInRight: { opacity: [0, 1], x: [50, 0] },
      slideIn: { opacity: [0, 1], x: [-100, 0] },
      scaleIn: { opacity: [0, 1], scale: [0.8, 1] },
      bounceIn: { opacity: [0, 1], scale: [0.3, 1], ease: 'back.out' },
    };

    const config = animations[type] || animations.fadeInUp;
    gsap.from(ref.current, {
      ...config,
      duration,
      delay,
      ease,
    });
  }, [ref, animationConfig]);
};

// Magnetic button effect
export const useMagneticButton = (ref, strength = 0.3) => {
  useEffect(() => {
    if (!ref.current) return;

    const element = ref.current;
    
    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      const { left, top, width, height } = element.getBoundingClientRect();
      
      const centerX = left + width / 2;
      const centerY = top + height / 2;
      
      const deltaX = (clientX - centerX) * strength;
      const deltaY = (clientY - centerY) * strength;
      
      gsap.to(element, {
        x: deltaX,
        y: deltaY,
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(element, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out',
      });
    };

    element.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [ref, strength]);
};

// Text reveal animation
export const useTextReveal = (ref, text) => {
  useEffect(() => {
    if (!ref.current || !text) return;

    const chars = text.split('');
    ref.current.innerHTML = chars.map(char => 
      char === ' ' ? ' ' : `<span class="inline-block">${char}</span>`
    ).join('');

    const spans = ref.current.querySelectorAll('span');
    gsap.from(spans, {
      opacity: 0,
      y: 20,
      rotationX: -90,
      stagger: 0.03,
      duration: 0.6,
      ease: 'back.out',
    });
  }, [ref, text]);
};

// Smooth scroll to section
export const scrollToSection = (sectionId) => {
  const element = document.getElementById(sectionId);
  if (element) {
    gsap.to(window, {
      duration: 1,
      scrollTo: { y: element, offsetY: 50 },
      ease: 'power2.inOut',
    });
  }
};

// Page transition
export const pageTransition = (direction = 'forward') => {
  const tl = gsap.timeline();
  
  tl.to('.page-content', {
    opacity: 0,
    x: direction === 'forward' ? -50 : 50,
    duration: 0.3,
    ease: 'power2.in',
  })
  .set('.page-content', { display: 'none' })
  .set('.page-content', { display: 'block' })
  .to('.page-content', {
    opacity: 1,
    x: 0,
    duration: 0.5,
    ease: 'power2.out',
  });

  return tl;
};
