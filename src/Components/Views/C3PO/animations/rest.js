import gsap from "gsap";
export const createRestTimeline = (
  bodyParts,
  options = { duration },
  restEyes = true,
) => {
  let { duration } = options;
  const { leftShoulder, rightShoulder, head } = bodyParts;
  const restTimeline = gsap.timeline({
    paused: true,
  });

  restTimeline.set(leftShoulder.arm, { x: 0, y: 0, rotate: 0 });
  const currentRotate = gsap.getProperty(leftShoulder.forearm, "rotate");
  // in order for the rest animation to be gentle, we set an intiial
  // value for the forearm to relax from. If the current position is already
  // relaxed (> -50 degrees), then we can simply let it animate from whatever position
  // it's in.
  if (currentRotate > -50) {
    restTimeline.set(leftShoulder.forearm, { scale: 0.9, rotate: "-50deg" });
  }

  restTimeline.set(leftShoulder.mainArm, { x: 0, y: 0, rotate: 0 });
  restTimeline.set(leftShoulder.arm, { scale: 1, duration, rotate: "0" });
  // set scaleY rather than animate it, as the "flip" animation of scaleY/scaleX looks unnatural
  restTimeline.set(leftShoulder.joint, { scaleY: -1 });
  // restTimeline.set(rightShoulder.joint, { scaleY: 1 });
  // left shoulder
  restTimeline.to(
    leftShoulder.joint,
    { duration: duration * 0, rotate: "-20deg" },
    0,
  );
  restTimeline.to(
    leftShoulder.forearm,
    { scale: 0.9, duration, rotate: "-60deg" },
    0,
  );

  restTimeline.to(leftShoulder.hand, { rotation: 0, duration }, 0);
  // right shoulder
  restTimeline.to(
    rightShoulder.joint,
    { scaleY: 1, duration: duration * 0.75 },
    0,
  );
  restTimeline.to(rightShoulder.joint, { duration, rotate: "5deg" }, 0);
  restTimeline.to(
    rightShoulder.arm,
    { scale: 1, x: 0, y: 0, duration, rotate: "70deg" },
    0,
  );
  restTimeline.to(
    rightShoulder.mainArm,
    { scale: 1, x: 0, y: 0, rotation: 0, duration },
    0,
  );
  restTimeline.to(
    rightShoulder.arm,
    { scale: 1, rotate: "20deg", duration: duration },
    0,
  );
  restTimeline.to(
    rightShoulder.forearm,
    { scale: 1, rotate: "0", duration: duration },
    0,
  );
  restTimeline.to(
    rightShoulder.hand,
    { scale: 1, rotate: "0", duration: duration },
    0,
  );
  if (restEyes) {
    restTimeline.to(head.leftEyeBall, { y: "0", x: "0", duration }, 0);
    restTimeline.to(head.rightEyeBall, { y: "0", x: "0%", duration }, 0);
  }
  restTimeline.play();
  return restTimeline;
};
