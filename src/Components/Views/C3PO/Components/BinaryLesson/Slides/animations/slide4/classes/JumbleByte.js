/**
 * Thanks to @https://burakkanber.com/blog/modeling-physics-javascript-gravity-and-drag/
 * for this great physics tutorial
 */

class JumbleByte {
  /** @type {HTMLImageElement}  */
  img;

  constructor(
    canvas,
    img,
    { speed, size = 5, onStart = null, onCollide = null, onComplete },
    bytes,
  ) {
    this.speed = speed ?? 1;
    this.size = size ?? 5;
    this.defaultSize = this.size;
    this.size = this.getRandomNumber(Math.ceil(this.size / 2), this.size);
    this.img = img;
    this.aspectRatio = this.img.naturalWidth / this.img.naturalHeight;

    this.width = (this.size / 100) * canvas.width;
    this.height = this.width / this.aspectRatio;
    this.maxX = canvas.width - this.img.width;
    this.minX = 0;
    this.maxY = canvas.height;
    this.minY = 0;
    this.PPM = 100;
    this.bytes = bytes;
    this.onStart = onStart;
    this.onCollide = onCollide;
    this.onComplete = onComplete;
    this.played = false;
    const colorRange = [0.98, 1.01];
    const rgb = [
      this.getRandomNumber(...colorRange),
      this.getRandomNumber(...colorRange),
      this.getRandomNumber(...colorRange),
    ];
    this.colourizedImage = this.colourize(img, ...rgb);
    this.position = {
      x: this.getRandomNumber(0, this.maxX),
      y: this.getRandomNumber(-50, 0),
      rotate: 0,
    };
    this.rotationDirection = -1;
    this.velocity = {
      x: this.getRandomNumber(0, 50),
      y: this.getRandomNumber(0, 20),
    };
    this.mass = 0.3;
    this.restituion = -0.5;
    this.area = (this.width * this.height) / 5000; // note: figure out area relative to canvas
    this.atmos = {
      Cd: 0.47, // Dimensionless
      rho: 1.22, //kg / m^3
      ag: 9.81, // gravity
    };

    this.moveState = {
      landed: false,
      rest: false,
      complete: false,
    };
  }

  handleStart() {
    this.played = true;
    if (this.onStart instanceof Function) {
      this.onStart();
    }
  }

  handleCollision() {
    if (this.moveState.rest) return;
    if (this.onCollide instanceof Function) {
      this.onCollide();
    }
  }

  handleComplete() {
    if (this.moveState.complete) return;
    this.moveState.complete = true;
    if (this.onComplete instanceof Function) {
      this.onComplete();
    }
  }

  getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  move() {
    const framerate = 1 / 60;
    if (this.velocity.x === 0 && this.velocity.y === 0) {
      this.moveState.rest = true;

      return;
    }
    // Drag force: Fd = -1/2 * Cd * A * rho * v * v
    let Fx =
      -0.5 *
      this.atmos.Cd *
      this.area *
      this.atmos.rho *
      this.velocity.x *
      this.velocity.x *
      Math.sign(this.velocity.x);
    let Fy =
      -0.5 *
      this.atmos.Cd *
      this.area *
      this.atmos.rho *
      this.velocity.y *
      this.velocity.y *
      Math.sign(this.velocity.y);

    // calc acceleration
    const ax = Fx / this.mass;
    const ay = this.atmos.ag + Fy / this.mass;

    // get velocity
    this.vDelta -= this.velocity.y;
    this.velocity.x += ax * framerate;
    this.velocity.y += ay * framerate;

    // pixels per metre = 100
    this.position.x += this.velocity.x * framerate * this.PPM;
    this.position.y += this.velocity.y * framerate * this.PPM;

    // apply friction
    if (this.moveState.landed) {
      const friction = 0.35;
      const decelerate = friction * this.atmos.ag * framerate;

      if (Math.abs(this.velocity.x) <= decelerate) {
        this.velocity.x = 0;
      } else {
        this.rotationDirection = Math.sign(this.velocity.x);
        // use sign to apply force based on direction of velocity
        this.velocity.x -= Math.sign(this.velocity.x) * decelerate;
      }
    }

    this.detectBoundaries();
    this.detectCollisions();
  }

  rotate(deg, ctx) {
    ctx.save();
    // move to center of image
    ctx.translate(
      this.position.x + this.width / 2,
      this.position.y + this.height,
    );

    ctx.rotate((deg * Math.PI) / 180); // 90° counter-clockwise (left)
    ctx.drawImage(
      this.colourizedImage,
      -this.width / 2,
      -this.height,
      this.width,
      this.height,
    );
    ctx.restore();
  }

  collapse(ctx) {
    this.position.rotate += this.rotationDirection * 5;
    if (Math.abs(this.position.rotate) >= 180) {
      this.handleComplete();
      return;
    }

    this.rotate(this.position.rotate, ctx);
  }

  _c(ctx) {
    ctx.save();
    ctx.translate(
      this.position.x + this.width / 2,
      this.position.y + this.height / 2,
    );
    ctx.rotate(-Math.PI / 2); // 90° counter-clockwise (left)
    ctx.drawImage(
      this.colourizedImage,
      -this.width / 2,
      -this.height / 2,
      this.width,
      this.height,
    );
    ctx.restore();
  }

  detectBoundaries() {
    if (this.position.y > this.maxY - this.height) {
      this.velocity.y *= this.restituion;
      this.position.y = this.maxY - this.height;

      if (Math.abs(this.velocity.y) < 0.07) {
        this.velocity.y = 0;
        this.moveState.landed = true;
      }
    } else {
      this.moveState.landed = false;
    }
    if (this.position.x > this.maxX - this.width) {
      this.velocity.x *= this.restituion;
      this.position.x = this.maxX - this.width;
    }
    if (this.position.x < this.minX) {
      this.velocity.x *= this.restituion;
      this.position.x = this.minX;
    }
  }

  detectCollisions() {}

  colourize(img, r, g, b) {
    const offscreenCanvas = new OffscreenCanvas(this.width, this.height);
    const offscreenCtx = offscreenCanvas.getContext("2d");

    offscreenCtx.drawImage(img, 0, 0, this.width, this.height);
    const imageData = offscreenCtx.getImageData(0, 0, this.width, this.height);

    for (let i = 0; i < imageData.data.length; i += 4) {
      imageData.data[i + 0] *= r;
      imageData.data[i + 1] *= g;
      imageData.data[i + 2] *= b;
    }

    offscreenCtx.putImageData(imageData, 0, 0);
    return offscreenCanvas;
  }

  /**
   *
   * @param {CanvasRenderingContext2D} ctx
   */
  draw(ctx) {
    if (this.moveState.complete) return;
    if (!this.played) {
      this.handleStart();
    }
    if (!this.moveState.rest) {
      this.move();
      ctx.drawImage(
        this.colourizedImage,
        this.position.x,
        this.position.y,
        this.width,
        this.height,
      );
    } else {
      this.collapse(ctx);
    }
  }
}
export default JumbleByte;
