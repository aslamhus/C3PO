import gsap from "gsap";
import * as types from "../types";

/**
 * Create think timeline
 *
 * @param {types.BodyParts} bodyParts
 * @returns
 */
export const createThinkTimeline = (bodyParts, options) => {
  const { duration } = options;
  const { leftShoulder, rightShoulder } = bodyParts;
  const thinkTimeline = gsap.timeline();
  thinkTimeline.set(leftShoulder.joint, { x: 0, y: 0, rotate: "0deg" });
  thinkTimeline.to(leftShoulder.joint, { rotate: "5deg", duration: 0.1 }, 0);
  thinkTimeline.to(
    leftShoulder.arm,
    { rotate: "-20deg", y: "0", scale: 0.9, duration },
    0,
  );

  thinkTimeline.to(
    leftShoulder.mainArm,
    { scale: 1, x: "-5%", y: "-15%", duration: 0 },
    0,
  );

  thinkTimeline.to(
    leftShoulder.forearm,
    { scale: 0.9, scale: 1, rotate: "20deg", duration: 0 },
    0,
  );
  thinkTimeline.addLabel("leftShouldEnd", ">");
  /** right shoulder joint change */
  thinkTimeline.to(
    rightShoulder.joint,
    { rotate: "-20deg", x: "-5%", y: "-4%" },
    0,
  );
  /** RIGHT FOREARM CHANGE */
  thinkTimeline.to(
    rightShoulder.forearm,
    {
      left: "42%",
      bottom: "-8%",
      x: "-12.7%",
      y: "-6.7%",
      rotate: "30deg",
      scaleX: "0.8",
    },
    0,
  );
  thinkTimeline.to(rightShoulder.mainArm, { rotate: "21deg" }, 0);

  thinkTimeline.to(
    rightShoulder.arm,
    { rotate: "-50deg", x: "16.3%", scale: 1.2 },
    0,
  );
  thinkTimeline.to(
    rightShoulder.mainArm,
    { rotate: "28deg", x: "-18%", y: "-20.5%" },
    0,
  );
  // translate(-18%, -20.5%) rotate(28deg)
  thinkTimeline.to(rightShoulder.hand, { scale: 0.8, x: "6%", y: "6.5%" }, 0);
  thinkTimeline.addLabel("raiseArm", ">");
  /** head scratch */
  const headScratchTimeline = gsap.timeline({ yoyo: true, repeat: -1 }, 0);
  headScratchTimeline.to(
    rightShoulder.forearm,
    { rotation: "+=1", duration: 0.5 },
    0,
  );
  headScratchTimeline.to(
    rightShoulder.hand,
    { rotation: "+=2", duration: 0.5 },
    0,
  );
  headScratchTimeline.to(
    rightShoulder.forearm,
    { rotation: "-=1", duration: 0.5 },
    0.5,
  );
  headScratchTimeline.to(
    rightShoulder.hand,
    { rotation: "-=2", duration: 0.5 },
    0.5,
  );
  headScratchTimeline.to(rightShoulder.hand, { opacity: 1, duration: 2 });
  thinkTimeline.add(headScratchTimeline, "raiseArm");
  return thinkTimeline;
};
