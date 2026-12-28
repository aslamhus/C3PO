import gsap from "gsap";

export const displayBits = (
  ref,
  slide,
  sound,
  selector = ".bit-container",
  soundEffect = "chirp",
) => {
  const { cueSoundFx, fx } = sound;
  // const gameControl = getGameControl(ref);
  const bits = ref.current.querySelectorAll(selector);
  if (!bits.length) {
    // throw new Error("No bits were found to display with selector " + selector);
  }
  // debugger;
  const tl = gsap.timeline({ paused: true });
  const totalDuration = 2.5;
  const isBit = bits[0].textContent?.length == 1;
  let totalBits = bits.length;
  if (!isBit) {
    totalBits *= 8;
  }
  let bitFadeInDuration = totalDuration / totalBits;
  if (bitFadeInDuration > 0.05) bitFadeInDuration = 0.05;
  const individualDurationTooShort = bitFadeInDuration < 0.03;

  const params = [
    bits,
    bitFadeInDuration,
    {
      onStart() {
        cueSoundFx(fx[soundEffect]);
      },
    },
  ];
  // console.log("displayBIts", {
  //   totalBits,
  //   bitFadeInDuration,
  //   individualDurationTooShort,
  //   bits,
  //   totalDuration,
  // });
  if (isBit || individualDurationTooShort) {
    tl.add(fadeInBits(...params));
  } else {
    tl.add(createAndFadeInBits(...params));
  }
  return tl;
};

/**
 * Fade in bits (when you supply a node list of bits)
 * @param {*} bits
 * @param {*} duration
 * @param {*} param2
 * @returns
 */
const fadeInBits = (bits, duration, { onStart }) => {
  console.log("fade in bits");
  const tl = gsap.timeline();
  Array.from(bits).forEach((bit, index) =>
    tl.add(fadeIn(bit, duration, { onStart })),
  );
  return tl;
};

/**
 * Create bits for each byte then fade them in
 * @param {*} bytes
 * @param {*} duration
 * @param {*} param2
 * @returns
 */
const createAndFadeInBits = (bytes, duration, { onStart }) => {
  const tl = gsap.timeline();
  Array.from(bytes).forEach((byte) => {
    const bits = byte.textContent.split("");
    const byteParent = byte.parentElement;
    tl.call(() => {
      byte.style.opacity = "0";
    });
    bits.forEach((bit, index) => {
      const span = createSpan(byte, bit);
      span.style.left = `${(index / 8) * 100}%`;
      tl.call(() => byteParent.append(span));

      tl.add(fadeIn(span, duration, { onStart }));
    });
  });
  tl.call(revert, [bytes]);
  return tl;
};

const createSpan = (parent, textContent) => {
  const span = document.createElement("span");
  span.className = "bit display-bit";
  span.style.position = "absolute";
  span.style.opacity = 0;
  span.textContent = textContent;
  return span;
};

/**
 * revert (remove display bit and show original byte-bit)
 */
const revert = (bytes) => {
  const binaryMessage = bytes[0].closest(".binary-message");
  const allCreatedSpans = binaryMessage.querySelectorAll(".display-bit");
  allCreatedSpans.forEach((span, index) => {
    const parent = span.parentElement;
    span.remove();
    const original = parent.querySelector("span");
    original.style.removeProperty("opacity");
  });
};

const fadeIn = (el, duration, { onStart }) => {
  const tl = gsap.timeline();
  tl.fromTo(
    el,
    { opacity: 0, y: "20%" },
    {
      opacity: 1,
      y: 0,
      duration,
      ease: "elastic.inOut",
      onStart,
    },
  );
  return tl;
};
