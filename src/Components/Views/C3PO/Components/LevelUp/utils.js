import gsap from "gsap";

export const createLevelUpAnimation = (h1, letters) => {
  gsap.set(h1, { clearProps: "all" });
  const tl = gsap.timeline({});
  tl.to(h1, {
    scale: 1.75,
    ease: "bounce.in",
    duration: 0.75,
    // repeat: 2,
  });

  const waveHeight = 40;
  const waveDuration = 0.15;
  const waveTl = gsap.timeline({ yoyo: true, repeat: 1 });
  letters.forEach((span, index) => {
    const spanTl = gsap.timeline({ delay: index * 0.05 });
    spanTl.to(span, {
      y: `+=${waveHeight}%`,
      ease: "sine.inOut",
      duration: waveDuration,
    });
    spanTl.to(span, {
      y: `-=${waveHeight}%`,
      ease: "sine.inOut",
      duration: waveDuration,
    });
    waveTl.add(spanTl, 0);
  });
  tl.add(waveTl, 0.4);
  return tl;
};

export const createReportAnimation = (stats, { onComplete, beforeStart }) => {
  const tl = gsap.timeline({ paused: true });
  Array.from(stats.children).forEach((child, index) => {
    beforeStart(child);
    tl.fromTo(
      child,
      { y: "20%", opacity: 0 },
      {
        y: 0,
        opacity: 1,
        delay: 0.02,
        duration: 0.25,
        ease: "bounce.in",
        onComplete() {
          if (onComplete instanceof Function) onComplete(child);
        },
      },
    );
  });
  return tl;
};
