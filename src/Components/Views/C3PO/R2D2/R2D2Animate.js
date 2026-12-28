import gsap from "gsap";

import { speed } from "@config";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import CharacterAnimate from "../../../../Character/CharacterAnimate";
import { fx } from "../../../hooks/useGameSound";
gsap.registerPlugin(MotionPathPlugin);
export const R2_BEEPS = {
  happy: "happy",
  whistle: "whistle",
  laugh: "laugh",
  sad: "sad",
  excited: "excited",
  cheeky: "cheeky",
  assertive: "assertive",
  confirm: "confirm",
};

class R2D2Animate extends CharacterAnimate {
  constructor(ref, getGameStage, isMobile, cueSoundFx) {
    super(ref, getGameStage, isMobile, "R2D2");
    this.cueSoundFx = cueSoundFx;
  }

  /**
   * @see https://gsap.com/docs/v3/Plugins/MotionPathPlugin/
   * @param {MotionPath} motionPath -
   *
   * @example
   * {
   *    path: [{x:0, y:0}, {x:20, y:0}, {x:30, y:50}, {x:50, y:50}],
   *    type: "cubic"
   * }
   */
  movePath(motionPath) {}

  async walk(
    stageXPercent,
    options = { steps: 7, duration: 2 * speed, withSound: false },
  ) {
    let sound;
    if (options?.withSound) sound = await this.cueSoundFx(fx.r2Drive);
    const duration = options?.duration ?? 0.01;
    const translateXPercent = this.getWalkTranslateXPercent(stageXPercent);
    const walkTimeline = this.getWalkTimeline();
    walkTimeline.to(this.body, {
      x: `+=${translateXPercent}%`,
      duration,
      ease: true,
      onComplete: () => {
        if (sound) sound.stop();
      },
    });
    return walkTimeline.play();
  }

  setZIndex(zIndex) {
    this.getBody().style.zIndex = zIndex;
  }

  bounce(repeat, options = { y: 0.2, speed: 1 }) {
    let y = options?.y ?? 0.2;
    let speed = options.speed ?? 1;
    const tl = gsap.timeline({ yoyo: true, repeat: repeat ?? 0 });
    y *= -100;
    tl.to(this.getBody(), { y: `+=${y}%`, ease: "", duration: 0.15 * speed });
    tl.to(this.getBody(), { y: `-=${y}%`, ease: "", duration: 0.1 * speed });
    return tl;
  }

  shake(repeat, options = { duration: 0.1, degree: 10 }) {
    const duration = options?.duration ?? 0.1;
    const degree = options.degree ?? 10;
    // return this.cueSoundFx(fx.r2Beep);
    const tl = gsap.timeline();
    const prevRotate = gsap.getProperty(this.getBody(), "rotate");
    const shakeTl = gsap.timeline({ yoyo: true, repeat: repeat ?? 3 });
    shakeTl.to(this.getBody(), { rotate: `${degree}deg`, duration });
    shakeTl.to(this.getBody(), { rotate: `-${degree}deg`, duration });
    tl.add(shakeTl);
    tl.to(this.getBody(), { rotate: prevRotate, duration });
    return tl;
  }

  tip(direction = 1, { degree = 10, duration = 0.3 }) {
    const tl = gsap.timeline({});
    let rotate = Math.abs(degree * direction);
    let sign = direction === 1 ? "+" : "-";
    // console.log("tip", { direction, rotate }, `${sign}=${rotate}deg`);
    tl.to(this.getBody(), { rotate: `${sign}=${rotate}deg`, duration });
    // this.mainTimeline.addAction(tl, "tip");
    return tl;
  }

  shudder(repeat) {
    const tl = gsap.timeline();
    const prevX = gsap.getProperty(this.getBody(), "x", "%");
    const shudderTl = gsap.timeline({ yoyo: true, repeat: repeat ?? 3 });
    shudderTl.to(this.getBody(), { x: "+=5%", duration: 0.07 });
    shudderTl.to(this.getBody(), { x: "-=5%", duration: 0.07 });
    tl.add(shudderTl);
    tl.to(this.getBody(), { x: prevX, duration: 0.1 });
    return tl;
  }

  async beep(beep) {
    return this.speak(beep);
  }

  async speak({ beep }) {
    let cue,
      animation = ["shake"];
    switch (beep) {
      case R2_BEEPS.happy:
        cue = fx.r2Beep;
        animation = ["shake"];
        break;

      case R2_BEEPS.whistle:
        cue = fx.r2Whistle;
        animation = ["shake", 3, { duration: 0.2, degree: 5 }];
        break;

      case R2_BEEPS.confirm:
        cue = fx.r2Okay;
        animation = ["shake"];
        break;

      case R2_BEEPS.sad:
        cue = fx.r2Sad;
        animation = ["tip", 1, 2];
        break;

      case R2_BEEPS.laugh:
        cue = fx.r2Laugh;
        animation = ["bounce", 4, { y: 0.05, speed: 0.25 }];
        break;

      case R2_BEEPS.excited:
        cue = fx.r2Agrees;
        animation = ["bounce", 3];
        break;

      case R2_BEEPS.cheeky:
        cue = fx.r2Sarcastic;
        animation = ["tip", -1, { degree: 5, duration: 0.5 }];
        break;

      case R2_BEEPS.assertive:
        cue = fx.r2Hurt;
        animation = ["bounce", 0, { y: 0.2 }];
        break;

      default:
        cue = fx.r2Beep;
    }

    this.cueSoundFx(cue);
    const [func, ...params] = animation;
    if (!this[func]) {
      throw new Error("Invalid R2 animation " + func);
    }
    return this[func].call(this, ...params);
  }

  async stopSpeaking() {
    gsap.set(this.getBody(), { rotate: 0 });
  }

  reset(options = { duration: 0.25 * speed, ease: "slow" }) {
    const { duration, ease } = options ?? {};
    return new Promise((resolve) => {
      const tl = gsap.timeline({
        onComplete: resolve,
        onInterrupt: resolve,
      });
      tl.to(this.getBody(), {
        rotate: 0,
        filter: "",
        left: 0,
        bottom: 0,
        scaleX: 1,
        scaleY: 1,
        delay: 0,
        duration,
        x: 0,
        y: 0,
        ease,
        overwrite: "auto",
      });
      tl.play();
    });
  }
}

export default R2D2Animate;
