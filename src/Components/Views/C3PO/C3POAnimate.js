import gsap from "gsap";
import { speed } from "@config";
import { getBoundsRelativeToParent } from "../../GameStage/utils";
import CharacterActionTimeline from "../../../Character/CharacterActionTimeline";
import { animateSand } from "./elements/sand/sand-animation";
import { createRestTimeline } from "./animations/rest";
import { createThinkTimeline } from "./animations/think";
import { createWaveTimeline } from "./animations/wave";
import { createProposeIdeaTimeline } from "./animations/propose-idea";
import { createCelebrateTimeline } from "./animations/celebrate";
import { createRemoveSandTimeline } from "./animations/remove-sand";
import { createFretTimeline } from "./animations/fret";
import { createBreatheTimeline } from "./Body/breathe";
import { createDazedTimeline } from "./animations/dazed";
import { createCollapseTimeline } from "./animations/collapse";
import { v4 as uuidv4 } from "uuid";
import { createHoldBatteryTimeline } from "./animations/hold-battery";
import CharacterAnimate from "../../../Character/CharacterAnimate";

class C3POAnimate extends CharacterAnimate {
  /**
   *
   * @param {React.RefObject<HTMLElement>} bodyRef - body ref
   * @param {HTMLElement} constrainEl - the element to reference as C3PO's coordinate system.
   * so that we can  etermine 3po's relative x position for walking
   * @param {boolean} isMobile
   */
  constructor(bodyRef, getGameStage, isMobile) {
    super(bodyRef, getGameStage, isMobile, "C3PO");

    this.bodyParts = {
      body: {
        body: this.body,
      },
      head: {
        head: this.body.querySelector(".head"),
        leftEye: this.body.querySelector(".left-eye"),
        leftEyeBall: this.body.querySelector(".left-eyeball"),
        rightEye: this.body.querySelector(".right-eye"),
        rightEyeBall: this.body.querySelector(".right-eyeball"),
      },
      torso: {
        torso: this.body.querySelector(".torso"),
        chest: this.body.querySelector(".body-part.torso"),
        stomach: this.body.querySelector(".stomach"),
      },
      leftShoulder: {
        joint: this.body.querySelector(".left-shoulder-joint"),
        arm: this.body.querySelector(".left-arm"),
        mainArm: this.body.querySelector(".left-main-arm"),
        forearm: this.body.querySelector(".left-fore-arm"),
        hand: this.body.querySelector(".left-hand"),
      },
      rightShoulder: {
        joint: this.body.querySelector(".right-shoulder-joint"),
        arm: this.body.querySelector(".right-arm"),
        mainArm: this.body.querySelector(".right-main-arm"),
        forearm: this.body.querySelector(".right-fore-arm"),
        hand: this.body.querySelector(".right-hand"),
      },
      hips: {
        hips: this.body.querySelector(".hips"),
        leftLeg: this.body.querySelector(".left-leg"),
        rightLeg: this.body.querySelector(".right-leg"),
      },
    };
  }

  play() {
    this.timeline.play();
    return this.timeline;
  }

  stopSpeaking() {
    const speakTimeline = this.mainTimeline.getAction("speak");
    if (speakTimeline) {
      speakTimeline.revert();
      // maybe make sure his head does not go back to a rotated position?
      gsap.set(this.bodyParts.head.head, { rotate: 0 });
      this.mainTimeline.removeAction("speak");
    }
  }

  /**
   * C3PO returns to original position
   * and clear timeline.
   *
   * @param {React.RefObject<HTMLElement>} bodyRef - body ref
   * @returns {Promise}
   */
  reset(options = { duration: 0.25 * speed, ease: "slow" }) {
    const { duration, ease } = options;
    return new Promise((resolve) => {
      this.automonicTimeline.clear();
      this.mainTimeline.clear();
      const allBodyParts = this.getAllBodyParts().filter(
        (part) => part != this.body,
      );
      // console.info("reset");
      const tl = gsap.timeline({
        onComplete: resolve,
        onInterrupt: resolve,
      });
      tl.to(allBodyParts, {
        rotate: 0,
        filter: "",
        scaleX: 1,
        scaleY: 1,
        delay: 0,
        duration,
        x: 0,
        y: 0,
        ease,
        overwrite: "auto",
      })
        .play()
        .then(resolve);
    });
  }

  dazed() {
    const tl = createDazedTimeline(this.bodyParts);
    this.mainTimeline.addAction(tl, "dazed");
  }

