/**
 * Portfolio Animations, Hydration & Interactive Mechanics
 * Features: SVG Preloader, Dual-Layer Lerp Cursor, Magnetic Buttons,
 * Floating Hover Gallery, 3D Tilt Cards, Scroll Timeline, and Command Palette.
 */
(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const state = {
    activeFilter: "All",
    viewMode: "grid",
    cursorEnabled: window.matchMedia("(pointer: fine)").matches,
    preloaderRunning: false
  };

  /* ------------------------------------------------------------------------
     1. SVG CURVED PRELOADER
     ------------------------------------------------------------------------ */
  function runPreloader(fast = false) {
    const preloader = document.getElementById("preloader");
    const textEl = document.getElementById("preloader-text");
    const pctEl = document.getElementById("preloader-percent");
    const pathEl = document.getElementById("preloader-path");

    if (!preloader || !textEl || !pctEl || state.preloaderRunning) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      preloader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-ready");
      return;
    }

    state.preloaderRunning = true;
    document.body.classList.add("is-loading");
    document.body.classList.remove("is-ready");
    preloader.classList.remove("is-done");
    if (pathEl) {
      pathEl.setAttribute("d", "M0,0 L1440,0 L1440,80 Q720,175 0,80 Z");
    }

    const greetings = DATA.preloaderGreetings;
    let idx = 0;
    let pct = 0;
    textEl.textContent = greetings[0];
    pctEl.textContent = "0%";

    const stepMs = fast ? 95 : 135;
    const greetTimer = setInterval(() => {
      idx = (idx + 1) % greetings.length;
      textEl.textContent = greetings[idx];
    }, stepMs);

    const pctTimer = setInterval(() => {
      pct = Math.min(100, pct + (fast ? 9 : 6));
      pctEl.textContent = pct + "%";
      if (pct >= 100) {
        clearInterval(pctTimer);
        clearInterval(greetTimer);
        textEl.textContent = greetings[greetings.length - 1];

        setTimeout(() => {
          if (pathEl) {
            pathEl.setAttribute("d", "M0,0 L1440,0 L1440,0 Q720,0 0,0 Z");
          }
          preloader.classList.add("is-done");
          document.body.classList.remove("is-loading");
          document.body.classList.add("is-ready");
          state.preloaderRunning = false;
        }, 160);
      }
    }, fast ? 26 : 38);
  }

  /* ------------------------------------------------------------------------
     2. PROCEDURAL SVG ARTWORK FOR PROJECTS
     ------------------------------------------------------------------------ */
  function createProjectArtSVG(project) {
    const c = project.accent;
    switch (project.svgType) {
      case "waveform":
        return `
          <svg viewBox="0 0 360 120" fill="none" aria-hidden="true">
            <path d="M10 60 Q45 10 80 60 T150 60 T220 60 T290 60 T350 60" stroke="${c}" stroke-width="2.5" opacity="0.9"/>
            <path d="M10 60 Q45 95 80 60 T150 60 T220 60 T290 60 T350 60" stroke="#ffffff" stroke-width="1.4" opacity="0.45"/>
            <circle cx="80" cy="60" r="5" fill="${c}"/>
            <circle cx="220" cy="60" r="6" fill="#ffffff"/>
            <circle cx="290" cy="60" r="4" fill="${c}"/>
          </svg>`;
      case "nodes":
        return `
          <svg viewBox="0 0 360 120" fill="none" aria-hidden="true">
            <line x1="60" y1="30" x2="170" y2="62" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 4"/>
            <line x1="170" y1="62" x2="290" y2="34" stroke="#ffffff" stroke-width="1.4" opacity="0.6"/>
            <line x1="170" y1="62" x2="245" y2="96" stroke="${c}" stroke-width="1.6"/>
            <rect x="34" y="16" width="56" height="28" rx="8" fill="rgba(255,255,255,0.12)" stroke="${c}"/>
            <rect x="140" y="46" width="66" height="32" rx="10" fill="rgba(255,255,255,0.18)" stroke="#ffffff"/>
            <rect x="262" y="18" width="64" height="28" rx="8" fill="rgba(255,255,255,0.12)" stroke="${c}"/>
            <rect x="215" y="82" width="62" height="26" rx="8" fill="rgba(255,255,255,0.12)" stroke="#ffffff"/>
          </svg>`;
      case "typography":
        return `
          <svg viewBox="0 0 360 120" fill="none" aria-hidden="true">
            <text x="18" y="64" fill="#ffffff" font-family="Syne, sans-serif" font-size="44" font-weight="800" opacity="0.9">Aa</text>
            <text x="108" y="64" fill="none" stroke="${c}" stroke-width="1.5" font-family="Syne, sans-serif" font-size="44" font-weight="800">Gg</text>
            <text x="200" y="64" fill="${c}" font-family="Syne, sans-serif" font-size="44" font-weight="800" opacity="0.85">Motion</text>
            <line x1="18" y1="88" x2="340" y2="88" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
            <circle cx="150" cy="88" r="5" fill="${c}"/>
          </svg>`;
      default:
        return `
          <svg viewBox="0 0 360 120" fill="none" aria-hidden="true">
            <path d="M12 96 L65 78 L112 86 L168 42 L222 58 L280 22 L346 34" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>
            <rect x="24" y="18" width="90" height="18" rx="9" fill="rgba(255,255,255,0.12)"/>
            <rect x="128" y="18" width="64" height="18" rx="9" fill="${c}" opacity="0.35"/>
            <circle cx="168" cy="42" r="5" fill="#ffffff"/>
            <circle cx="280" cy="22" r="6" fill="${c}"/>
          </svg>`;
    }
  }

  /* ------------------------------------------------------------------------
     3. HYDRATE CONTENT FROM PORTFOLIO_DATA
     ------------------------------------------------------------------------ */
  function hydrateStaticSections() {
    const {
      profile,
      marqueeTop,
      marqueeBottom,
      techStack,
      coreProficiency = techStack,
      experience,
      extracurriculars = []
    } = DATA;

    const availEl = document.getElementById("hero-availability");
    if (availEl) availEl.textContent = profile.availability;

    const aboutName = document.getElementById("about-name");
    if (aboutName) aboutName.textContent = profile.name;

    const emailDisplay = document.getElementById("email-display");
    if (emailDisplay) emailDisplay.textContent = profile.email;

    const heroStats = document.getElementById("hero-stats");
    if (heroStats) {
      heroStats.innerHTML = profile.stats
        .map((s) => `<div class="hud-stat"><strong>${s.value}</strong><span>${s.label}</span></div>`)
        .join("");
    }

    // Marquee Tracks (duplicated twice for seamless -50% CSS loop)
    const buildMarquee = (items) =>
      [...items, ...items]
        .map((txt) => `<span class="marquee-item">${txt}<span class="marquee-sep"></span></span>`)
        .join("");

    const m1 = document.getElementById("marquee-track-1");
    const m2 = document.getElementById("marquee-track-2");
    if (m1) m1.innerHTML = buildMarquee(marqueeTop);
    if (m2) m2.innerHTML = buildMarquee(marqueeBottom);

    // Bento Tech Stack Pills
    const stackCloud = document.getElementById("bento-stack-pills");
    if (stackCloud) {
      stackCloud.innerHTML = techStack
        .map((t) => `<span class="stack-pill">${t.name}</span>`)
        .join("");
    }

    // Experience Timeline
    const timelineItems = document.getElementById("timeline-items");
    if (timelineItems) {
      timelineItems.innerHTML = experience
        .map(
          (exp) => `
        <article class="timeline-card reveal-up">
          <div class="timeline-card-head">
            <span class="mono-label accent-text">${exp.period}</span>
            <span class="mono-label muted">${exp.location}</span>
          </div>
          <h3>${exp.role}</h3>
          <div class="timeline-company">${exp.company}</div>
          <p>${exp.description}</p>
          ${
            exp.highlights && exp.highlights.length
              ? `<ul class="timeline-highlights">${exp.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>`
              : ""
          }
        </article>`
        )
        .join("");
    }

    // Skills Matrix
    const skillsMatrix = document.getElementById("skills-matrix");
    if (skillsMatrix) {
      skillsMatrix.innerHTML = coreProficiency
        .map(
          (sk) => `
        <div class="skill-item">
          <div class="skill-item-top">
            <span>${sk.name}</span>
            <span class="mono-label muted">${sk.level}%</span>
          </div>
          <div class="skill-bar">
            <div class="skill-fill" data-level="${sk.level}"></div>
          </div>
        </div>`
        )
        .join("");
    }

    // Extracurriculars
    const extraEl = document.getElementById("extracurriculars-list");
    if (extraEl) {
      if (extracurriculars.length === 0) {
        extraEl.innerHTML = `
          <div class="projects-empty">
            <span class="mono-label accent-text">EXTRACURRICULARS</span>
            <p>Extracurricular activities, clubs, and achievements will be added here.</p>
          </div>`;
      } else {
        extraEl.innerHTML = extracurriculars
          .map(
            (item) => `
          <article class="extracurricular-card spotlight-card">
            <div class="timeline-card-head">
              <span class="mono-label accent-text">${item.period || ""}</span>
              <span class="mono-label muted">${item.organization || ""}</span>
            </div>
            <h4>${item.title}</h4>
            <p>${item.description || ""}</p>
          </article>`
          )
          .join("");
      }
    }

    const yearEl = document.getElementById("footer-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     4. PROJECTS RENDERER (HOVER LIST + 3D TILT GRID + MODAL)
     ------------------------------------------------------------------------ */
  function renderProjects() {
    const listEl = document.getElementById("projects-list");
    const gridEl = document.getElementById("projects-grid");
    const floatingPreview = document.getElementById("floating-preview");
    const floatingInner = document.getElementById("floating-preview-inner");

    if (!listEl || !gridEl) return;

    const filtered = DATA.projects.filter(
      (p) => state.activeFilter === "All" || p.category === state.activeFilter
    );

    if (filtered.length === 0) {
      const emptyMarkup = `
        <div class="projects-empty">
          <span class="mono-label accent-text">UPDATING PORTFOLIO</span>
          <p>Projects will be added here soon.</p>
        </div>`;
      listEl.style.borderTop = "none";
      listEl.innerHTML = emptyMarkup;
      gridEl.innerHTML = emptyMarkup;
      return;
    }

    listEl.style.borderTop = "";

    // List View
    listEl.innerHTML = filtered
      .map(
        (p) => `
      <button class="project-row" type="button" data-project-id="${p.id}" data-cursor="VIEW">
        <span class="project-row-index">${p.index}</span>
        <h3 class="project-row-title">${p.title}</h3>
        <div class="project-row-meta">
          <span class="project-row-role">${p.year ? `${p.category} · ${p.year}` : p.category}</span>
          <span class="project-row-highlight">${p.highlight || ""}</span>
        </div>
        <span class="project-row-arrow" aria-hidden="true">↗</span>
      </button>`
      )
      .join("");

    // 3D Tilt Grid View
    gridEl.innerHTML = filtered
      .map(
        (p) => `
      <button class="project-card-3d spotlight-card" type="button" data-project-id="${p.id}" data-cursor="VIEW">
        <div class="project-visual-box" style="background:${p.gradient}">
          <div class="bento-card-top">
            <span class="mono-label">${p.index} / ${p.category}</span>
            ${p.year ? `<span class="mono-label">${p.year}</span>` : ""}
          </div>
          ${createProjectArtSVG(p)}
        </div>
        <h3 class="project-card-title">${p.title}</h3>
        <p class="project-card-summary">${p.summary}</p>
        ${
          p.metrics && p.metrics.length
            ? `<div class="project-metrics-row">${p.metrics.map((m) => `<span class="metric-chip">${m}</span>`).join("")}</div>`
            : ""
        }
      </button>`
      )
      .join("");

    // Floating Hover Preview in List View
    listEl.querySelectorAll(".project-row").forEach((row) => {
      const id = row.getAttribute("data-project-id");
      const project = DATA.projects.find((item) => item.id === id);
      if (!project) return;

      row.addEventListener("mouseenter", () => {
        if (!floatingPreview || !floatingInner) return;
        floatingInner.style.background = project.gradient;
        const footerText =
          project.stack && project.stack.length ? project.stack.join(" · ") : project.highlight || "";
        floatingInner.innerHTML = `
          <div class="bento-card-top">
            <span class="mono-label">${project.category}</span>
            ${project.year ? `<span class="mono-label">${project.year}</span>` : ""}
          </div>
          ${createProjectArtSVG(project)}
          ${footerText ? `<div class="mono-label" style="opacity:0.85">${footerText}</div>` : ""}
        `;
        floatingPreview.classList.add("is-visible");
      });

      row.addEventListener("mouseleave", () => {
        floatingPreview?.classList.remove("is-visible");
      });

      row.addEventListener("click", () => openProjectModal(project));
    });

    // 3D Tilt & Modal Click in Grid View
    gridEl.querySelectorAll(".project-card-3d").forEach((card) => {
      const id = card.getAttribute("data-project-id");
      const project = DATA.projects.find((item) => item.id === id);
      if (!project) return;

      card.addEventListener("pointermove", (e) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 9;
        const ry = (px - 0.5) * 9;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)";
      });

      card.addEventListener("click", () => openProjectModal(project));
    });

    bindCursorTargets();
  }

  function initProjectControls() {
    const filterContainer = document.getElementById("project-filters");
    const listBtn = document.getElementById("view-toggle-list");
    const gridBtn = document.getElementById("view-toggle-grid");
    const listEl = document.getElementById("projects-list");
    const gridEl = document.getElementById("projects-grid");

    filterContainer?.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterContainer.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.activeFilter = btn.getAttribute("data-filter") || "All";
        renderProjects();
      });
    });

    function setView(mode) {
      state.viewMode = mode;
      if (mode === "list") {
        listBtn?.classList.add("is-active");
        gridBtn?.classList.remove("is-active");
        listEl?.classList.remove("is-hidden");
        gridEl?.classList.add("is-hidden");
      } else {
        gridBtn?.classList.add("is-active");
        listBtn?.classList.remove("is-active");
        gridEl?.classList.remove("is-hidden");
        listEl?.classList.add("is-hidden");
        document.getElementById("floating-preview")?.classList.remove("is-visible");
      }
    }

    listBtn?.addEventListener("click", () => setView("list"));
    gridBtn?.addEventListener("click", () => setView("grid"));
  }

  /* ------------------------------------------------------------------------
     5. CASE STUDY MODAL
     ------------------------------------------------------------------------ */
  function openProjectModal(project) {
    const modal = document.getElementById("project-modal");
    const body = document.getElementById("modal-body");
    if (!modal || !body) return;

    body.innerHTML = `
      <div class="modal-hero-art" style="background:${project.gradient}">
        <div class="bento-card-top">
          <span class="mono-label">${project.index} / ${project.category}</span>
          ${project.year ? `<span class="mono-label">${project.year}</span>` : ""}
        </div>
        ${createProjectArtSVG(project)}
      </div>
      ${
        project.role
          ? `<div class="eyebrow-row"><span class="mono-label accent-text">${project.role}</span></div>`
          : ""
      }
      <h2 class="section-title" style="font-size:clamp(1.6rem,3vw,2.3rem);margin-bottom:0.75rem;">${project.title}</h2>
      <p style="color:var(--text-muted);margin:0 0 1.25rem;">${project.summary}</p>
      ${
        project.metrics && project.metrics.length
          ? `<div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1.25rem;">${project.metrics
              .map((m) => `<span class="metric-chip">${m}</span>`)
              .join("")}</div>`
          : ""
      }
      ${
        project.stack && project.stack.length
          ? `<div style="margin-bottom:1.5rem;"><div class="mono-label muted" style="margin-bottom:0.5rem;">TECH STACK</div><div class="stack-cloud">${project.stack
              .map((s) => `<span class="tag-pill">${s}</span>`)
              .join("")}</div></div>`
          : ""
      }
      <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
        <button type="button" class="btn btn-ghost" id="modal-dismiss-btn">Close</button>
      </div>
    `;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");

    document.getElementById("modal-dismiss-btn")?.addEventListener("click", closeProjectModal);
  }

  function closeProjectModal() {
    const modal = document.getElementById("project-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  /* ------------------------------------------------------------------------
     6. CUSTOM LERP CURSOR + FLOATING PREVIEW TRACKER + MAGNETIC PHYSICS
     ------------------------------------------------------------------------ */
  let mouse = { x: -100, y: -100 };
  let ringPos = { x: -100, y: -100 };
  let previewPos = { x: -400, y: -400 };

  function initCursorAndFloatingPreview() {
    const dot = document.getElementById("cursor-dot");
    const ring = document.getElementById("cursor-ring");
    const floatingPreview = document.getElementById("floating-preview");

    if (state.cursorEnabled) {
      document.body.classList.add("custom-cursor-active");
    }

    window.addEventListener("pointermove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      dot?.classList.remove("is-hidden-edge");
      ring?.classList.remove("is-hidden-edge");
      if (dot && state.cursorEnabled) {
        dot.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      }
    });

    document.addEventListener("mouseleave", () => {
      dot?.classList.add("is-hidden-edge");
      ring?.classList.add("is-hidden-edge");
    });

    function tick() {
      ringPos.x += (mouse.x - ringPos.x) * 0.18;
      ringPos.y += (mouse.y - ringPos.y) * 0.18;
      if (ring && state.cursorEnabled) {
        ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      }

      previewPos.x += (mouse.x + 28 - previewPos.x) * 0.14;
      previewPos.y += (mouse.y - 110 - previewPos.y) * 0.14;
      if (floatingPreview) {
        const clampedX = Math.min(previewPos.x, window.innerWidth - 360);
        const clampedY = Math.max(20, Math.min(previewPos.y, window.innerHeight - 245));
        const isVis = floatingPreview.classList.contains("is-visible");
        floatingPreview.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) scale(${isVis ? 1 : 0.78})`;
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    bindCursorTargets();
  }

  function bindCursorTargets() {
    const ring = document.getElementById("cursor-ring");
    const labelEl = document.getElementById("cursor-label");
    if (!ring || !labelEl) return;

    document.querySelectorAll("a, button, [data-cursor]").forEach((el) => {
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = "1";

      el.addEventListener("mouseenter", () => {
        if (!state.cursorEnabled) return;
        const txt = el.getAttribute("data-cursor") || "";
        ring.classList.add("is-hovering");
        if (txt) {
          labelEl.textContent = txt;
          ring.classList.add("has-label");
        } else {
          labelEl.textContent = "";
          ring.classList.remove("has-label");
        }
      });

      el.addEventListener("mouseleave", () => {
        ring.classList.remove("is-hovering", "has-label");
        labelEl.textContent = "";
      });
    });
  }

  function initMagneticElements() {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    document.querySelectorAll(".magnetic").forEach((el) => {
      const strength = Number(el.getAttribute("data-strength") || 20);
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `translate3d(${relX * strength}px, ${relY * strength}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "translate3d(0, 0, 0)";
      });
    });
  }

  function initSpotlights() {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. SCROLL PROGRESS, REVEAL OBSERVER, TIMELINE & MARQUEE VELOCITY
     ------------------------------------------------------------------------ */
  function initScrollMechanics() {
    const progressEl = document.getElementById("scroll-progress");
    const timelineTrack = document.getElementById("timeline-track");
    const timelineProgress = document.getElementById("timeline-progress");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = ["about", "work", "experience", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    // Reveal Observer
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            // Trigger skill bars inside skills-panel
            entry.target.querySelectorAll(".skill-fill").forEach((bar) => {
              const lvl = bar.getAttribute("data-level");
              if (lvl) bar.style.width = lvl + "%";
            });
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -24px 0px" }
    );

    document.querySelectorAll(".reveal-up, .reveal-fade, .skills-panel").forEach((el) => {
      observer.observe(el);
    });

    function onScroll() {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
      if (progressEl) progressEl.style.width = `${pct}%`;

      // Timeline fill
      if (timelineTrack && timelineProgress) {
        const rect = timelineTrack.getBoundingClientRect();
        const viewMid = window.innerHeight * 0.65;
        const filled = Math.max(0, Math.min(1, (viewMid - rect.top) / Math.max(rect.height, 1)));
        timelineProgress.style.height = `${filled * 100}%`;
      }

      // Active Nav highlight
      let currentId = "";
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.38) {
          currentId = sec.id;
        }
      }
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("data-section") === currentId);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------------
     8. CURVED MOBILE DRAWER, THEME, CLOCK, COMMAND PALETTE & FORM
     ------------------------------------------------------------------------ */
  function initDrawer() {
    const toggle = document.getElementById("menu-toggle");
    const closeBtn = document.getElementById("drawer-close");
    const drawer = document.getElementById("mobile-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const curvePath = document.getElementById("drawer-curve-path");

    function setOpen(open) {
      drawer?.classList.toggle("is-open", open);
      backdrop?.classList.toggle("is-open", open);
      drawer?.setAttribute("aria-hidden", String(!open));
      toggle?.setAttribute("aria-expanded", String(open));
      if (curvePath) {
        curvePath.setAttribute(
          "d",
          open ? "M120,0 L120,800 L120,800 Q118,400 120,0 Z" : "M120,0 L120,800 L120,800 Q0,400 120,0 Z"
        );
      }
    }

    toggle?.addEventListener("click", () => setOpen(true));
    closeBtn?.addEventListener("click", () => setOpen(false));
    backdrop?.addEventListener("click", () => setOpen(false));
    drawer?.querySelectorAll(".drawer-link").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
  }

  function initTheme() {
    const themeBtn = document.getElementById("theme-toggle");
    const savedTheme = localStorage.getItem("portfolio_theme");
    const savedAccent = localStorage.getItem("portfolio_accent");
    if (savedTheme === "light" || savedTheme === "dark") {
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
    if (savedAccent) {
      document.documentElement.setAttribute("data-accent", savedAccent);
    }

    function toggleTheme() {
      const curr = document.documentElement.getAttribute("data-theme") || "dark";
      const next = curr === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("portfolio_theme", next);
      showToast(`Switched to ${next} mode`);
    }

    themeBtn?.addEventListener("click", toggleTheme);
    document.getElementById("replay-preloader-btn")?.addEventListener("click", () => runPreloader(true));
  }

  function initLiveClock() {
    const clockEl = document.getElementById("live-clock");
    if (!clockEl) return;

    function updateClock() {
      try {
        clockEl.textContent = new Intl.DateTimeFormat("en-US", {
          timeZone: DATA.profile.timezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false
        }).format(new Date());
      } catch {
        clockEl.textContent = new Date().toLocaleTimeString();
      }
    }

    updateClock();
    setInterval(updateClock, 1000);
  }

  function copyEmail() {
    const email = DATA.profile.email;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(
        () => showToast(`Copied ${email}`),
        () => showToast(`Email: ${email}`)
      );
    } else {
      showToast(`Email: ${email}`);
    }
  }

  function initContactAndCopy() {
    document.getElementById("copy-email-btn")?.addEventListener("click", copyEmail);
    document.getElementById("copy-email-footer")?.addEventListener("click", copyEmail);
    document.getElementById("back-to-top")?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    const form = document.getElementById("contact-form");
    const statusEl = document.getElementById("form-status");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contact-name")?.value.trim();
      const email = document.getElementById("contact-email")?.value.trim();
      const message = document.getElementById("contact-message")?.value.trim();

      if (!name || !email || !email.includes("@") || !message) {
        if (statusEl) {
          statusEl.textContent = "Please fill in a valid name, email, and message.";
          statusEl.style.color = "#fb7185";
        }
        return;
      }

      if (statusEl) {
        statusEl.textContent = "Message queued! (Sample portfolio demo)";
        statusEl.style.color = "var(--accent)";
      }
      showToast(`Thanks ${name}! Your demo message was received.`);
      form.reset();
    });
  }

  /* ------------------------------------------------------------------------
     9. COMMAND PALETTE (CTRL+K / CMD+K)
     ------------------------------------------------------------------------ */
  function initCommandPalette() {
    const palette = document.getElementById("cmd-palette");
    const backdrop = document.getElementById("cmd-backdrop");
    const input = document.getElementById("cmd-input");
    const resultsEl = document.getElementById("cmd-results");
    const trigger = document.getElementById("cmd-trigger");
    if (!palette || !input || !resultsEl) return;

    const commands = [
      { label: "Jump to Hero / 3D Canvas", hint: "#hero", action: () => scrollToSection("#hero") },
      { label: "Jump to About & Bento Grid", hint: "#about", action: () => scrollToSection("#about") },
      { label: "Jump to Selected Work", hint: "#work", action: () => scrollToSection("#work") },
      { label: "Jump to Experience Timeline", hint: "#experience", action: () => scrollToSection("#experience") },
      { label: "Jump to Contact Form", hint: "#contact", action: () => scrollToSection("#contact") },
      ...DATA.projects.map((p) => ({
        label: `Open Case Study: ${p.title}`,
        hint: p.category,
        action: () => openProjectModal(p)
      })),
      { label: "Toggle Dark / Light Theme", hint: "Theme", action: () => document.getElementById("theme-toggle")?.click() },
      { label: "Replay SVG Preloader Intro", hint: "Motion", action: () => runPreloader(true) },
      { label: "Copy Email Address", hint: DATA.profile.email, action: copyEmail }
    ];

    function scrollToSection(sel) {
      document.querySelector(sel)?.scrollIntoView({ behavior: "smooth" });
    }

    function renderList(query = "") {
      const q = query.trim().toLowerCase();
      const filtered = commands.filter(
        (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
      );
      resultsEl.innerHTML = filtered
        .map(
          (c, i) => `
        <li>
          <button type="button" class="cmd-item ${i === 0 ? "is-selected" : ""}" data-cmd-idx="${i}">
            <span>${c.label}</span>
            <span class="mono-label muted">${c.hint}</span>
          </button>
        </li>`
        )
        .join("");

      resultsEl.querySelectorAll(".cmd-item").forEach((btn, idx) => {
        btn.addEventListener("click", () => {
          filtered[idx].action();
          closePalette();
        });
      });
    }

    function openPalette() {
      palette.classList.add("is-open");
      palette.setAttribute("aria-hidden", "false");
      input.value = "";
      renderList("");
      setTimeout(() => input.focus(), 40);
    }

    function closePalette() {
      palette.classList.remove("is-open");
      palette.setAttribute("aria-hidden", "true");
    }

    trigger?.addEventListener("click", openPalette);
    backdrop?.addEventListener("click", closePalette);
    input.addEventListener("input", () => renderList(input.value));

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        palette.classList.contains("is-open") ? closePalette() : openPalette();
      } else if (e.key === "Escape") {
        closePalette();
        closeProjectModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. TOAST UTILITY
     ------------------------------------------------------------------------ */
  function showToast(message) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 0.25s ease, transform 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    hydrateStaticSections();
    initProjectControls();
    renderProjects();
    initCursorAndFloatingPreview();
    initMagneticElements();
    initSpotlights();
    initScrollMechanics();
    initDrawer();
    initTheme();
    initLiveClock();
    initContactAndCopy();
    initCommandPalette();

    document.getElementById("modal-close")?.addEventListener("click", closeProjectModal);
    document.getElementById("modal-backdrop")?.addEventListener("click", closeProjectModal);

    runPreloader(false);
  });
})();
