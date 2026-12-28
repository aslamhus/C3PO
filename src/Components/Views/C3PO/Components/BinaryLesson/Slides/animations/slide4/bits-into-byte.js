import gsap from "gsap";
export const bitsIntoByte = (ref, slide, sound) => {
  const collisionSpeed = 0.2;
  const stretchAmount = "1.5cqw";
  const { cueSoundFx, fx } = sound;
  const byte = ref.current.querySelector(".byte");
  const tl = gsap.timeline({ paused: true });
  tl.to(byte, {
    gap: `+=${stretchAmount}`,
    opacity: "0.8",
    duration: 0.25,
    ease: "power.in",
  });
  tl.addLabel("stretch");
  tl.to(byte, { duration: 0.1, scaleX: "+=0.1" }, "stretch");
  tl.addLabel("afterStretch");
  // collide
  tl.to(byte, { duration: 0.1, scaleX: "-=0.1" });
  tl.to(
    byte,
    { gap: "0", duration: collisionSpeed, ease: "power.inOut" },
    "afterStretch",
  );
  tl.call(() => cueSoundFx(fx.success));
  // tl.to(byte, { scaleX: "-=0.1", duration: 0.1 });
  // tl.to(byte, { scaleX: "+=0.1", duration: 0.1 });
  // create byte
  tl.add(forgeByte(byte));
  tl.timeScale(1);
  return tl;
};

const forgeByte = (byte) => {
  const byteClone = byte.cloneNode(true);
  byteClone.classList.add("transformed-byte");
  const parent = byte.parentElement;
  gsap.set(byte, { zIndex: 99999999, position: "relative" });
  // give byte class to each bit
  byteClone
    .querySelectorAll("span")
    .forEach((span) => span.classList.add("byte"));
  gsap.set(byteClone, { opacity: 0, position: "absolute", zIndex: 0, top: 0 });
  parent.append(byteClone);
  const tl = gsap.timeline({
    onStart() {
      // set stacking context and make sure clone has all the same styles as original
      byteClone.style.cssText = byte.style.cssText;
      byte.style.setProperty("z-index", 2, "!important");
      gsap.set(byteClone, { position: "absolute", zIndex: 0, top: 0 });
    },
  });
  tl.to(parent, { scale: "-=0.3", duration: 0.1, ease: "circ" });
  tl.to(parent, { scale: "+=0.3", duration: 0.5, ease: "bounce.out" });
  tl.to(
    byte,
    {
      opacity: 0,
      duration: 1,
      onComplete: () => byte.classList.add("original-byte"),
    },
    0,
  );
  tl.to(byteClone, { opacity: 1, duration: 1 }, 0);

  tl.call(pulse, [byteClone], 0);
  // gsap.set(newByte, { opacity: 0, position:''})
  return tl;
};

const pulse = (parent) => {
  const el = document.createElement("div");
  el.classList.add("bit-pulse");
  parent.append(el);
};