  /**
   *
   * @param {Function} playSound
   * @returns
   */
  collapse(playSound) {
    return new Promise((resolve) => {
      this.mainTimeline.clear();
      this.automonicTimeline.clear();
      const tl = createCollapseTimeline(this.bodyParts, playSound, {
        onInterrupt: resolve,
        onComplete: resolve,
      });
      this.mainTimeline.addAction(tl, "collapse");
      tl.then(resolve);
    });
  }

  look(direction, duration) {
    const {
      head: { leftEyeBall, rightEyeBall },
    } = this.bodyParts;
    duration = (duration ?? 0.15) * speed;
    const tl = gsap.timeline();
    switch (direction) {
      case "right":
        tl.to(leftEyeBall, { x: "28%", y: 0, duration }, 0);
        tl.to(rightEyeBall, { x: "28%", y: 0, duration }, 0);
        break;

      case "left":
        tl.to(leftEyeBall, { x: "-28%", y: 0, duration }, 0);
        tl.to(rightEyeBall, { x: "-28%", y: 0, duration }, 0);
        break;

      case "straight":
        tl.to(leftEyeBall, { x: "0", y: 0, duration }, 0);
        tl.to(rightEyeBall, { x: "0", y: 0, duration }, 0);
        break;

      case "down":
        tl.to(leftEyeBall, { x: "0", y: "10%", duration }, 0);
        tl.to(rightEyeBall, { x: "0", y: "10%", duration }, 0);
        break;

      case "down left":
        tl.to(leftEyeBall, { x: "-28%", y: "10%", duration }, 0);
        tl.to(rightEyeBall, { x: "-28%", y: "10%", duration }, 0);
        break;

      case "down right":
        tl.to(leftEyeBall, { x: "28%", y: "10%", duration }, 0);
        tl.to(rightEyeBall, { x: "28%", y: "10%", duration }, 0);
        break;
    }
    return tl;
  }

  /**
   *
   * @returns {Array} - array of all body parts
   */
  getAllBodyParts() {
    return Object.keys(this.bodyParts).reduce((acc, key) => {
      acc.push(...Object.values(this.bodyParts[key]).map((value) => value));
      return acc;
    }, []);
  }

  async rest(duration = 0.45 * speed, restEyes = true) {
    this.mainTimeline.clear();
    const restTimeline = createRestTimeline(
      this.bodyParts,
      {
        duration,
      },
      restEyes,
    );
    this.mainTimeline.addAction(restTimeline, "rest");
    this.mainTimeline.play();
    return restTimeline;
  }

  // addActionToTimeline(childTl, label, ){

  //   this.timeline.add(childTl, label)
  // }

  /**
   * C3PO Waves
   *
   
   * @returns {GSAPTimeline}
   */
  wave(options = { delay: 0 }) {
    const waveTimeline = createWaveTimeline(this.bodyParts, options);
    this.mainTimeline.addAction(waveTimeline, "wave");
    return this.timeline;
  }

  proposeIdea(duration = 1 * speed) {
    const proposeTl = createProposeIdeaTimeline(this.bodyParts, {
      duration,
    });
    this.mainTimeline.addAction(proposeTl, "proposeIdea");
    return proposeTl;
  }

  #override;
  getBodyBoundingRect() {
    return this.bodyParts.body.body.getBoundingClientRect();
  }

  /**
   * About 9 steps for every 5% of the stage
   * @param {*} xPercent
   * @returns
   */
  calcStepsToWalk(xPercent) {
    const steps = Math.ceil(xPercent * 100 * 0.275);
    return steps;
  }

  /**
   * Walk from current with delta
   *
   * @param {String|Number} xPercent - walk to position on game stage. Must be percent value, i.e. 0.1 for 10%
   */
  async walk(stageXPercent, options = { steps: 7, duration: 2 * speed }) {
    const translateXPercent = this.getWalkTranslateXPercent(stageXPercent);
    const walkTimeline = this.getWalkTimeline();
    // make sure c3po always walks an even number of steps
    // so that he returns to the correct height
    // if (steps % 2 > 0) {
    //   steps + 1;
    // }
    const totalDuration = options.duration ?? 0;
    let steps = options.steps ?? this.calcStepsToWalk(stageXPercent);
    if (steps > 0 && totalDuration > 0) {
      const startingY = gsap.getProperty(this.body, "y");
      const stepY = ["-2.5%", "+2.5%"];
      if (startingY == stepY[0]) {
        stepY.reverse();
      }
      for (let i = 1; i <= steps; i++) {
        const x = translateXPercent / steps;
        const duration = totalDuration / steps;
        const isEven = i % 2 == 0;

        walkTimeline.to(this.body, {
          x: `+=${x}%`,
          // y: isEven ? "-=2.5%" : "+=2.5%",
          y: isEven ? stepY[0] : stepY[1],
          duration,
          ease: true,
        });
      }
    } else {
      walkTimeline.to(this.body, {
        x: `+=${translateXPercent}%`,
        duration: totalDuration,
        ease: true,
      });
    }
    return walkTimeline.play();
  }

