import gsap from "gsap";
import JumbleByte from "./classes/JumbleByte";
import bitZero from "@images/bit-0.png";
import bitOne from "@images/bit-1.png";
import { getRandomArrayElement } from "../../../../../../../../utils/utils";
export const jumble = (ref, slideIndex, sound) => {
  const { cueSoundFx, fx } = sound;
  const canvas = document.createElement("canvas");
  const parent = ref.current.closest(".binary-lesson");
  parent.append(canvas);
  const parentBounds = parent.getBoundingClientRect();
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.position = "absolute";
  canvas.className = "jumble-canvas";
  canvas.height = parentBounds.height;
  canvas.width = parentBounds.width;
  const byteJumble = byteJumbleAnimation(canvas, sound);

  const tl = gsap.timeline({
    onStart() {
      cueSoundFx(fx.pazaakLose);
      byteJumble.start(canvas);
      pushDecodedChar(ref);
    },
    onComplete() {
      // byteJumble.stop();
    },
  });
  tl.to({}, { duration: 5 });
  return tl;
};

const loadSprite = (src) => {
  return new Promise((resolve) => {
    const sprite = new Image();
    sprite.width = 20;
    sprite.height = 37;
    sprite.onload = () => {
      resolve(sprite);
    };
    sprite.src = src;
  });
};

/**
 *
 * @param {HTMLCanvasElement} canvas
 * @returns
 */
const byteJumbleAnimation = (canvas, sound) => {
  let animationFrame = null;
  const totalBytes = 100;
  const speed = 1;
  const size = 3;
  let ended = false;
  let frames = 0;
  const ctx = canvas.getContext("2d");
  let bytes = [];
  let byteAnimationsComplete = 0;

  const start = async () => {
    const sprites = [await loadSprite(bitZero), await loadSprite(bitOne)];
    bytes = Array.from({ length: totalBytes }).map((_, index) => {
      const sprite = getRandomArrayElement(sprites);
      return new JumbleByte(canvas, sprite, {
        speed,
        size,
        onCollide() {
          //   cueSoundFx(fx.flick);
        },
        onStart() {},
        onComplete() {
          pollAnimationComplete();
        },
      });
    });
    draw();
  };

  const pollAnimationComplete = () => {
    byteAnimationsComplete++;
    if (byteAnimationsComplete == bytes.length) {
      stop();
    }
  };

  const draw = () => {
    if (ended) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    bytes.length && bytes.forEach((b) => b.draw(ctx));

    animationFrame = window.requestAnimationFrame(draw);
  };

  const destroy = () => {
    ended = true;
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
      return;
    }
    animationFrame = null;
  };
  const stop = () => {
    destroy();
  };

  const reset = () => {};

  return { start, stop, reset };
};

const pushDecodedChar = (ref) => {
  const transformedByte = ref.current.querySelector(".transformed-byte");
  const tl = gsap.timeline();
  tl.to(transformedByte, {
    y: "200%",
    x: "-100%",
    rotate: "+=360deg",
    opacity: 0,
    duration: 0.45,
  });
  return tl.play();
};
