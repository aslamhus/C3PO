import gsap from "gsap";

export const createStreakAnimation = (parent, streak) => {
  const streakContainer = document.createElement("div");
  streakContainer.className = "streak-score-announcement score-text";
  streakContainer.style.opacity = 0;
  streakContainer.textContent = `${streak}x streak!`;
  const tl = gsap.timeline({
    onComplete() {
      streakContainer.remove();
    },
  });

  tl.set(streakContainer, { opacity: 0, scale: 0.2, y: "-30%" });

  parent.append(streakContainer);

  // tl.set(streakContainer, { opacity: 1, scale: 1, y: "20%" });
  // tl.timeScale(0.005);
  // return tl;
  tl.to(
    streakContainer,
    { scale: 1, ease: "bounce.out", duration: 0.75 },
    0,
  ).addLabel("afterBounce");
  tl.to(streakContainer, { opacity: 1, y: "-50%", duration: 0.35 }, 0);

  tl.to(
    streakContainer,
    {
      y: "-300%",
      duration: 2,
    },
    0.35,
  );
  tl.to(streakContainer, { opacity: 0, duration: 1.75 }, "afterBounce");

  return tl;
};
