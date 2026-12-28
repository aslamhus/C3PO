import gsap from "gsap";
import * as types from "../types";

/**
 *
 * @param {types.BodyParts} bodyParts
 * @returns
 */
export const createHoldBatteryTimeline = (bodyParts) => {
  const {
    body: { body },
    head: { head, leftEyeBall, rightEyeBall },
    hips: { hips, leftLeg, rightLeg },
    torso: { torso, chest, stomach },
    leftShoulder,
    rightShoulder,
  } = bodyParts;
  const tl = gsap.timeline();
  const duration = 0.5;
  // prepare
  tl.set(leftShoulder.joint, { scaleY: -1, rotate: "20deg", duration: 0 }, 0);
  tl.set(leftShoulder.forearm, { rotate: "20deg", duration });
  tl.set(rightShoulder.joint, { scaleY: -1, duration: 0 }, 0);
  tl.to(
    rightShoulder.mainArm,
    {
      rotate: "-30deg",
      x: 0,
      y: "-31%",
    },
    0,
  );
  tl.addLabel("prepare");
  // animate
  tl.to(
    leftShoulder.joint,
    { scaleY: -1, rotate: "10deg", duration },
    "prepare+=0.2",
  );

  tl.to(leftShoulder.forearm, { rotate: "30deg", duration }, "prepare+=0.5");

  tl.to(
    rightShoulder.joint,
    { scaleY: -1, rotate: "15deg", duration },
    "prepare+=0.2",
  );

  tl.to(rightShoulder.forearm, { rotate: "40deg", duration }, "prepare+=0.1");

  return tl;
};
