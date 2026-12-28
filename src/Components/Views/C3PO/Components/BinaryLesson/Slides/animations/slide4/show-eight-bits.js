import gsap from "gsap";
import { displayBits } from "../slide1/display-bits";
export const showEightBits = (ref, slide, sound) => {
  return displayBits(ref, slide, sound, ".eight-bits .bit-container", "chirp");
  const { cueSoundFx, fx } = sound;
  const bits = ref.current.querySelectorAll(".eight-bits .bit-container");
  const tl = gsap.timeline({ paused: true });
  alert("hi");
  Array.from(bits).forEach((bit) => {
    console.log("bit", bit);
    tl.to(bit, { opacity: 1, duration: 0.075 }, 0);
    tl.fromTo(
      bit,

      {
        opacity: 1,
        y: 0,
        duration: 0.05,
        ease: "elastic.inOut",
        onStart: () => cueSoundFx(fx.chirp),
      },
    );
  });
  return tl;
};
