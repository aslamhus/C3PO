import gsap from "gsap";
export const decodeByte = (ref, slide, sound) => {
  const { cueSoundFx, fx } = sound;
  const tl = gsap.timeline();
  const byte = ref.current.querySelector(
    ".byte:not(.decoded):not(.original-byte)",
  );
  const bits = Array.from(byte.querySelectorAll(".bit-container"));
  const parentBounds = byte.getBoundingClientRect();
  const bitWidth = bits[0].getBoundingClientRect().width;
  const midPoint = parentBounds.width / 2;
  const destination = midPoint - bitWidth / 2;
  const scaleDifference = parentBounds.width / byte.offsetWidth;
  const bitTransformation = {
    duration: 0.1,
    delay: 0.01,
  };
  // move all the bits to center
  bits.forEach((bit, index) => {
    tl.add(
      moveBitToCenter(
        bit,
        parentBounds,
        destination,
        scaleDifference,
        {
          duration: bitTransformation.duration,
          onStart() {
            cueSoundFx(fx.powerUpFast);
          },
        },
        index * 0.1,
      ),
    );
  });
  // explode bits and transform into char
  tl.add(
    transformIntoChar(byte, {
      onStart() {
        cueSoundFx(fx.heal);
      },
    }),
  );
  return tl;
};

const transformIntoChar = (byte, { onStart = () => {} }) => {
  const char = byte.dataset.char;
  // create decoded char element
  const charDiv = document.createElement("div");
  charDiv.className = "transform-char";
  gsap.set(charDiv, { opacity: 0, scale: 0 });
  const span = document.createElement("span");
  span.textContent = char;
  charDiv.append(span);
  byte.append(charDiv);
  // find the byte title
  const byteTitle = byte.querySelector(".byte-title");
  // create timeline
  const tl = gsap.timeline();
  tl.to(charDiv, { opacity: 1, scale: 2, ease: "bounce.out", duration: 0.5 });
  tl.to(
    byteTitle,
    {
      opacity: 0,
      rotate: "360deg",
      y: "-500%",
      duration: 0.5,
      onComplete() {
        byteTitle.remove();
      },
    },
    0,
  );
  // explode all energy circles

  const energyCircles = Array.from(byte.querySelectorAll(".energy-circle"));
  const radians = 360 / energyCircles.length;
  energyCircles.forEach((circle, index) => {
    const r = radians * index;
    const bitText = circle.parentElement.querySelector(".bit-text");
    // tl.to(bitText, { rotate: `${r}deg`, duration: 0.01 });

    tl.add(
      explodeEnergyCircle(circle, bitText, {
        duration: 0.3,
        onStart() {
          gsap.set(circle.parentElement, { rotate: `${r}deg` });
          onStart();
        },
      }),
      0,
    );
  });
  tl.timeScale(0.5);
  return tl;
};

const explodeEnergyCircle = (
  circle,
  bitText,
  { duration = 0.5, onStart = () => {} },
) => {
  const tl = gsap.timeline({ onStart });
  tl.to(circle, { x: "1000%", opacity: 1, duration });
  tl.to(bitText, { x: "1000%", opacity: 1, duration }, 0);
  tl.addLabel("end");
  const fadeOutDuration = duration / 2;
  tl.to(bitText, { rotate: "+=360deg", scale: 1.5, duration }, 0);
  tl.to(
    circle,
    { opacity: 0, duration: fadeOutDuration },
    `end-=${fadeOutDuration}`,
  );
  tl.to(
    bitText,
    { opacity: 0, duration: fadeOutDuration },
    `end-=${fadeOutDuration}`,
  );
  tl.to(
    circle.querySelector("span"),
    {
      backgroundColor: "var(--highlight-yellow)",
      duration: 0.2,
    },
    0.1,
  );
  return tl;
};

const moveBitToCenter = (
  b,
  parentBounds,
  destination,
  scaleDifference,
  { duration = 1, onStart = () => {} },
) => {
  const bitBounds = b.getBoundingClientRect();
  const currentX = bitBounds.x - parentBounds.x;
  const targetX = (destination - currentX) / scaleDifference;
  const xPercent = (targetX / (bitBounds.width / scaleDifference)) * 100;
  const tl = gsap.timeline();
  tl.add(transformBitIntoEnergy(b, { duration }), 0);
  tl.to(
    b,
    {
      //   x: targetX,
      x: `${xPercent}%`,
      duration,
      ease: "circ",
      onStart,
    },
    0,
  );
  tl.timeScale(1);
  return tl;
};

const transformBitIntoEnergy = (bit, { duration = 1 }) => {
  const tl = gsap.timeline();
  // create and append energy circle
  const energyCircle = document.createElement("div");
  const span = document.createElement("span");
  energyCircle.append(span);
  gsap.set(energyCircle, {
    opacity: 0,
    //
    scale: 0.1,
  });
  energyCircle.classList.add("energy-circle");
  bit.append(energyCircle);
  // grow and fade in energy
  tl.to(energyCircle, { opacity: 1, scale: 1, duration }, 0);

  // fade text
  const bitText = bit.querySelector(".bit-text");
  tl.to(bitText, { opacity: 0, scale: 0.5, duration }, 0);

  return tl;
};
