import React from "react";
import { speed } from "@config";
import gsap from "gsap";
export const wonderWhereR2HasGone = async ({
  c3po,
  speak,
  dismissSpeechBubble,
  player,
  R2,
  skippable,
}) => {
  await skippable(
    c3po.animate(c3po.body, { rotate: 0, duration: 0.5 * speed }),
  );
  await skippable(
    c3po.animate(c3po.bodyParts.rightShoulder.arm, { rotate: "20deg" }),
  );

  await c3po.walkTo(0.025, { steps: 9, duration: 2 * speed });
  let yas = "Princess Yasmine";
  if (player.getName() === "SYLVAN" || player.getName() === "DEXTER") {
    yas = "Yasmine Chachi";
  }
  await skippable(
    speak(
      <>
        <span style={{ color: "red" }}>{player?.name}</span>, I need your help
        to decode a message from <span style={{ color: "red" }}>{yas}</span>
      </>,
    ),
  );

  await skippable(
    speak(
      <>
        Normally, I'd ask <span className="R2D2-key-word">R2-D2</span> for help.
      </>,
    ),
  );

  await skippable(speak("But I can't find him anywhere!"));

  setTimeout(() => popUpAndTumble(R2.getAnimator()), 50);
  await skippable(
    speak("Oh, where has that troublesome rustbucket got to now!?"),
  );
  await skippable(speak("I do hope he's staying out of trouble..."));

  await skippable(dismissSpeechBubble());
};

const popUpAndTumble = (R2) => {
  const tl = gsap.timeline({});
  tl.to(R2.getBody(), {
    x: "0%",
    y: "-92%",
    duration: 0.3,
    //   duration: 0.01,
  });
  tl.to(R2.getBody(), {
    motionPath: {
      path: [
        { x: "220%", y: "45%" },
        { x: "10%", y: "1%" },
      ],
      relative: true,
    },
    ease: "none",
    transformOrigin: "50% 50%",
    duration: 5,
    delay: 1,
    //   duration: 0.1,
  });
  // tl.to(R2.getBody(), { delay: 0.5, x: "+=10%", duration: 0.35 });
  // tl.to(R2.getBody(), { delay: 0.5, x: "+=10%", duration: 0.35 });

  tl.to(R2.getBody(), {
    rotate: "+=159deg",
    x: "+=50%",
    y: "+=30%",
    duration: 0.25,
    ease: "power1.in",
  });
  tl.add(shake(R2, { delay: 1.25 }));

  tl.addLabel("firstshake");
  tl.add(shake(R2, { delay: 1.25 }));
  tl.to(R2.getBody(), { y: "+=5%", duration: 0.2 }, "firstshake");
  tl.to(R2.getBody(), { y: "+=75%", duration: 0.3 });
  return tl;
};

const shake = (R2, options) => {
  return gsap.timeline().to(R2.getBody(), {
    x: "+=5%",
    yoyo: true,
    ease: "sine.inOut",
    repeat: 4,
    duration: 0.1,
    ...(options ?? {}),
    //   repeatDelay: 0.1,
  });
};
