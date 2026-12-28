import gsap from "gsap";

export const getTimeline = (
  byteRef,
  colors,
  options = {
    delay: 0.1,
    duration: 0.3,
    onStart: null,
    onComplete: null,
    onUpdate: null,
  },
) => {
  const { delay, duration, onStart, onComplete, onUpdate } = options;
  const tl = gsap.timeline({
    delay,
    paused: true,
    onStart,
    onUpdate,
  });

  // reverse array without repeating last color.
  const el = byteRef.current.querySelector(".byte-bits");
  colors.push(...[...colors].reverse().slice(1));

  colors.forEach((color) =>
    tl.to(el, {
      "--angle": "90deg",
      "--c1": color,
      "--c2": "#044366",
      // backgroundColor: color,
      duration,
    }),
  );
  tl.set(el, { backgroundColor: "transparent" });
  //   tl.pause();
  tl.eventCallback("onComplete", (...args) => {
    gsap.set(el, { clearProps: "all" });
    if (onComplete instanceof Function) {
      onComplete(...args);
    }
  });
  return tl;
};

export const animateDecode = (byteRef, options = {}) => {
  options.color = options.color || "yellow";
  options.delay = options.delay || 0;
  options.duration = options.duration || 1;
  options.fadeOutDuration = options.fadeOutDuration || 0.3;
  options.fadeOutDelay = options.fadeOutDelay || 5;
  const { color, delay, duration, fadeOutDuration, fadeOutDelay } = options;

  gsap.to(byteRef.current, { backgroundColor: color, duration, delay });
  gsap.to(byteRef.current, {
    backgroundColor: "transparent",
    delay: fadeOutDelay,
    duration: fadeOutDuration,
  });
};

const flattenBinaryDict = (dict) => {
  Object.keys(dict).reduce((acc, value) => {
    if (dict[value] instanceof Object) {
      Object.entries(dict[value]).forEach((entry) => {
        const [letter, binary] = entry;
        acc[binary] = letter;
      });
    }
    return acc;
  }, {});
};

export const createByteDecodedTimeline = (byte) => {
  const tl = gsap.timeline({
    paused: true,
    yoyo: 1,
  });
  tl.add(gsap.set(byte, { background: "red", color: "black" }, 0));
  tl.add(gsap.to(byte, { scale: 2, duration: 0.25 }));
  tl.add(
    gsap.to(byte, {
      scale: 1,
      duration: 0.25,
      background: "inherit",
    }),
  );
  tl.timeScale(1.2);
  return tl;
};
