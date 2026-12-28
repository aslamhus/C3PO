import gsap from "gsap";
export const jump = (target, playSound) => {
  const tl = gsap.timeline({ paused: true });
  const startY = gsap.getProperty(target, "y");
  const jumpY = startY - 50;
  // i.e. -50 for -50%
  // prepration
  tl.to(target, { scaleY: "-=0.2", duration: 0.2, ease: "bounce.out" });
  tl.to(target, { scaleY: "+=0.2", duration: 0.1 });
  tl.to(target, { y: `${jumpY}%`, duration: 0.3, ease: "power.in" });
  tl.addLabel("jumpEnd");
  tl.to(target, { scaleY: "+=0.2", duration: 0.1 }, "jumpEnd-=0.05");
  tl.addLabel("stretch");
  tl.to(target, { scaleY: "-=0.2", duration: 0.05 }, "stretch");
  tl.addLabel("afterStretch");
  tl.call(playSound);

  tl.to(target, { y: `${startY}%`, duration: 0.175, ease: "none" });
  tl.to(target, { scaleY: "-=0.1", duration: 0.1, ease: "circ" });
  tl.to(target, { scaleY: "+=0.1", duration: 0.05, ease: "circ" });
  return tl;
};
