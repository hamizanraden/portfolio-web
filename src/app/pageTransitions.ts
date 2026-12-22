import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function nativeScene() {
  return (
    matchMedia('(pointer: coarse)').matches &&
    typeof ViewTimeline !== 'undefined' &&
    'rangeStart' in Animation.prototype &&
    CSS.supports('animation-range: contain 0px contain 1px')
  )
}

export { gsap, ScrollTrigger }

export function usePageTransitions() {
  useLayoutEffect(() => {
    // The sections stay mounted so their scroll positions never shift.
    const decorations = document.querySelectorAll(
      '.hero, .blend-field, .project-sky, .work-fan, .contact-seal, .hero-atmosphere, .halo',
    )
    const visibility = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.toggleAttribute('data-offscreen', !entry.isIntersecting)
      }
    })
    decorations.forEach((element) => visibility.observe(element))
    const media = gsap.matchMedia()
    media.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        compact: '(max-width: 960px)',
      },
      ({ conditions }) => {
        if (!conditions?.motion) return
        if (
          nativeScene() &&
          CSS.supports('animation-timeline: view()') &&
          CSS.supports('animation-range: exit-crossing 0% exit-crossing 100%')
        ) {
          const timeline = new ViewTimeline({ subject: document.getElementById('projects')! })
          const fade = document.querySelector('.about-page')!.animate(
            [
              { opacity: 1, transform: 'translateY(0)' },
              { opacity: 0, transform: 'translateY(-28px)' },
            ],
            {
              timeline,
              rangeStart: 'entry 55%',
              rangeEnd: 'entry 100%',
              fill: 'forwards',
              easing: 'cubic-bezier(.333333,0,.666667,.333333)',
            },
          )
          const drift = document
            .querySelector('.project-bridge .hero-dust')!
            .animate(
              { translate: ['0 6%', '0 -6%'] },
              { timeline, rangeStart: 'entry 0%', rangeEnd: 'entry 100%', fill: 'both' },
            )
          return () => {
            fade.cancel()
            drift.cancel()
          }
        }
        gsap.registerPlugin(ScrollTrigger)
        const compact = conditions.compact
        if (
          !CSS.supports(
            '(view-timeline-name: --hero) and (animation-range: exit-crossing 0% exit-crossing 100%)',
          )
        ) {
          const hero = gsap.timeline({
            defaults: { ease: 'none', duration: 1 },
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.28 },
          })
          hero
            .to('.hero-atmosphere', { yPercent: 16, scale: 1.12 }, 0)
            .to('.hero .profile', { y: compact ? 14 : 52, opacity: 0.15 }, 0)
            .to(
              '#stage',
              { y: compact ? 16 : 80, scale: compact ? 1 : 1.055, opacity: 0, duration: 0.55 },
              0.45,
            )
        }

        // Only one animation system should own the entry transforms.
        if (!CSS.supports('(animation-timeline: view()) and (animation-range: 0% 60svh)')) {
          gsap.from('.keychain', {
            y: 46,
            scale: 0.94,
            opacity: 0.15,
            ease: 'power2.out',
            scrollTrigger: { trigger: '#profile', start: 'top bottom', end: 'top 32%', scrub: 0.24 },
          })
          gsap.from('.about-copy > *', {
            y: 36,
            opacity: 0,
            stagger: 0.075,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: { trigger: '.about-copy', start: 'top 97%', end: 'top 28%', scrub: 0.2 },
          })
        }
        gsap.to('.about-page', {
          opacity: 0,
          y: -28,
          ease: 'power1.in',
          scrollTrigger: { trigger: '#projects', start: 'top 45%', end: 'top top', scrub: 0.2 },
        })
        gsap.fromTo(
          '.project-bridge .hero-dust',
          { '--drift': '6%' },
          {
            '--drift': '-6%',
            ease: 'none',
            scrollTrigger: { trigger: '#projects', start: 'top bottom', end: 'top top', scrub: 0.3 },
          },
        )
      },
    )
    return () => {
      visibility.disconnect()
      decorations.forEach((element) => element.removeAttribute('data-offscreen'))
      media.revert()
    }
  }, [])
}
