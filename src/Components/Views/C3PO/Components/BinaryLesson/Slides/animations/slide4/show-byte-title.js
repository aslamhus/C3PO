import gsap from "gsap";
import { jump } from "../common/jump";
import { createTitle, CUSTOM_EVENTS } from "../utils";
export const showByteTitle = (ref, slide, sound, bit = 0) => {
  const { cueSoundFx, fx } = sound;
  const title = createTitle("byte", "BYTE");
  gsap.set(title, { opacity: 0, scale: 0.25, y: "100%", x: "-50%" });
  const target = ref.current.querySelector(".transformed-byte");
  target.append(title);
  const tl = jump(target, () => cueSoundFx(fx.controlBoardBlip));
  tl.to(
    title,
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
  tl.timeScale(1);
  // tl[CUSTOM_EVENTS.beforeNextSlide] = async () => {

  //   const tl = gsap.timeline()
  //   bitTitle
  // };

  return tl;
};
