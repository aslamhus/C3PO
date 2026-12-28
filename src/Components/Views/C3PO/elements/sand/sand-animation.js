import "./sand.scss";

export const animateSand = ({ minRadius, maxRadius }) => {
  let canvasDimensions = {
    width: 400,
    height: 600,
  };
  let animationFrame = null;
  let frames = 0;
  let canvas = null;

  /**
   * Create sand animation
   * @param {*} options
   * @returns {Object} - the sand controller
   */
  const createCanvas = () => {
    canvas = document.createElement("canvas");
    canvas.className = "sand-element";
    canvas.width = canvas.width;
    canvas.height = canvas.height;
    return canvas;
  };

  const sandController = {
    paused: true,
    ticker: null,
    time: 0,
    delay: 0,
    duration: 0.1,
    canvas: null,
    particleCount: 100,
    particles: [],
    startTicker() {
      this.time = 0;
      this.ticker = setInterval(() => {
        this.time += 0.08;
      }, 100);
    },

    createParticles() {
      this.particles = Array.from({ length: this.particleCount }).map(
        (_, i) => {
          return { ...sand.create() };
        },
      );
    },
    reset() {
      clearInterval(this.ticker);
      this.ticker = null;
      this.paused = true;
      this.particles.forEach((p) => p.reset());
    },
    play() {
      this.paused = false;
      this.startTicker();
    },
    remove() {
      this.reset();
    },
    draw(ctx) {
      if (this.paused) return;
      // if (this.time < this.delay) return;
      this.particles.forEach((p) => {
        p.move();
        p.draw(ctx);
      });
      if (this.time > this.duration + this.delay) {
        this.reset();
      }
    },
  };

  const sand = {
    time: 1,
    initialPos: { x: 50, y: 50 },
    x: 50,
    y: 50,
    minRadius: 0.5,
    maxRadius: 2,
    color: "#957d45df",
    speed: 7,
    setMinRadius(value) {
      if (isNaN(value)) return;
      this.minRadius = value;
    },
    setMaxRadius(value) {
      if (isNaN(value)) return;
      this.maxRadius = value;
    },
    create() {
      const x = 40 + Math.random() * 50;
      const y = 20 + Math.random() * 50;
      this.x = x;
      this.y = y;
      this.radius = Math.floor(
        Math.random() * (this.maxRadius - this.minRadius + 1) + this.minRadius,
      );
      this.initialPos = { x, y };
      return this;
    },
    draw(ctx) {
      this.time++;
      this.move();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2, true);
      ctx.closePath();
      ctx.fillStyle = this.color;
      ctx.fill();
    },
    move() {
      if (this.outsideBounds()) return;
      this.x += (1 * this.speed * this.time) / 20;
      this.y += (1 * this.speed * this.time) / 20;
    },
    reset() {
      this.time = 0;
      this.x = this.initialPos.x * Math.random(10);
      this.y = this.initialPos.y * Math.random(10);
    },
    outsideBounds() {
      if (this.x > canvasDimensions.width && this.y > canvasDimensions.height) {
        return true;
      }
      return false;
    },
  };

  const draw = () => {
    if (!canvas) {
      throw new Error(
        "SandAnimationError: Must call create canvas before drawing sand animation",
      );
    }
    const ctx = canvas.getContext("2d");
    ctx.globalCompositeOperation = "destination-over";
    ctx.clearRect(0, 0, canvasDimensions.width, canvasDimensions.height);
    sandController.draw(ctx);
    animationFrame = window.requestAnimationFrame(draw);
    frames++;
  };

  const destroy = () => {
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
    canvas.remove();
    sandController.remove();
  };

  const start = () => {
    sand.setMinRadius(minRadius);
    sand.setMaxRadius(maxRadius);
    sandController.createParticles();
    draw();
  };

  return {
    destroy,
    start,
    createCanvas,
    sandController,
  };
};
