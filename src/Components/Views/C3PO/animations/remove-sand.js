import gsap from "gsap";
import { createThinkTimeline } from "./think";

export const createRemoveSandTimeline = (bodyParts, options, sandAnimation) => {
  const { duration } = options;
  const {
    body: { body },
    head: { head, leftEyeBall, rightEyeBall },
    hips: { hips, leftLeg, rightLeg },
    torso: { torso, chest, stomach },
    leftShoulder,
    rightShoulder,
  } = bodyParts;
  const tl = createThinkTimeline(bodyParts, { duration });
  tl.addLabel("raiseLeftArm", 0);
  tl.set(leftShoulder.joint, { scaleY: 1 }, "raiseLeftArm");
  // match the sand timeline to the headshake timeline so that
  // the sand dislodges from 3po's ear every headshake
  const sandTimeline = gsap.timeline({
    delay: 0.65,
    duration: 1,
    repeat: -1,

    onStart: () => {
      sandAnimation.sandController.reset();
      sandAnimation.sandController.play();
    },
    onRepeat() {
      sandAnimation.sandController.reset();
      sandAnimation.sandController.play();
    },
  });
  const apoplexyTL = gsap.timeline({
    repeat: -1,
    yoyo: true,
  });
  apoplexyTL.set(leftShoulder.forearm, { rotate: "20deg" }, 0);
  apoplexyTL.to(
    leftShoulder.joint,
    { rotate: "-10deg", duration: 0.5, yoyoEase: true },
    0,
  );
  apoplexyTL.set(
    leftShoulder.arm,
    { rotate: "-15deg", x: "0.8%", y: "4.1%" },
    0,
  );
  apoplexyTL.to(
    leftShoulder.forearm,
    { rotate: "-15deg", duration: 0.35, yoyoEase: true },
    0,
  );
  apoplexyTL.to(
    leftShoulder.hand,
    { rotate: "-20deg", duration: 0.25, yoyoEase: true },
    0,
  );

  const headShake = gsap.timeline({ repeat: -1 });
  headShake.to(head, { rotate: "5deg", delay: 0.65, duration: 0.1 });
  headShake.to(head, { rotate: "1deg", duration: 0.25 });
  headShake.to(
    leftEyeBall,
    { x: "30%", y: "0", duration: 0.1, yoyo: true },
    0.55,
  );
  headShake.to(
    rightEyeBall,
    { x: "30%", y: "0", duration: 0.1, yoyo: true },
    0.55,
  );
  tl.add(headShake, 0.2);
  tl.add(apoplexyTL, 0);
  tl.add(sandTimeline, 0.2);

  tl.play();

  return tl;
};
