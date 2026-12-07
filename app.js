(() => {
  const THEME_KEY = "project01-theme";
  const swatches = document.querySelectorAll(".swatch");
  const card = document.getElementById("hero-card");
  const clockEl = document.getElementById("clock");

  // Restore & sync color theme across all pages
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme && ["cosmic", "aurora", "sunset"].includes(savedTheme)) {
    document.body.setAttribute("data-theme", savedTheme);
    swatches.forEach((s) => {
      s.classList.toggle("active", s.dataset.set === savedTheme);
    });
  }

  swatches.forEach((btn) => {
    btn.addEventListener("click", () => {
      const theme = btn.dataset.set;
      swatches.forEach((s) => s.classList.remove("active"));
      btn.classList.add("active");
      document.body.setAttribute("data-theme", theme);
      localStorage.setItem(THEME_KEY, theme);
    });
  });

  // Live clock if present in footer
  if (clockEl) {
    const updateClock = () => {
      const now = new Date();
      clockEl.textContent = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // 3D card tilt + spotlight tracking
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (card && !reducedMotion) {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);

      const rotateY = ((x / rect.width) - 0.5) * 8;
      const rotateX = ((y / rect.height) - 0.5) * -8;
      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  }

  // Interactive starfield & burst particles
  const canvas = document.getElementById("particles");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const AMBIENT_COUNT = 55;

    function createParticle(x, y, burst = false) {
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? 1.8 + Math.random() * 5.2 : 0.15 + Math.random() * 0.45;
      return {
        x: x ?? Math.random() * width,
        y: y ?? Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: burst ? 1.5 + Math.random() * 2.5 : 0.8 + Math.random() * 1.6,
        alpha: burst ? 1 : 0.25 + Math.random() * 0.5,
        decay: burst ? 0.015 + Math.random() * 0.015 : 0,
        burst
      };
    }

    for (let i = 0; i < AMBIENT_COUNT; i++) {
      particles.push(createParticle());
    }

    window.spawnParticleBurst = function spawnBurst(x, y, count = 34) {
      if (reducedMotion) return;
      for (let i = 0; i < count; i++) {
        particles.push(createParticle(x, y, true));
      }
    };

    window.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a, input, textarea, select")) return;
      window.spawnParticleBurst(e.clientX, e.clientY, 22);
    });

    function render() {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.burst) {
          p.vx *= 0.97;
          p.vy *= 0.97;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }
        } else {
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 235, 255, ${p.alpha})`;
        ctx.fill();
      }

      if (!reducedMotion) {
        requestAnimationFrame(render);
      }
    }

    render();
  }
})();
