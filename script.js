const canvas = document.getElementById("effects");
const ctx = canvas.getContext("2d");
const sound = document.getElementById("fireSound");

canvas.width = innerWidth;
canvas.height = innerHeight;

addEventListener("resize", () => {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
});

/* ================= SNOWFLAKES ================= */
const flakes = Array.from({ length: 180 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 3 + 1,
    s: Math.random() * 1 + 0.5,
    drift: Math.random() * 1 - 0.5
}));

function drawSnowflakes() {
    ctx.fillStyle = "white";
    flakes.forEach(f => {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();

        f.y += f.s;
        f.x += Math.sin(f.y * 0.01) * f.drift;

        if (f.y > canvas.height) {
            f.y = -5;
            f.x = Math.random() * canvas.width;
        }
    });
}

/* ================= FIREWORKS ================= */
class Rocket {
    constructor(x) {
        this.x = x;
        this.y = canvas.height;
        this.speed = Math.random() * 4 + 6;
        this.exploded = false;
    }

    update() {
        this.y -= this.speed;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = "white";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "white";
        ctx.fill();

        if (this.y < canvas.height * 0.4) {
            this.exploded = true;
            explosions.push(new Explosion(this.x, this.y));
            sound.currentTime = 0;
            sound.play();
        }
    }
}

class Explosion {
    constructor(x, y) {
        this.particles = [];
        const colors = ["red", "yellow", "cyan", "lime", "magenta", "orange"];
        for (let i = 0; i < 80; i++) {
            this.particles.push({
                x,
                y,
                a: Math.random() * Math.PI * 2,
                s: Math.random() * 4 + 2,
                l: 80,
                c: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    update() {
        this.particles.forEach(p => {
            p.x += Math.cos(p.a) * p.s;
            p.y += Math.sin(p.a) * p.s;
            p.l--;

            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = p.c;
            ctx.shadowBlur = 15;
            ctx.shadowColor = p.c;
            ctx.fill();
        });

        this.particles = this.particles.filter(p => p.l > 0);
    }
}

let rockets = [];
let explosions = [];

setInterval(() => {
    rockets.push(new Rocket(Math.random() * canvas.width));
}, 1200);

/* ================= PURPLE DRAGON ================= */
const dragon = document.getElementById("dragon");
let dx = innerWidth / 2, dy = innerHeight / 2;
let tx = dx, ty = dy;

function dragonLoop() {
    dx += (tx - dx) * 0.15;
    dy += (ty - dy) * 0.15;
    dragon.style.left = dx + "px";
    dragon.style.top = dy + "px";
    requestAnimationFrame(dragonLoop);
}
dragonLoop();

function tail(x, y) {
    const p = document.createElement("div");
    p.className = "dragon-particle";
    p.style.left = x + "px";
    p.style.top = y + "px";
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 600);
}

addEventListener("mousemove", e => {
    tx = e.clientX;
    ty = e.clientY;
    tail(tx, ty);
});

addEventListener("touchmove", e => {
    const t = e.touches[0];
    tx = t.clientX;
    ty = t.clientY;
    tail(tx, ty);
}, { passive: true });

/* ================= MAIN LOOP ================= */
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawSnowflakes();

    rockets.forEach(r => r.update());
    rockets = rockets.filter(r => !r.exploded);

    explosions.forEach(e => e.update());
    explosions = explosions.filter(e => e.particles.length > 0);

    requestAnimationFrame(animate);
}
animate();
