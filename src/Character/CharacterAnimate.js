import gsap from "gsap";
import { v4 as uuidv4 } from "uuid";
import { speed } from "@config";
import CharacterActionTimeline from "./CharacterActionTimeline";

class CharacterAnimate {
  constructor(bodyRef, getGameStage, isMobile, speakerName) {
    this.bodyRef = bodyRef;
    this.speed = speed;
    this.body = bodyRef.current;
    this.speaker = speakerName;
    this.getGameStage = getGameStage;
    this.isMobile = isMobile;
    this.mainTimeline = new CharacterActionTimeline({});
    this.automonicTimeline = new CharacterActionTimeline({
      repeat: -1,
      yoyo: true,
    });
    this.xPercent = 0; // maintain the percent 3PO has travelled across the stage
    this.y = 0;
  }

  getBody() {
    return this.bodyRef.current;
  }

  getSpeaker() {
    return this.speaker;
  }

  getBodyBoundingRect() {
    return this.getBody().getBoundingClientRect();
  }

  /**
   * @returns {HTMLElement}
   */
  getStage() {
    const stage = this.getGameStage();
    if (!stage) {
      throw new Error(
        "Failed to find C3PO stage element with getGameStage callback",
      );
    }
    return stage;
  }

  /**
   * retrieves percentage value as 10 for 10% (hence divide by 100)
   */
  getCurrentGsapXPercent() {
    let x = gsap.getProperty(this.body, "x");

    if (!x || x == 0) return 0;
    return x / 100;
  }
  /**
   * Get the percent of the stage 3PO has travelled
   */
  getCurrentStageXPercent() {
    const xPercent = this.getCurrentGsapXPercent();
    const xStagePxDelta = xPercent * this.getBodyBoundingRect().width;
    const xStagePercent =
      xStagePxDelta / this.getGameStage().getBoundingClientRect().width;

    return xStagePercent;
  }

  clearProps() {
    gsap.set(this.getBody(), { clearProps: "all" });
  }

  setXPercent(xPercent) {
    this.xPercent = xPercent;
  }

  updateXPercent() {
    this.xPercent = this.getCurrentStageXPercent();
  }

  /**
   * Walk to a position on stage (stageX)
   *
   * Character must have defined a walk method that uses getWalkTimeline
   * and getWalkTranslateXPercent
   *
   * @param {*} x
   * @param {*} options
   * @returns
   */
  async walkTo(xPercent, options = { steps: 7, duration: 2 * speed }) {
    // find 3po's current stage x percent position,
    // then determine how far he has to walk
    if (!this.xPercent) {
      this.xPercent = this.getCurrentStageXPercent();
    }
    return this.walk(xPercent - this.xPercent ?? 0, options);
  }

  getWalkTimeline() {
    const walkTimeline = gsap.timeline({});
    const updateXPercent = () => {
      this.xPercent = this.getCurrentStageXPercent();
    };
    walkTimeline.eventCallback("onInterrupt", updateXPercent);
    walkTimeline.eventCallback("onComplete", updateXPercent);
    return walkTimeline;
  }

  getWalkTranslateXPercent(stageXPercent) {
    // 1. how many pixels must 3po walk to cross xPercent of the stage
    const { width: stageWidth } = this.getStage().getBoundingClientRect();
    const xStagePxDelta = stageWidth * stageXPercent;

    // 2. calculate the percent of 3po's width we must travel to reach that x value
    // Note: we have to use a percentage value in order for the gsap x value to be responsive
    // as thetranslateX percentage is calculated relative to the element's width, not its container
    const { width: c3poWidth } = this.getBodyBoundingRect();
    const translateXPercent = (xStagePxDelta / c3poWidth) * 100;
    return translateXPercent;
  }

  animate(bodyPart, options) {
    if (!(bodyPart instanceof HTMLElement)) {
      throw new Error("bodyPart must be instance of HTMLElement");
    }
    const { onComplete, duration, ...animateOptions } = options;
    const tl = gsap.timeline();
    tl.to(bodyPart, {
      ...animateOptions,
      onComplete,
      duration: duration ?? 0,
    });
    if (duration > 0) {
      this.mainTimeline.addAction(tl, "animate_" + uuidv4().slice(0, 5));
    }
    tl.play();
    return tl;
  }
}

export default CharacterAnimate;
