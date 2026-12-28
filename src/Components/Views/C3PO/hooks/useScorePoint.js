import { useRef } from "react";
import gsap from "gsap";
import { wait } from "../../../../utils/global-game-actions";
import useResizeObserver from "./useResizeObserver";
import { useGameControl } from "../../../GameControl/hooks/useGameControl";
import throttle from "lodash/throttle";

const createTimeline = (el, pointsStageBounds, options = {}) => {
  const tl = gsap.timeline({
    delay: 0.15,
    ...options,
  });
  const duration = 0.7;
  tl.to(el, {
    top: `${pointsStageBounds.topPercent * 100}%`,
    left: `${pointsStageBounds.leftPercent * 100 + (pointsStageBounds.widthPercent / 2) * 100}%`,
    x: `-50%`,
    duration: 0.7,
    ease: "power1.out",
    scale: 1,
  });
  const fadeDuration = 0.1;
  tl.to(
    el,
    { opacity: 0, duration: fadeDuration, scale: 0 },
    duration - fadeDuration,
  );

  return tl;
};

export default function useScorePoint({ scoreCardRef }) {
  /**
   * @type {React.RefObject<Array<gsap.core.Timeline>>}
   */
  const timelinesRef = useRef([]);
  const control = useGameControl();

  const handlePointsResize = (entries, observer) => {
    if (timelinesRef.current.length) {
      timelinesRef.current.forEach((tl, index) => {
        const el = getTimelineTarget(tl);
        const onComplete = tl.eventCallback("onComplete");
        tl.kill();
        const adjustedTl = createTimeline(el, getPointsRelativeBounds(), {
          onComplete,
        });
        timelinesRef.current[index] = adjustedTl;
        adjustedTl.play();
      });
    }
  };

  const throttlePointsResize = throttle(handlePointsResize, 250);

  const getTimelineTarget = (tl) => {
    const tweens = tl.getChildren();
    const el = tweens[0]._targets[0];
    if (!el) {
      throw new Error("Failed to find score point timeline target");
    }
    return el;
  };

  useResizeObserver({
    ref: scoreCardRef,
    onResize: throttlePointsResize,
  });

  const getPointsRelativeBounds = () => {
    let pointsBounds;
    try {
      const points = scoreCardRef.current.querySelector(".points");
      pointsBounds = control.getPositionRelativeToGameControl(points);
    } catch (error) {
      console.error("Failed to find points relative bounds", error);
      throw error;
    }
    return pointsBounds;
  };

  const moveByteToScoreCard = async (
    byteRef,
    options = { onComplete: () => {} },
  ) => {
    const byteClone = byteRef.current.cloneNode(true);
    await wait(0.1);
    byteClone.style.position = "absolute";
    byteClone.style.zIndex = 99999;
    byteClone.classList.add("byte-scored");
    byteClone.style.opacity = 0;
    control.getGameControl().append(byteClone);
    let byteStageBounds;
    try {
      byteStageBounds = control.getPositionRelativeToGameControl(
        byteRef.current,
      );
    } catch (error) {
      console.error("Failed to moveByteToScoreCard", error);
      return;
    }
    const tl = createTimeline(byteClone, getPointsRelativeBounds(), {
      onComplete() {
        const el = getTimelineTarget(this);
        if (el) {
          el.remove();
        }
        // remove the element and timeline
        timelinesRef.current = timelinesRef.current.filter((t) => t != this);
        // fire client callback
        if (options?.onComplete instanceof Function) {
          options.onComplete();
        }
      },
    });
    tl.timeScale(1.5);
    gsap.set(byteClone, {
      top: `${byteStageBounds.topPercent * 100}%`,
      left: `${byteStageBounds.leftPercent * 100}%`,
      background: "transparent",
      scale: 1,
      opacity: 1,
    });
    timelinesRef.current.push(tl);

    tl.play();
  };

  return { moveByteToScoreCard };
}
