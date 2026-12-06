(() => {
  const SELLAUTH = {
    shopId: "238783",
    shopUrl: "https://jupiterclips.mysellauth.com",
  };

  document.querySelectorAll("[data-sellauth-shop]").forEach((el) => {
    el.setAttribute("data-sellauth-shop", SELLAUTH.shopId);
    el.setAttribute("data-sellauth-shop-url", SELLAUTH.shopUrl);
  });

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      links.classList.toggle("open", !open);
    });

    links.querySelectorAll("a").forEach((anchor) => {
      anchor.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        links.classList.remove("open");
      });
    });
  }

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nodes = document.querySelectorAll(".reveal");

  if (reduce || !("IntersectionObserver" in window)) {
    nodes.forEach((el) => el.classList.add("in"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
    );
    nodes.forEach((el) => observer.observe(el));
  }

  const heroVideo = document.querySelector(".hero-video");
  if (heroVideo instanceof HTMLVideoElement) {
    heroVideo.muted = true;
    const play = () => {
      const attempt = heroVideo.play();
      if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
    };
    play();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) play();
    });
  }

  const canvas = document.getElementById("starfield");
  if (!(canvas instanceof HTMLCanvasElement)) return;

  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  const dprCap = 2;
  let stars = [];
  let raf = 0;
  let w = 0;
  let h = 0;

  const seedStar = () => {
    const roll = Math.random();
    const tier = roll > 0.985 ? 3 : roll > 0.92 ? 2 : roll > 0.55 ? 1 : 0;
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      tier,
      base: tier === 0 ? 0.55 + Math.random() * 0.35 : 0.75 + Math.random() * 0.25,
      twinkle: Math.random() * Math.PI * 2,
      speed: 0.35 + Math.random() * 1.1,
    };
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const mobile = w < 860;
    const density = Math.round((w * h) / (mobile ? 3200 : 2200));
    const count = Math.min(Math.max(density, mobile ? 160 : 320), mobile ? 420 : 1200);
    stars = Array.from({ length: count }, seedStar);
  };

  const draw = (time) => {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < stars.length; i += 1) {
      const star = stars[i];
      const pulse = reduce
        ? 1
        : 0.72 + 0.28 * Math.sin(time * 0.001 * star.speed + star.twinkle);
      const alpha = star.base * pulse;
      const x = Math.round(star.x);
      const y = Math.round(star.y);

      ctx.fillStyle = `rgba(255,255,255,${alpha})`;

      if (star.tier === 0) {
        ctx.fillRect(x, y, 1, 1);
      } else if (star.tier === 1) {
        ctx.fillRect(x, y, 2, 2);
      } else if (star.tier === 2) {
        ctx.fillRect(x - 1, y, 3, 1);
        ctx.fillRect(x, y - 1, 1, 3);
      } else {
        ctx.fillRect(x - 2, y, 5, 1);
        ctx.fillRect(x, y - 2, 1, 5);
        ctx.fillRect(x, y, 1, 1);
      }
    }

    if (!reduce) raf = requestAnimationFrame(draw);
  };

  resize();
  draw(0);
  window.addEventListener("resize", () => {
    cancelAnimationFrame(raf);
    resize();
    draw(0);
  });
})();
