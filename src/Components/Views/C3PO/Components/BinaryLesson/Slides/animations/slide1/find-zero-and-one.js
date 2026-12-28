import gsap from "gsap";
import { getRandomArrayElement } from "../../../../../../../../utils/utils";
import { getBoundsRelativeToParent } from "../../../../../../../GameStage/utils";
import { getGameControl } from "../utils";
export const findZeroAndOne = (ref, slide, sound) => {
  const { cueSoundFx, fx } = sound;
  const tl = gsap.timeline({ paused: true });
  const gameControl = getGameControl(ref);
  const bits = Array.from(ref.current.querySelectorAll(".bit"));
  const zeros = bits.filter((b) => b.dataset.bit == "0");
  const ones = bits.filter((b) => b.dataset.bit == "1");
  const { zero, one } = findRandomZeroAndOne(zeros, bits);
  // fade all zeros and ones
  [...zeros, ...ones].forEach((bit) => {
    tl.to(bit, { opacity: 0.5, duration: 0.2 }, 0);
  });
  // highlight random zero and one
  tl.to(zero, {
    scale: 2,
    opacity: 1,
    y: "-10%",
    duration: 0.5,
    delay: 0.15,
    onStart: () => cueSoundFx(fx.flick),
  });
  tl.to(one, {
    scale: 2,
    opacity: 1,
    y: "-10%",
    duration: 0.5,
    delay: 0.15,
    onStart: () => cueSoundFx(fx.flick),
  });
  // move them to center
  tl.addLabel("move");
  tl.add(moveBitToCenterTimeline(zero, -20), "move");
  tl.addLabel("after zero moves");
  tl.add(moveBitToCenterTimeline(one, 20), "move + 0.5");
  tl.addLabel("after one moves");
  tl.add(fadeoutBits(zeros), "after one moves");
  tl.add(fadeoutBits(ones), "after one moves");

  return tl;
};

const fadeoutBits = (bits) => {
  const tl = gsap.timeline();
  bits.forEach((bit) => {
    tl.to(bit, { opacity: 0, duration: 1 }, 0);
  });
  return tl;
};

const findRandomZeroAndOne = (zeros, bits) => {
  const randomZero = getRandomArrayElement(
    zeros.slice(0, (zeros.length - 1) / 2),
  );
  // find a 1 after the random zero element
  const findIndex = bits.findIndex((b) => b === randomZero);
  const onesAfterZeo = bits
    .slice(findIndex)
    .filter((b) => b.dataset.bit === "1");
  const randomOne = getRandomArrayElement(onesAfterZeo);
  return {
    one: randomOne,
    zero: randomZero,
  };
};

const moveBitToCenterTimeline = (bit, offsetXPercent = 0, playSound) => {
  const duration = 0.5;
  const parent = bit.closest(".slide");
  const relativeBounds = getBoundsRelativeToParent(bit, parent);
  const clone = bit.cloneNode(true);
  clone.classList.add("highlighted-bit");
  const tl = gsap.timeline({
    onStart: () => {
      const scale = gsap.getProperty(bit, "scale");
      gsap.set(clone, { scale });
      if (playSound instanceof Function) {
        playSound();
      }
    },
  });

  gsap.set(clone, {
    opacity: 0,
    position: "absolute",
    left: `${relativeBounds.leftPercent * 100}%`,
    top: `${relativeBounds.topPercent * 100}%`,
  });

  parent.append(clone);

  tl.to(clone, {
    onStart() {
      gsap.set(bit, { opacity: 0 });
      gsap.set(clone, { opacity: 1 });
    },
    left: "50%",
    top: "50%",
    marginLeft: `${offsetXPercent}px`,
    x: `-50%`,
    y: "-50%",
    duration,
    delay: 0,
  });
  return tl;
};
