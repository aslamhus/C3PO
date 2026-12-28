import gsap from "gsap";
import { createTitle, CUSTOM_EVENTS } from "../utils";
import { jump } from "../common/jump";
export const showBitTitle = (ref, slide, sound, bit = 0) => {
  const { cueSoundFx, fx } = sound;
  const bitTitle = createTitle("bit", "BIT");
  gsap.set(bitTitle, { opacity: 0, scale: 0.25, y: "100%", x: "-50%" });
  const highlightedBits = ref.current.querySelectorAll(".highlighted-bit");
  const [bitContainer] = Array.from(highlightedBits).filter(
    (b) => b.dataset.bit == bit,
  );
  bitContainer.append(bitTitle);
  const target = bitContainer.querySelector(".bit-text");

  const tl = jump(target, () => cueSoundFx(fx.controlBoardBlip));
  tl.to(
    bitTitle,
    {
      y: 0,
      x: "-50%",
      scale: 1,
      opacity: 1,
      duration: 0.5,
      ease: "power1.in",
    },
    "stretch-=0.1",
  );
  tl.timeScale(1.25);
  // tl[CUSTOM_EVENTS.beforeNextSlide] = async () => {

  //   const tl = gsap.timeline()
  //   bitTitle
  // };

  return tl;
};
