"use client";

import { useEffect } from "react";

export function MotionController() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      document.documentElement.classList.add("reduced-motion");
      return;
    }

    let disposed = false;
    let cleanup = () => {};

    async function setupMotion() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);

      if (disposed) return;

      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        gsap.to(".hero-title .line span", {
          y: 0,
          duration: 1.08,
          ease: "power4.out",
          stagger: 0.105,
          delay: 0.12,
        });

        gsap.from(".nav", {
          y: -40,
          opacity: 0,
          duration: 0.78,
          ease: "power3.out",
          delay: 0.28,
        });

        // Animate yPercent so pointer parallax on y never overwrites the float tween.
        gsap.to(".floaty", {
          yPercent: -4,
          rotation: 1.15,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to(".orb", {
          x: "54vw",
          y: "32vh",
          duration: 12,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to(".marquee-track", {
          xPercent: -50,
          ease: "none",
          scrollTrigger: {
            trigger: ".marquee",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });

        gsap.utils.toArray<HTMLElement>(".reveal").forEach((element) => {
          const stickyHost = element.closest<HTMLElement>(".section-heading");
          const trigger = stickyHost
            ? (stickyHost.closest<HTMLElement>(".section") ?? element)
            : element;

          gsap.to(element, {
            opacity: 1,
            y: 0,
            duration: 0.86,
            ease: "power3.out",
            scrollTrigger: {
              trigger,
              start: "top 90%",
              once: true,
            },
          });
        });

        gsap.to(".progress-bar", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.2,
          },
        });

        ScrollTrigger.refresh();
      });

      const portrait = document.querySelector<HTMLElement>(".v3-portrait");
      const moveX = portrait
        ? gsap.quickTo(portrait, "x", { duration: 0.7, ease: "power3.out" })
        : null;
      const moveY = portrait
        ? gsap.quickTo(portrait, "y", { duration: 0.7, ease: "power3.out" })
        : null;

      const onPointerMove = (event: PointerEvent) => {
        if (!moveX || !moveY) return;
        moveX((event.clientX / window.innerWidth - 0.5) * 16);
        moveY((event.clientY / window.innerHeight - 0.5) * 16);
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      cleanup = () => {
        window.removeEventListener("pointermove", onPointerMove);
        context.revert();
      };
    }

    void setupMotion().catch(() => {
      if (!disposed) {
        document.documentElement.classList.add("reduced-motion");
      }
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return null;
}