  async jump(n, duration = 1) {
    await this.walk(0, { steps: 9, duration: duration * speed });
  }

  breathe() {
    // const breatheTl = createBreatheTimeline(this.bodyParts);
    // this.automonicTimeline.addAction(breatheTl, "breathe");
    // this.automonicTimeline.play();
  }

  speak() {
    return new Promise((resolve) => {
      const {
        body: { body },
        head: { head },
        hips: { hips, leftLeg, rightLeg },
        torso: { torso, chest, stomach },
        leftShoulder,
        rightShoulder,
      } = this.bodyParts;
      const speakTimeline = gsap.timeline({
        repeat: -1,
      });
      speakTimeline.to(
        head,
        {
          scaleY: 1.025,
          duration: 0.2,
          yoyo: true,
        },
        0,
      );
      speakTimeline.to(head, { scaleX: 0.975, duration: 0.2, yoyo: true }, 0.1);
      // this.mainTimeline.play();
      // console.log("SPEAK - C3PO Animate");
      this.mainTimeline.addAction(speakTimeline, "speak");
      if (this.mainTimeline.timeline.paused) {
        this.mainTimeline.play();
      }
      return speakTimeline.play();
    });
  }

  celebrate(repeat) {
    return new Promise((resolve) => {
      this.mainTimeline.clear();
      if (this.currentActionName == this.celebrate.name) resolve(true);
      this.mainTimeline.clear();
      this.look("straight");
      const celebrateTl = createCelebrateTimeline(this.bodyParts, {
        yoyo: true,
        repeat: repeat || -1,
        onComplete: () => {
          this.rest();
          resolve();
        },
      });
      this.mainTimeline.addAction(celebrateTl, "celebrate");
    });
  }

  think(duration = 1 * speed) {
    // note that think never resolves, because the headscrtch animation is an infinite loop.
    this.mainTimeline.clear();
    const thinkTimeline = createThinkTimeline(this.bodyParts, { duration });
    thinkTimeline.set(
      this.bodyParts.leftShoulder.joint,
      { scaleY: -1, duration: 0 },
      0,
    );
    this.mainTimeline.addAction(thinkTimeline, "think");
    return thinkTimeline;
  }

  removeSand(duration = 1 * speed) {
    // note that think never resolves, because the headscrtch animation is an infinite loop.
    const options = this.isMobile
      ? {
          minRadius: 0.1,
          maxRadius: 0.8,
        }
      : {};
    const sandAnimation = animateSand(options);
    this.bodyParts.head.head.appendChild(sandAnimation.createCanvas());
    sandAnimation.start();
    this.mainTimeline.clear();
    const onComplete = () => {
      sandAnimation.destroy();
    };
    const removeSandTl = createRemoveSandTimeline(
      this.bodyParts,
      { duration },
      sandAnimation,
    );
    removeSandTl.eventCallback("onComplete", onComplete);
    removeSandTl.eventCallback("onInterrupt", onComplete);
    this.mainTimeline.addAction(removeSandTl, "removeSand");
    removeSandTl.play();
    return removeSandTl;
  }

  async holdBattery() {
    // await this.rest(0);

    this.mainTimeline.pause();
    this.mainTimeline.clear();

    const tl = createHoldBatteryTimeline(this.bodyParts);
    tl.add(this.look("down", 0.25), 0.35);
    this.mainTimeline.addAction(tl, "holdBattery");
    return tl;
  }

  fret() {
    this.mainTimeline.pause();
    this.mainTimeline.clear();
    this.rest(0);
    const fretTl = createFretTimeline(this.bodyParts);
    this.mainTimeline.addAction(fretTl, "fret");
    return fretTl;
  }
}

export default C3POAnimate;
