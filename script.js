/* ======================================================
   POAI — JavaScript
   Cursor, Canvas, Navigation, Animations
   ====================================================== */

// ===== CUSTOM CURSOR =====
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');
let mouseX = 0, mouseY = 0, fX = 0, fY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top = mouseY + 'px';
});

function animFollower() {
  fX += (mouseX - fX) * 0.12;
  fY += (mouseY - fY) * 0.12;
  follower.style.left = fX + 'px';
  follower.style.top = fY + 'px';
  requestAnimationFrame(animFollower);
}
animFollower();

document.querySelectorAll('button, a, .nav-logo, .footer-logo, .prof-card, .analogy-card, .principle-card, .tech-card, .pl-card').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});

// ===== HERO CANVAS — PARTICLE NETWORK =====
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], animId;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const NUM = Math.min(60, Math.floor(window.innerWidth / 20));
  for (let i = 0; i < NUM; i++) {
    particles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.4 + 0.1
    });
  }

  let mx = -9999, my = -9999;
  document.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mx = e.clientX - rect.left;
    my = e.clientY - rect.top;
  });

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,0,0,${p.opacity})`;
      ctx.fill();
    });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0,0,0,${0.05 * (1 - dist / 130)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
      // Mouse interaction
      const dx = particles[i].x - mx;
      const dy = particles[i].y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(0,0,0,${0.15 * (1 - dist / 120)})`;
        ctx.lineWidth = 0.8;
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(mx, my);
        ctx.stroke();
      }
    }
    animId = requestAnimationFrame(draw);
  }
  draw();
  return () => cancelAnimationFrame(animId);
}

let cancelCanvas = initHeroCanvas();

// ===== NAV SCROLL =====
const nav = document.getElementById('main-nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== PAGE NAVIGATION =====
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + name);
  if (!target) return;
  target.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'instant' });

  // Update nav
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === name);
  });

  // Re-init canvas if home
  if (name === 'home') {
    if (cancelCanvas) cancelCanvas();
    setTimeout(() => { cancelCanvas = initHeroCanvas(); }, 100);
  }

  // Re-observe reveals
  setTimeout(() => {
    target.querySelectorAll('.reveal:not(.on)').forEach(el => revealObserver.observe(el));
  }, 50);
}

// ===== MOBILE NAV =====
function openMobNav() {
  document.getElementById('mob-nav').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeMobNav() {
  document.getElementById('mob-nav').classList.remove('open');
  document.body.style.overflow = '';
}

// ===== SCROLL REVEAL =====
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const siblings = el.parentElement?.querySelectorAll('.reveal:not(.on)');
    if (siblings && siblings.length > 1) {
      let delay = 0;
      siblings.forEach(s => {
        if (!s.classList.contains('on')) {
          s.style.transitionDelay = delay + 'ms';
          delay += 80;
        }
      });
    }
    el.classList.add('on');
    revealObserver.unobserve(el);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ===== PIPELINE ACTIVE STATE =====
document.querySelectorAll('.pl-item').forEach((item, i) => {
  item.style.transitionDelay = (i * 0.05) + 's';
});

// ===== COUNTER ANIMATION =====
function animateCounter(el, target, duration = 1500) {
  let start = null;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.hs-num').forEach(el => {
      const val = parseInt(el.textContent);
      animateCounter(el, val);
    });
    statsObserver.unobserve(entry.target);
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

// ===== MARQUEE PAUSE ON HOVER =====
const marqueeInner = document.getElementById('marquee');
if (marqueeInner) {
  marqueeInner.parentElement.addEventListener('mouseenter', () => {
    marqueeInner.style.animationPlayState = 'paused';
  });
  marqueeInner.parentElement.addEventListener('mouseleave', () => {
    marqueeInner.style.animationPlayState = 'running';
  });
}

// ===== PIPELINE PROGRESS LINE =====
function updatePipelineProgress() {
  const pipeline = document.querySelector('.pt-line');
  if (!pipeline || !document.getElementById('page-pipeline').classList.contains('active')) return;
  const items = document.querySelectorAll('.pl-item');
  let lastVisible = 0;
  items.forEach((item, i) => {
    const rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.7) lastVisible = i;
  });
  const pct = items.length > 1 ? (lastVisible / (items.length - 1)) * 100 : 0;
  pipeline.style.background = `linear-gradient(to bottom, #080808 ${pct}%, #e0dbd2 ${pct}%)`;
}
window.addEventListener('scroll', updatePipelineProgress);

// ===== SMOOTH REVEAL FOR ACTIVE PAGE ON LOAD =====
window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('#page-home .reveal').forEach(el => revealObserver.observe(el));
});

// ===== ROADMAP PHASE CARDS ENTRANCE =====
document.querySelectorAll('.phase-card').forEach((card, i) => {
  card.style.transitionDelay = '';
});

// ===== KEYBOARD NAV =====
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMobNav();
});

// ===== IMAGE FALLBACK (for when opened without server) =====
// If logo fails to load, show text fallback
document.querySelectorAll('img[alt="POAI"]').forEach(img => {
  img.addEventListener('error', function() {
    const span = document.createElement('span');
    span.textContent = 'POAI';
    span.style.cssText = 'font-family:serif;font-size:1.4rem;font-weight:300;letter-spacing:0.05em;';
    this.parentNode.replaceChild(span, this);
  });
});

// ===== TILT EFFECT ON CARDS =====
document.querySelectorAll('.tech-card, .phase-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
    card.style.transform = `perspective(600px) rotateX(${-y}deg) rotateY(${x}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ===== MAGNETIC BUTTONS =====
document.querySelectorAll('.btn-primary, .btn-ghost').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.2;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.2;
    btn.style.transform = `translate(${x}px, ${y}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
});
