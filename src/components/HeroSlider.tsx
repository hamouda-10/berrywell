import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES, HeroSlide, formatEgp } from '../data/storeData';

interface HeroSliderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onAddHeroBowl: (slide: HeroSlide, quantity: number) => void;
  onActiveColorChange?: (color: string) => void;
}

const SHEET_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_020356_0c1f1f62-b6fd-48a1-9a0b-ac9d3fa08718.png&w=2600&q=85';

function makeDecay(k: number, T: number) {
  const eT = Math.exp(-k * T);
  const denom = 1 - eT;
  return (t: number) => {
    if (t <= 0) return 1;
    if (t >= T) return 0;
    return (Math.exp(-k * t) - eT) / denom;
  };
}

function sampleFrames(durationMs: number, compute: (tSec: number, p: number) => Keyframe): Keyframe[] {
  const stepMs = 20;
  const frames: Keyframe[] = [];
  const totalSec = durationMs / 1000;
  for (let ms = 0; ms < durationMs; ms += stepMs) {
    const p = ms / durationMs;
    frames.push({ ...compute(ms / 1000, p), offset: p });
  }
  frames.push({ ...compute(totalSec, 1), offset: 1 });
  return frames;
}

function fadeInEl(el: HTMLElement | null, delay: number, duration: number, yPx: number) {
  if (!el) return;
  el.animate(
    [
      { opacity: 0, transform: `translateY(${yPx}px)` },
      { opacity: 1, transform: 'none' },
    ],
    {
      delay,
      duration,
      easing: 'cubic-bezier(.2,.75,.25,1)',
      fill: 'both',
    }
  );
}

