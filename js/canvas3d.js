/**
 * Lightweight 3D Perspective Canvas Engine (Zero External Dependencies)
 * Renders:
 *  1) Hero interactive geodesic wireframe sphere + orbital particle starfield
 *  2) Bento card interactive rotating latitude/longitude wireframe globe
 */
(function () {
  function getThemeColors() {
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue("--accent").trim() || "#c8ff00";
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    return {
      accent,
      lineSoft: isLight ? "rgba(18, 18, 21, 0.14)" : "rgba(255, 255, 255, 0.12)",
      nodeSoft: isLight ? "rgba(18, 18, 21, 0.35)" : "rgba(255, 255, 255, 0.35)",
      star: isLight ? "rgba(18, 18, 21, 0.28)" : "rgba(255, 255, 255, 0.45)"
    };
  }

  function rotatePoint(p, rx, ry) {
    // Rotate around Y
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const x1 = p.x * cosY - p.z * sinY;
    const z1 = p.z * cosY + p.x * sinY;

    // Rotate around X
    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const y2 = p.y * cosX - z1 * sinX;
    const z2 = z1 * cosX + p.y * sinX;

    return { x: x1, y: y2, z: z2 };
  }

  function createFibonacciSphere(count, radius) {
    const points = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      points.push({
        x: Math.cos(theta) * r * radius,
        y: y * radius,
        z: Math.sin(theta) * r * radius
      });
    }
    return points;
  }

  function initHeroCanvas() {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const spherePoints = createFibonacciSphere(96, 175);
    const connections = [];
    for (let i = 0; i < spherePoints.length; i++) {
      for (let j = i + 1; j < spherePoints.length; j++) {
        const dx = spherePoints[i].x - spherePoints[j].x;
        const dy = spherePoints[i].y - spherePoints[j].y;
        const dz = spherePoints[i].z - spherePoints[j].z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 76) {
          connections.push([i, j]);
        }
      }
    }

    const stars = Array.from({ length: 110 }, () => ({
      x: (Math.random() - 0.5) * 1400,
      y: (Math.random() - 0.5) * 900,
      z: Math.random() * 700 + 120,
      size: Math.random() * 1.8 + 0.6
    }));

    let mouseX = 0;
    let mouseY = 0;
    let targetRotX = 0.25;
    let targetRotY = 0.4;
    let rotX = 0.25;
    let rotY = 0.4;
    let colors = getThemeColors();

    const observer = new MutationObserver(() => {
      colors = getThemeColors();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-accent"]
    });

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    window.addEventListener("pointermove", (e) => {
      mouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    });

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function render(time) {
      ctx.clearRect(0, 0, width, height);

      const t = time * 0.00045;
      if (!reduceMotion) {
        targetRotY = t + mouseX * 0.65;
        targetRotX = 0.25 + Math.sin(t * 0.8) * 0.12 + mouseY * 0.45;
        rotX += (targetRotX - rotX) * 0.06;
        rotY += (targetRotY - rotY) * 0.06;
      }

      const cx = width > 820 ? width * 0.68 : width * 0.52;
      const cy = width > 820 ? height * 0.44 : height * 0.34;
      const scaleFactor = Math.min(width, height) < 620 ? 0.72 : 1.08;
      const fov = 560;

      // Ambient Starfield
      ctx.fillStyle = colors.star;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const px = (s.x - mouseX * 45) * (fov / (fov + s.z)) + cx;
        const py = (s.y - mouseY * 35) * (fov / (fov + s.z)) + cy;
        if (px >= -10 && px <= width + 10 && py >= -10 && py <= height + 10) {
          ctx.beginPath();
          ctx.arc(px, py, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Project Geodesic Sphere
      const projected = new Array(spherePoints.length);
      for (let i = 0; i < spherePoints.length; i++) {
        const r = rotatePoint(spherePoints[i], rotX, rotY);
        const perspective = fov / (fov + r.z + 240);
        projected[i] = {
          x: cx + r.x * scaleFactor * perspective,
          y: cy + r.y * scaleFactor * perspective,
          z: r.z,
          p: perspective
        };
      }

      // Wireframe edges
      ctx.lineWidth = 1;
      for (let i = 0; i < connections.length; i++) {
        const a = projected[connections[i][0]];
        const b = projected[connections[i][1]];
        const avgZ = (a.z + b.z) * 0.5;
        ctx.strokeStyle = avgZ < -30 ? colors.accent : colors.lineSoft;
        ctx.globalAlpha = avgZ < -30 ? 0.42 : 0.6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Vertices
      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        const isFront = pt.z < 10;
        ctx.fillStyle = isFront ? colors.accent : colors.nodeSoft;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isFront ? 2.4 * pt.p : 1.3 * pt.p, 0, Math.PI * 2);
        ctx.fill();
      }

      // Orbital ring
      ctx.strokeStyle = colors.accent;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.12) {
        const ringPt = rotatePoint(
          { x: Math.cos(a) * 235, y: Math.sin(a) * 235, z: 0 },
          rotX + 1.15,
          rotY * 0.7
        );
        const p = fov / (fov + ringPt.z + 240);
        const sx = cx + ringPt.x * scaleFactor * p;
        const sy = cy + ringPt.y * scaleFactor * p;
        if (a === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      if (!reduceMotion) {
        requestAnimationFrame(render);
      }
    }

    requestAnimationFrame(render);
  }

  function initBentoGlobe() {
    const canvas = document.getElementById("bento-globe-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let colors = getThemeColors();
    let hoverSpin = 0;

    const observer = new MutationObserver(() => {
      colors = getThemeColors();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-accent"]
    });

    function resize() {
      width = canvas.clientWidth || 300;
      height = canvas.clientHeight || 155;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    canvas.parentElement?.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      hoverSpin = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 1.4;
    });

    const dots = createFibonacciSphere(140, 56);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = 0;

    function draw() {
      ctx.clearRect(0, 0, width, height);
      if (!reduceMotion) {
        angle += 0.008 + hoverSpin * 0.015;
        hoverSpin *= 0.96;
      }

      const cx = width * 0.5;
      const cy = height * 0.5;

      // Subtle outer halo
      ctx.strokeStyle = colors.lineSoft;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 58, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < dots.length; i++) {
        const pt = rotatePoint(dots[i], 0.35, angle);
        const front = pt.z < 0;
        const alpha = front ? 0.92 : 0.2;
        ctx.fillStyle = i % 9 === 0 && front ? colors.accent : colors.nodeSoft;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(cx + pt.x, cy + pt.y, front ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reduceMotion) {
        requestAnimationFrame(draw);
      }
    }

    requestAnimationFrame(draw);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeroCanvas();
    initBentoGlobe();
  });
})();
