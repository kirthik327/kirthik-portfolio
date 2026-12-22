/* ==========================================================================
   KIRTHIK G — Portfolio Interactions, 3D Tilt & GSAP Scroll Choreography
   - Real Web3Forms email delivery (configured via access_key in index.html)
   - Interactive 3D Hero Gyroscope pointer parallax
   - 3D Perspective tilt & brass specular sheen on Project Showcase cards
   - Unmistakable, smooth, reversible GSAP + ScrollTrigger choreography
   - Respects prefers-reduced-motion cleanly
   ========================================================================== */

(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ------------------------------------------------------------------------
     1. Navigation Scroll State, Active Section Indicator & Mobile Drawer
     ------------------------------------------------------------------------ */
  const nav = document.querySelector(".nav");
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateNavState() {
    if (nav) {
      nav.classList.toggle("is-scrolled", window.scrollY > 24);
    }

    const scrollMid = window.scrollY + window.innerHeight * 0.35;
    let activeId = "";
    for (const sec of sections) {
      if (scrollMid >= sec.offsetTop) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const target = (link.getAttribute("href") || "").replace("#", "");
      link.classList.toggle("is-active", target === activeId);
    });
  }

  const menu = document.getElementById("mobile-menu");
  const openBtn = document.getElementById("menu-open");
  const closeBtn = document.getElementById("menu-close");

  function setMenu(open) {
    if (!menu || !openBtn) return;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    openBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  }

  // Smooth offset anchor navigation accounting for fixed header height
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#" || id === "#main-content") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = id === "#top" ? 0 : (nav ? nav.offsetHeight : 64);
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
      window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
      if (history.replaceState) history.replaceState(null, "", id);
    });
  });

  if (openBtn) openBtn.addEventListener("click", () => setMenu(true));
  if (closeBtn) closeBtn.addEventListener("click", () => setMenu(false));
  if (menu) {
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });
  }

  /* ------------------------------------------------------------------------
     2. Top Scroll Progress Bar
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scroll-progress-bar");
  function updateProgressBar() {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  window.addEventListener("scroll", () => {
    updateNavState();
    updateProgressBar();
  }, { passive: true });
  updateNavState();
  updateProgressBar();

  /* ------------------------------------------------------------------------
     3. Functional Contact Form — Web3Forms Official API Integration
        Endpoint: https://api.web3forms.com/submit
        Configure your free access key in index.html (#web3forms-key).
     ------------------------------------------------------------------------ */
  const form = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const submitBtn = document.getElementById("contact-submit");
  const submitLabel = document.getElementById("contact-submit-label");
  const keyInput = document.getElementById("web3forms-key");

  function setFormStatus(message, type) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.classList.remove("is-error", "is-success");
    formStatus.classList.add("is-visible");
    if (type) formStatus.classList.add(type);
  }

  if (form && formStatus) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        setFormStatus("Please fill in your name, a valid email address, subject, and message (at least 10 characters).", "is-error");
        return;
      }

      // Honeypot spam check
      const botcheck = form.querySelector('[name="botcheck"]');
      if (botcheck && botcheck.checked) return;

      const accessKey = keyInput ? keyInput.value.trim() : "";
      if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
        setFormStatus("Contact form setup pending: add your Web3Forms access key in index.html to enable email delivery. In the meantime, please email kirthikofficial327@gmail.com directly.", "is-error");
        return;
      }

      const payload = {
        access_key: accessKey,
        from_name: "Kirthik G Portfolio",
        name: document.getElementById("contact-name").value.trim(),
        email: document.getElementById("contact-email").value.trim(),
        subject: document.getElementById("contact-subject").value.trim(),
        message: document.getElementById("contact-message").value.trim()
      };

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending...";
      setFormStatus("Sending your message...", "");

      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload)
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok && data.success === true) {
          setFormStatus("Message sent successfully. Thank you for reaching out — I will reply to your email soon.", "is-success");
          form.reset();
        } else {
          const errMsg = data.message || "Unable to deliver your message right now.";
          setFormStatus(`Delivery failed: ${errMsg} Please email kirthikofficial327@gmail.com directly.`, "is-error");
        }
      } catch (err) {
        setFormStatus("Network error while sending message. Please try again or email kirthikofficial327@gmail.com directly.", "is-error");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = "Send Message";
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Desktop Interactive 3D Pointer Parallax (Hero Gyroscope + Project Tilt)
        + Custom Cursor + Magnetic Buttons
     ------------------------------------------------------------------------ */
  if (finePointer && !reducedMotion) {
    // 4A. Custom Cursor Ring
    const cursor = document.getElementById("cursor-ring");
    const cursorLabel = document.getElementById("cursor-label");

    if (cursor && cursorLabel) {
      let cx = -100, cy = -100, tx = -100, ty = -100;

      window.addEventListener("mousemove", (e) => {
        tx = e.clientX;
        ty = e.clientY;
        cursor.classList.add("is-visible");
      }, { passive: true });

      document.addEventListener("mouseleave", () => cursor.classList.remove("is-visible"));

      function rafCursor() {
        cx += (tx - cx) * 0.16;
        cy += (ty - cy) * 0.16;
        cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
        requestAnimationFrame(rafCursor);
      }
      requestAnimationFrame(rafCursor);

      document.querySelectorAll("[data-cursor]").forEach((el) => {
        el.addEventListener("mouseenter", () => {
          cursorLabel.textContent = el.getAttribute("data-cursor") || "View";
          cursor.classList.add("is-active");
        });
        el.addEventListener("mouseleave", () => cursor.classList.remove("is-active"));
      });
    }

    // 4B. Magnetic Buttons
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "translate3d(0, 0, 0)";
      });
    });

    // 4C. Hero 3D Gyroscope Pointer Tilt
    const heroEl = document.querySelector(".hero");
    const heroRig = document.getElementById("hero-3d-rig");
    if (heroEl && heroRig) {
      let rx = 14, ry = -20, trx = 14, tryy = -20;

      heroEl.addEventListener("mousemove", (e) => {
        const rect = heroEl.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        trx = 14 - ny * 26;
        tryy = -20 + nx * 34;
      }, { passive: true });

      heroEl.addEventListener("mouseleave", () => {
        trx = 14;
        tryy = -20;
      });

      function rafGyro() {
        rx += (trx - rx) * 0.08;
        ry += (tryy - ry) * 0.08;
        heroRig.style.setProperty("--hx", `${rx.toFixed(2)}deg`);
        heroRig.style.setProperty("--hy", `${ry.toFixed(2)}deg`);
        requestAnimationFrame(rafGyro);
      }
      requestAnimationFrame(rafGyro);
    }

    // 4D. Project Cards 3D Perspective Tilt + Specular Brass Sheen
    document.querySelectorAll(".project__media").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 9;
        const rotX = (0.5 - py) * 7;
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(6px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. GSAP + ScrollTrigger Motion Choreography
        Visibly expressive yet dignified; never leaves elements stuck at 0.
     ------------------------------------------------------------------------ */
  if (reducedMotion || typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") {
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  // 5A. Hero Entrance — staggered lines, subtitle, CTAs & 3D sculpture
  const heroTl = gsap.timeline({ defaults: { ease: "power4.out" } });
  heroTl
    .from(".hero__line > span", {
      yPercent: 112,
      duration: 1.0,
      stagger: 0.11,
      clearProps: "transform"
    })
    .from(".hero-3d", {
      scale: 0.84,
      y: 36,
      opacity: 0.2,
      duration: 1.05,
      ease: "power3.out",
      clearProps: "transform,opacity"
    }, 0.18)
    .from([".hero__meta", ".hero__intro", ".hero__actions"], {
      y: 26,
      opacity: 0.15,
      duration: 0.8,
      stagger: 0.09,
      ease: "power3.out",
      clearProps: "transform,opacity"
    }, 0.28);

  // Hero scroll depth parallax
  gsap.to(".hero__glow", {
    y: 130,
    scale: 1.16,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      scrub: 0.8
    }
  });

  gsap.to(".hero-3d", {
    y: -52,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      scrub: 0.8
    }
  });

  // 5B. Coordinated Section Presentation Transitions (subtle lift + opacity, natural exit)
  gsap.utils.toArray("main > .section").forEach((sec) => {
    const inner = sec.querySelector(":scope > .container");
    if (!inner) return;
    gsap.fromTo(
      inner,
      { y: 34, opacity: 0.35 },
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        ease: "power3.out",
        immediateRender: false,
        scrollTrigger: {
          trigger: sec,
          start: "top 92%",
          end: "top 45%",
          scrub: 0.55
        }
      }
    );
  });

  // 5C. Unmistakable Section Reveals (reversible on scroll up; opacity min 0.2)
  gsap.utils.toArray(".reveal").forEach((el) => {
    if (el.classList.contains("project") || el.classList.contains("skill-group")) return;
    gsap.fromTo(
      el,
      { y: 38, opacity: 0.2 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power3.out",
        immediateRender: false,
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          toggleActions: "play none none reverse"
        }
      }
    );
  });

  // 5C. Project Cards — Staggered Wipe/Lift + Image Parallax + Info Motion
  gsap.utils.toArray(".project").forEach((proj) => {
    const media = proj.querySelector(".project__media");
    const info = proj.querySelector(".project__info");
    const img = proj.querySelector(".project__img");

    if (media) {
      gsap.fromTo(
        media,
        { y: 48, opacity: 0.22 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: proj,
            start: "top 90%",
            toggleActions: "play none none reverse"
          }
        }
      );
    }

    if (info) {
      gsap.fromTo(
        info,
        { y: 44, opacity: 0.2 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          delay: 0.12,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: proj,
            start: "top 88%",
            toggleActions: "play none none reverse"
          }
        }
      );
    }

    if (img) {
      gsap.fromTo(
        img,
        { yPercent: -6, scale: 1.12 },
        {
          yPercent: 6,
          scale: 1.12,
          ease: "none",
          scrollTrigger: {
            trigger: media || proj,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        }
      );
    }
  });

  // 5D. Staggered Technical Skills Grid Wave
  gsap.fromTo(
    ".skill-group",
    { y: 42, opacity: 0.18 },
    {
      y: 0,
      opacity: 1,
      duration: 0.72,
      ease: "power3.out",
      stagger: 0.12,
      immediateRender: false,
      scrollTrigger: {
        trigger: ".skills-grid",
        start: "top 88%",
        toggleActions: "play none none reverse"
      }
    }
  );

  // 5E. NPTEL 90% Score Counter (smooth 0 → 90% when entering viewport)
  const scoreEl = document.querySelector("[data-count]");
  if (scoreEl) {
    const target = parseInt(scoreEl.getAttribute("data-count") || "90", 10);
    const counter = { val: 0 };
    ScrollTrigger.create({
      trigger: scoreEl,
      start: "top 90%",
      once: true,
      onEnter: () => {
        gsap.to(counter, {
          val: target,
          duration: 1.5,
          ease: "power2.out",
          onUpdate: () => {
            scoreEl.textContent = `${Math.round(counter.val)}%`;
          }
        });
      }
    });
  }

  // 5F. Experience Timeline Scrub Progression (2px gold rail)
  const timelineLine = document.getElementById("timeline-progress");
  if (timelineLine) {
    gsap.to(timelineLine, {
      scaleY: 1,
      ease: "none",
      scrollTrigger: {
        trigger: ".timeline",
        start: "top 80%",
        end: "bottom 58%",
        scrub: 0.5
      }
    });
  }

  // 5G. Footer Monumental Wordmark Rise
  const wordmark = document.getElementById("footer-wordmark");
  if (wordmark) {
    gsap.fromTo(
      wordmark,
      { yPercent: 44, opacity: 0.03 },
      {
        yPercent: 0,
        opacity: 0.11,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".footer",
          start: "top bottom",
          end: "bottom bottom",
          scrub: 0.8
        }
      }
    );
  }

  // Ensure exact trigger positions once fonts & eager images decode
  const refreshAll = () => ScrollTrigger.refresh();
  window.addEventListener("load", refreshAll);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(refreshAll);
  }
  document.querySelectorAll("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", refreshAll, { once: true });
  });
})();