export const HeroSlider: React.FC<HeroSliderProps> = ({
  cartCount,
  onOpenCart,
  onOpenAccount,
  onAddHeroBowl,
  onActiveColorChange,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [qty, setQty] = useState<number>(1);
  const [preGuard, setPreGuard] = useState<boolean>(true);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const bgARef = useRef<HTMLDivElement | null>(null);
  const bgBRef = useRef<HTMLDivElement | null>(null);
  const bloomRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLAnchorElement | null>(null);
  const w1Ref = useRef<HTMLDivElement | null>(null);
  const w2Ref = useRef<HTMLDivElement | null>(null);
  const paraRef = useRef<HTMLParagraphElement | null>(null);
  const navRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const iconRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const infoRefs = useRef<(HTMLElement | null)[]>([]);
  const buyRefs = useRef<(HTMLElement | null)[]>([]);

  const smallBowlRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bigBowlRefs = useRef<(HTMLDivElement | null)[]>([]);

  const currentSlideRef = useRef<number>(0);
  const activeAnimsRef = useRef<Animation[]>([]);
  const colorTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const autoplayTimerRef = useRef<number | null>(null);
  const isTransitioningRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const reducedMotionRef = useRef<boolean>(false);

  const getFrameUnit = useCallback(() => {
    const frame = frameRef.current;
    if (!frame) return 1;
    const w = frame.getBoundingClientRect().width;
    return w > 0 ? w / 1440 : 1;
  }, []);

  const setRootSlideTokens = useCallback(
    (slide: HeroSlide) => {
      document.documentElement.style.setProperty('--c', slide.color);
      document.documentElement.style.setProperty('--accent', slide.accent);
      onActiveColorChange?.(slide.color);
    },
    [onActiveColorChange]
  );

  const clearAutoplay = useCallback(() => {
    if (autoplayTimerRef.current !== null) {
      window.clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
  }, []);

  const finishActiveTransition = useCallback(() => {
    if (colorTimerRef.current !== null) {
      window.clearTimeout(colorTimerRef.current);
      colorTimerRef.current = null;
    }
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }

    activeAnimsRef.current.forEach((anim) => {
      try {
        anim.cancel();
      } catch {
        // ignore
      }
    });
    activeAnimsRef.current = [];

    const idx = currentSlideRef.current;
    const slide = HERO_SLIDES[idx];
    if (bgARef.current) {
      bgARef.current.style.setProperty('--bc', slide.color);
    }
    if (bgBRef.current) {
      bgBRef.current.style.opacity = '0';
    }
    setRootSlideTokens(slide);
    setActiveIndex(idx);

    HERO_SLIDES.forEach((_, i) => {
      const sb = smallBowlRefs.current[i];
      const bb = bigBowlRefs.current[i];
      if (sb) sb.classList.toggle('on', i === idx);
      if (bb) bb.classList.toggle('on', i === idx);
    });

    isTransitioningRef.current = false;
  }, [setRootSlideTokens]);

  const go = useCallback(
    (dir: 1 | -1, targetIdx?: number) => {
      clearAutoplay();
      if (isTransitioningRef.current) {
        finishActiveTransition();
      }

      const prevIdx = currentSlideRef.current;
      const nextIdx =
        typeof targetIdx === 'number'
          ? targetIdx
          : (prevIdx + dir + HERO_SLIDES.length) % HERO_SLIDES.length;

      if (nextIdx === prevIdx) return;

      const effectiveDir: 1 | -1 =
        typeof targetIdx === 'number'
          ? (nextIdx > prevIdx || (prevIdx === HERO_SLIDES.length - 1 && nextIdx === 0) ? 1 : -1)
          : dir;

      currentSlideRef.current = nextIdx;
      const nextSlide = HERO_SLIDES[nextIdx];

      if (reducedMotionRef.current) {
        finishActiveTransition();
        return;
      }

      isTransitioningRef.current = true;
      const f = getFrameUnit();
      const vh = window.innerHeight || 900;

      const oldSmall = smallBowlRefs.current[prevIdx];
      const oldBig = bigBowlRefs.current[prevIdx];
      const newSmall = smallBowlRefs.current[nextIdx];
      const newBig = bigBowlRefs.current[nextIdx];

      const anims: Animation[] = [];

      // 1. Old pair leaves (280ms; big starts 15ms later)
      const animateExit = (
        el: HTMLDivElement | null,
        delay: number,
        sidePx: number,
        restDeg: number,
        tiltDeg: number
      ) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const outY = effectiveDir === 1 ? -(rect.bottom + 40) : vh - rect.top + 40;
        const frames = sampleFrames(280, (_, p) => {
          const q = Math.pow(p, 1.5);
          const tx = sidePx * q;
          const ty = outY * q;
          const rot = restDeg + tiltDeg * p;
          return { transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)` };
        });
        const a = el.animate(frames, { delay, duration: 280, easing: 'linear', fill: 'both' });
        anims.push(a);
      };

      animateExit(oldSmall, 0, -50, -8, -8);
      animateExit(oldBig, 15, 15, -12, 10);

      // 2. New pair arrives (750ms, decay(7.5, 0.75))
      const eCurve = makeDecay(7.5, 0.75);
      const animateEnter = (
        el: HTMLDivElement | null,
        delay: number,
        startXUnits: number,
        restDeg: number,
        tiltDeltaDeg: number
      ) => {
        if (!el) return;
        el.classList.add('on');
        const rect = el.getBoundingClientRect();
        const startY = effectiveDir === 1 ? vh - rect.top + 32 : -(rect.bottom + 32);
        const startX = startXUnits * f;
        const frames = sampleFrames(750, (tSec) => {
          const e = eCurve(tSec);
          const tx = startX * e;
          const ty = startY * e;
          const rot = restDeg + tiltDeltaDeg * e;
          return { transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)` };
        });
        const a = el.animate(frames, { delay, duration: 750, easing: 'linear', fill: 'both' });
        anims.push(a);
      };

      animateEnter(newSmall, 120, 53, -8, 6);
      animateEnter(newBig, 150, -25, -12, -8);

      // 3. Background crossfade at 470ms over 230ms
      if (bgBRef.current) {
        bgBRef.current.style.setProperty('--bc', nextSlide.color);
        const bgAnim = bgBRef.current.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: 470,
          duration: 230,
          easing: 'ease-in-out',
          fill: 'both',
        });
        anims.push(bgAnim);
      }

      activeAnimsRef.current = anims;

      colorTimerRef.current = window.setTimeout(() => {
        setRootSlideTokens(nextSlide);
        setActiveIndex(nextIdx);
      }, 470);

      finishTimerRef.current = window.setTimeout(() => {
        if (bgARef.current) {
          bgARef.current.style.setProperty('--bc', nextSlide.color);
        }
        anims.forEach((a) => {
          try {
            a.cancel();
          } catch {
            // ignore
          }
        });
        activeAnimsRef.current = [];
        if (bgBRef.current) {
          bgBRef.current.style.opacity = '0';
        }
        if (oldSmall) oldSmall.classList.remove('on');
        if (oldBig) oldBig.classList.remove('on');
        isTransitioningRef.current = false;

        if (!reducedMotionRef.current && !document.hidden) {
          autoplayTimerRef.current = window.setTimeout(() => {
            go(1);
          }, 2600);
        }
      }, 980);
    },
    [clearAutoplay, finishActiveTransition, getFrameUnit, setRootSlideTokens]
  );

  // Schedule autoplay helper
  const scheduleAutoplay = useCallback(
    (delayMs: number) => {
      clearAutoplay();
      if (reducedMotionRef.current || document.hidden) return;
      autoplayTimerRef.current = window.setTimeout(() => {
        go(1);
      }, delayMs);
    },
    [clearAutoplay, go]
  );

  // Initial load sequence (§8)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;

    setRootSlideTokens(HERO_SLIDES[0]);
    if (bgARef.current) bgARef.current.style.setProperty('--bc', HERO_SLIDES[0].color);
    if (bgBRef.current) bgBRef.current.style.opacity = '0';

    let started = false;
    let failsafeTimer: number | null = null;
    let preFailsafeTimer: number | null = null;

    const runLoadSequence = () => {
      if (started) return;
      started = true;
      if (failsafeTimer !== null) window.clearTimeout(failsafeTimer);
      if (preFailsafeTimer !== null) window.clearTimeout(preFailsafeTimer);

      setPreGuard(false);

      if (reducedMotionRef.current) {
        return;
      }

      const f = getFrameUnit();
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;

      // Bloom disc
      if (bloomRef.current) {
        bloomRef.current.animate(
          [
            { opacity: 1, transform: 'scale(1.06)' },
            { opacity: 0, transform: 'scale(0.86)' },
          ],
          {
            delay: 0,
            duration: 260,
            easing: 'cubic-bezier(.3,.6,.3,1)',
            fill: 'both',
          }
        );
      }

      // Logo
      if (logoRef.current) {
        logoRef.current.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: 167,
          duration: 300,
          easing: 'ease-out',
          fill: 'both',
        });
      }

      // Nav links
      navRefs.current.forEach((el, i) => {
        fadeInEl(el, 233 + 67 * i, 350, 6);
      });

      // Word half 1 ("بيري") — glides in from RIGHT edge (RTL primary)
      const wordDecay = makeDecay(5.5, 1.0);
      if (w1Ref.current) {
        const r = w1Ref.current.getBoundingClientRect();
        const startX = vw - r.left + 8;
        const frames = sampleFrames(1000, (tSec) => ({
          transform: `translateX(${(startX * wordDecay(tSec)).toFixed(1)}px)`,
          opacity: tSec === 0 ? 0.6 : 1,
        }));
        w1Ref.current.animate(frames, { delay: 233, duration: 1000, easing: 'linear', fill: 'both' });
      }

      // Word half 2 ("بول") — glides in from LEFT edge
      if (w2Ref.current) {
        const r = w2Ref.current.getBoundingClientRect();
        const startX = -(r.right + 8);
        const frames = sampleFrames(1000, (tSec) => ({
          transform: `translateX(${(startX * wordDecay(tSec)).toFixed(1)}px)`,
          opacity: tSec === 0 ? 0.6 : 1,
        }));
        w2Ref.current.animate(frames, { delay: 300, duration: 1000, easing: 'linear', fill: 'both' });
      }

      // Bowls rising independently from below viewport
      const slowCurve = makeDecay(4.6, 0.9);
      const animateInitialBowl = (
        el: HTMLDivElement | null,
        delay: number,
        LUnits: number,
        startXUnits: number,
        restDeg: number,
        rotDeltaDeg: number
      ) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const y0 = vh - rect.top + 10;
        const L = LUnits * f;
        const startX = startXUnits * f;
        const frames = sampleFrames(900, (tSec) => {
          const slow = slowCurve(tSec);
          const y = (y0 - L) * Math.exp(-14 * tSec) + L * slow;
          const x = startX * slow;
          const rot = restDeg + rotDeltaDeg * slow;
          return {
            transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`,
          };
        });
        el.animate(frames, { delay, duration: 900, easing: 'linear', fill: 'both' });
      };

      animateInitialBowl(smallBowlRefs.current[0], 400, 160, 53, -8, 6);
      animateInitialBowl(bigBowlRefs.current[0], 430, 60, -25, -12, -8);

      // Paragraph
      fadeInEl(paraRef.current, 567, 420, 8);

      // Icons
      iconRefs.current.forEach((el, i) => {
        fadeInEl(el, 700 + 67 * i, 320, 6);
      });

      // Product info children (back+name, spec, traits)
      fadeInEl(infoRefs.current[0], 733, 420, 14);
      fadeInEl(infoRefs.current[1], 867, 420, 14);
      fadeInEl(infoRefs.current[2], 967, 420, 14);

      // Price row children (price, stepper, CTA)
      fadeInEl(buyRefs.current[0], 933, 420, 14);
      fadeInEl(buyRefs.current[1], 1033, 420, 14);
      fadeInEl(buyRefs.current[2], 1100, 420, 14);

      scheduleAutoplay(3400);
    };

    const img = new Image();
    img.src = SHEET_URL;
    const imgPromise =
      typeof img.decode === 'function'
        ? img.decode().catch(() => undefined)
        : new Promise<void>((res) => {
            img.onload = () => res();
            img.onerror = () => res();
          });

    const fontsPromise = document.fonts ? document.fonts.ready.catch(() => undefined) : Promise.resolve();

    Promise.all([fontsPromise, imgPromise]).then(() => {
      requestAnimationFrame(() => runLoadSequence());
    });

    failsafeTimer = window.setTimeout(runLoadSequence, 2500);
    preFailsafeTimer = window.setTimeout(() => setPreGuard(false), 5000);

    const handleVisibility = () => {
      if (document.hidden) {
        clearAutoplay();
      } else if (!reducedMotionRef.current) {
        scheduleAutoplay(2400);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (failsafeTimer !== null) window.clearTimeout(failsafeTimer);
      if (preFailsafeTimer !== null) window.clearTimeout(preFailsafeTimer);
      clearAutoplay();
      if (colorTimerRef.current !== null) window.clearTimeout(colorTimerRef.current);
      if (finishTimerRef.current !== null) window.clearTimeout(finishTimerRef.current);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [clearAutoplay, getFrameUnit, scheduleAutoplay, setRootSlideTokens]);

  // Pointer drag / swipe interaction on hero stage (§10)
  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('a, button')) return;
    clearAutoplay();
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragStartRef.current = null;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absX > 40 && absX >= absY) {
      // Horizontal swipe changes slide cleanly without fighting vertical scroll
      go(dx < 0 ? 1 : -1);
    } else if (absY > 65 && absY > absX && window.scrollY < 10) {
      go(dy < 0 ? 1 : -1);
    } else {
      scheduleAutoplay(2600);
    }
  };

  const activeSlide = HERO_SLIDES[activeIndex];

  const handleBuyClick = () => {
    onAddHeroBowl(activeSlide, qty);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const navItems = [
    { href: '#home', label: 'الرئيسية' },
    { href: '#bowls', label: 'الأطباق' },
    { href: '#build', label: 'اصنع طبقك' },
    { href: '#story', label: 'قصتنا' },
    { href: '#visit', label: 'فروعنا' },
  ];

  return (
    <section
      id="home"
      ref={heroRef}
      className={`bw-hero ${preGuard ? 'pre' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      aria-label="عرض أطباق سموذي بيري ويل"
    >
      {/* Background Layer A & Layer B (crossfade) */}
      <div ref={bgARef} className="bw-bg" style={{ '--bc': HERO_SLIDES[0].color } as React.CSSProperties} />
      <div
        ref={bgBRef}
        className="bw-bg"
        style={{ '--bc': HERO_SLIDES[0].color, opacity: 0 } as React.CSSProperties}
      />

      {/* Arabic Ruq'ah Sun-Ray Logo */}
      <a
        ref={logoRef}
        href="#home"
        className="bw-logo focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4 rounded-md"
        aria-label="بيري ويل الصفحة الرئيسية"
      >
        <svg viewBox="0 0 185 86" className="w-full h-full overflow-visible" aria-hidden="true">
          {/* Seven white sun-ray strokes framing the Ruq'ah wordmark */}
          <g stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M162 20 L170 13" />
            <path d="M145 12 L147 3" />
            <path d="M124 11 L120 2" />
            <path d="M104 16 L96 9" />
            <path d="M72 74 L79 81" />
            <path d="M52 72 L49 81" />
            <path d="M32 66 L24 72" />
          </g>
          <text
            x="92"
            y="57"
            textAnchor="middle"
            fill="#FFFFFF"
            transform="rotate(-4 92 48)"
            style={{
              fontFamily: '"Aref Ruqaa", serif',
              fontSize: '42px',
              fontWeight: 700,
            }}
          >
            بيري ويل
          </text>
        </svg>
      </a>

      {/* Navigation Links (Top Bar Zone 2) */}
      <nav className="bw-links" aria-label="التنقل الرئيسي">
        {navItems.map((item, i) => (
          <a
            key={item.href}
            ref={(el) => {
              navRefs.current[i] = el;
            }}
            href={item.href}
            className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4 rounded"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Account & Cart Icons (Top Bar Zone 3) */}
      <div className="bw-icons">
        <button
          ref={(el) => {
            iconRefs.current[0] = el;
          }}
          type="button"
          onClick={onOpenAccount}
          className="bw-ic user focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          aria-label="حسابي وطلباتي"
        >
          <svg viewBox="0 0 24 24" className="w-[44%] h-[44%]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" />
          </svg>
        </button>

        <button
          ref={(el) => {
            iconRefs.current[1] = el;
          }}
          type="button"
          onClick={onOpenCart}
          className="bw-ic cart focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          aria-label={`سلة التسوق، ${cartCount} منتجات`}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-[44%] h-[44%]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3.5 9h17l-1.6 10.2a1.5 1.5 0 0 1-1.5 1.3H6.6a1.5 1.5 0 0 1-1.5-1.3z" />
            <path d="M8 9l2.5-5M16 9l-2.5-5M9 13v4M12 13v4M15 13v4" />
          </svg>
          {cartCount > 0 && <span className="bw-ic-badge tabular-nums">{cartCount}</span>}
        </button>
      </div>

      {/* Central Stage: Bloom + 1440x900 Frame with Split Ruq'ah Word & Layered Bowls */}
      <div className="bw-stage">
        <div ref={bloomRef} className="bw-bloom" />
        <div ref={frameRef} className="bw-frame">
          {/* Upper-right Ruq'ah word half behind the bowls */}
          <div ref={w1Ref} className="bw-word bw-w1" aria-hidden="true">
            بيري
          </div>

          {/* 6 sprite-cropped ceramic bowls (3 slides x small & big) */}
          <div className="bw-prods">
            {HERO_SLIDES.map((slide, idx) => (
              <React.Fragment key={slide.id}>
                <div
                  ref={(el) => {
                    smallBowlRefs.current[idx] = el;
                  }}
                  role="img"
                  aria-label={`${slide.bowlAria} صغير`}
                  className={`bw-bowl small s${idx} ${idx === 0 ? 'on' : ''}`}
                />
                <div
                  ref={(el) => {
                    bigBowlRefs.current[idx] = el;
                  }}
                  role="img"
                  aria-label={slide.bowlAria}
                  className={`bw-bowl big s${idx} ${idx === 0 ? 'on' : ''}`}
                />
              </React.Fragment>
            ))}
          </div>

          {/* Lower-left Ruq'ah word half in front of the bowls */}
          <div ref={w2Ref} className="bw-word bw-w2" aria-hidden="true">
            بول
          </div>
        </div>
      </div>

      {/* Edge-pinned Content Blocks */}
      <div className="bw-lower">
        {/* Editorial intro paragraph under logo */}
        <p ref={paraRef} className="bw-para">
          نُحضّر أطباق سموذي غنية بالفاكهة المصرية الطازجة والسوبر فود بنكهات طبيعية جريئة — لأن الطاقة الأفضل طعمها ألذ.
        </p>

        {/* Product Info Block (Bottom-left on desktop RTL) */}
        <div className="bw-info">
          <div
            ref={(el) => {
              infoRefs.current[0] = el;
            }}
          >
            {/* Interactive Slide Switcher */}
            <div className="flex items-center gap-2 mb-3">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="النكهة السابقة"
                className="w-8 h-8 rounded-full border border-white/40 inline-flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => go(1, idx)}
                    className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                      idx === activeIndex
                        ? 'bg-white text-[#23181C]'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {s.shortLabel}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="النكهة التالية"
                className="w-8 h-8 rounded-full border border-white/40 inline-flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <h1 className="font-ruqaa text-[max(28px,calc(44*var(--u)))] leading-[1.15] font-bold text-white">
              <span className="block opacity-90 text-[0.72em]">{activeSlide.titleLine1}</span>
              <span className="block">{activeSlide.titleLine2}</span>
            </h1>
          </div>

          <p
            ref={(el) => {
              infoRefs.current[1] = el;
            }}
            className="mt-3 text-[max(13px,calc(15.5*var(--u)))] font-medium text-white/95"
          >
            {activeSlide.spec}
          </p>

          <div
            ref={(el) => {
              infoRefs.current[2] = el;
            }}
            className="mt-3 flex items-center gap-2.5 text-[max(12px,calc(13.5*var(--u)))] font-semibold text-white/85"
          >
            <span>{activeSlide.traits[0]}</span>
            <span aria-hidden="true">·</span>
            <span>{activeSlide.traits[1]}</span>
            <span aria-hidden="true">·</span>
            <span>توصيل فوري في مصر</span>
          </div>
        </div>

        {/* Price, Quantity Stepper & Buy Now CTA (Bottom-right on desktop RTL) */}
        <div className="bw-buy">
          <span
            ref={(el) => {
              buyRefs.current[0] = el;
            }}
            className="bw-price"
          >
            {formatEgp(activeSlide.priceEgp * qty)}
          </span>

          <div
            ref={(el) => {
              buyRefs.current[1] = el;
            }}
            className="bw-step"
          >
            <button
              type="button"
              className="bw-sb"
              aria-label="تقليل الكمية"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
            >
              <svg viewBox="0 0 16 16" className="w-[58%] h-[58%]" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M3.5 8h9" />
              </svg>
            </button>
            <span className="bw-qty" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              className="bw-sb"
              aria-label="زيادة الكمية"
              onClick={() => setQty((q) => Math.min(9, q + 1))}
            >
              <svg viewBox="0 0 16 16" className="w-[58%] h-[58%]" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M3.5 8h9M8 3.5v9" />
              </svg>
            </button>
          </div>

          <button
            ref={(el) => {
              buyRefs.current[2] = el;
            }}
            type="button"
            onClick={handleBuyClick}
            className="bw-cta focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          >
            {justAdded ? 'تمت الإضافة للسلة ✓' : 'أضف للسلة'}
          </button>
        </div>
      </div>

      {/* Subtle Scroll Down Prompt to Full Storefront */}
      <a
        href="#bowls"
        className="hidden lg:inline-flex items-center gap-1.5 absolute bottom-5 left-1/2 -translate-x-1/2 z-10 text-xs font-semibold text-white/80 hover:text-white transition-colors"
      >
        <span>تصفح القائمة الكاملة</span>
        <ChevronDown className="w-4 h-4" />
      </a>
    </section>
  );
};
