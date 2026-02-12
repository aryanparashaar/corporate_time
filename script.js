/* ================= CONFIG & INITIALIZATION ================= */
const yesBtn = document.getElementById("yes");
const noBtn = document.getElementById("no");
const wrapper = document.querySelector(".btn-wrapper");

// Physics State
let posX = 0; // Relative to center
let posY = 0;
let velX = 0;
let velY = 0;
let panicIntensity = 0;

// Cursor Tracking
let lastMouseX = 0;
let lastMouseY = 0;
let lastTime = performance.now();

const repelRadius = 200; 
const strength = 0.8;    
const friction = 0.92;   

/* ================= YES BUTTON LOGIC ================= */
yesBtn.addEventListener("click", () => {
  document.body.style.transition = "opacity 0.6s ease";
  document.body.style.opacity = "0";

  setTimeout(() => {
    document.body.innerHTML = `
      <div style="height:100vh; width:100vw; display:flex; flex-direction:column; align-items:center; justify-content:center; background:linear-gradient(135deg,#ff9a9e,#fad0c4); color:white; text-align:center; font-family:sans-serif; overflow:hidden; position:relative;">
        <canvas id="confetti-canvas" style="position:absolute; top:0; left:0; width:100%; height:100%; pointer-events:none; z-index:0;"></canvas>
        
        <div style="position:relative; z-index:1;">
          <h1 style="font-size:3.5rem; margin:0; padding-bottom:5px; align-items:center; filter: drop-shadow(0 5px 15px rgba(0,0,0,0.1));">Yayyy! 💕🥰</h1>
          <div style="background:white; color:#870808; padding:14px 32px; border-radius:50px; font-size:1.4rem; font-weight:800; margin-top:5px; box-shadow:0 15px 35px rgba(0,0,0,0.1);">
            The smart choice for brands that want to grow.
          </div>
        </div>
      </div>
    `;
    document.body.style.opacity = "1";

    // --- HURRAY PARTICLES ANIMATION ---
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles = [];
    const colors = ['#ffffff', '#ffedbc', '#ff9a9e', '#fad0c4', '#ff4d4d'];

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + Math.random() * 100; // Start from bottom
        this.size = Math.random() * 8 + 4;
        this.speedY = Math.random() * -15 - 5; // Shoot up
        this.speedX = Math.random() * 6 - 3;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 10 - 5;
        this.gravity = 0.2;
      }
      update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.speedY += this.gravity; // Gravity pulls them back down
        this.rotation += this.rotationSpeed;
      }
      draw() {
        ctx.fillStyle = this.color;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation * Math.PI / 180);
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
      }
    }

    // Create a burst of particles
    for (let i = 0; i < 150; i++) {
      particles.push(new Particle());
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, index) => {
        p.update();
        p.draw();
        // Remove particles that fall off screen
        if (p.y > canvas.height + 100) particles.splice(index, 1);
      });
      if (particles.length > 0) {
        requestAnimationFrame(animate);
      }
    }
    animate();
    
  }, 600);
});

/* ================= NO BUTTON PHYSICS ================= */

let noLastMouseX = 0;
let noLastMouseY = 0;
let noLastTime = performance.now();

wrapper.addEventListener("mousemove", (e) => {
  const rect = noBtn.getBoundingClientRect();

  const btnCenterX = rect.left + rect.width / 2;
  const btnCenterY = rect.top + rect.height / 2;

  const dx = btnCenterX - e.clientX;
  const dy = btnCenterY - e.clientY;

  const distance = Math.sqrt(dx * dx + dy * dy);
  if (distance < 1) return;

  /* ---- MAGNET REPULSION ---- */
  if (distance < repelRadius) {
    const force = (repelRadius - distance) / repelRadius;
    velX += (dx / distance) * force * strength * 8;
    velY += (dy / distance) * force * strength * 8;
  }

  /* ---- PANIC BASED ON CURSOR SPEED ---- */
  const now = performance.now();
  const dt = now - noLastTime || 16;

  const mouseDX = e.clientX - noLastMouseX;
  const mouseDY = e.clientY - noLastMouseY;

  const speed = Math.sqrt(mouseDX * mouseDX + mouseDY * mouseDY) / dt;

  if (speed > 0.7) {
    panicIntensity = Math.min(10, panicIntensity + speed * 3);
  }

  noLastMouseX = e.clientX;
  noLastMouseY = e.clientY;
  noLastTime = now;
});


/* ---- ESCAPE IF TOUCHED ---- */
noBtn.addEventListener("mouseover", () => {
  velX += (Math.random() - 0.5) * 25;
  velY += (Math.random() - 0.5) * 25;
  panicIntensity = 12;
});


function animateNo() {

  /* ---- MOTION ---- */
  posX += velX;
  posY += velY;

  velX *= friction;
  velY *= friction;

  /* ---- SOFT CONSTRAINTS ---- */
  const limitX = (wrapper.clientWidth - noBtn.clientWidth) / 2;
  const limitY = (wrapper.clientHeight - noBtn.clientHeight) / 2;

  if (Math.abs(posX) > limitX) {
    posX = Math.sign(posX) * limitX;
    velX *= -0.4;
  }

  if (Math.abs(posY) > limitY) {
    posY = Math.sign(posY) * limitY;
    velY *= -0.4;
  }

  /* ---- MICRO PANIC VIBRATION ---- */
  const shake = panicIntensity * panicIntensity * 0.015;
  const shakeX = (Math.random() - 0.5) * shake;
  const shakeY = (Math.random() - 0.5) * shake;

  noBtn.style.transform = `translate(${posX + shakeX}px, ${posY + shakeY}px)`;

  /* ---- CALM DECAY ---- */
  panicIntensity *= 0.92;

  requestAnimationFrame(animateNo);
}

animateNo();
