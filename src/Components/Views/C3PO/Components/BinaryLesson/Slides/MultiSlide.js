import React, { useEffect, useRef, useMemo } from "react";
import gsap from "gsap";
import Slide from "../Slide";
import { getByteDataFromMessage } from "../../../../../Binary/BinaryMessage/utils";
import { useGameSound } from "../../../../../hooks/useGameSound";
import ByteWithBits from "../Components/ByteWithBits";
import { CUSTOM_EVENTS } from "./animations/utils";

export default function MultiSlide({
  slideAnimations,
  resolveSlide,
  slide,
  children,
  animateEntrance = true,
  animateExit = true,
}) {
  const slideRef = useRef();

  const getRef = (ref) => {
    slideRef.current = ref.current;
  };
  const timelineRef = useRef();

  const sound = useGameSound();

  const init = (ref) => {
    if (!slideRef.current) getRef(ref);
    // playNextSlide(0);
  };

  /**
   *
   * @param {GSAPTimeline|null} index
   * @returns
   */
  const getTimeline = (index) => {
    // console.log("slideAnimations", slideAnimations);
    const getTimeline = slideAnimations?.[index];
    if (getTimeline instanceof Function) {
      const params = [slideRef, slide, sound];
      return getTimeline(...params);
    }
    return null;
  };

  const skipSlide = (event) => {
    if (timelineRef.current) {
      timelineRef.current.progress(1);
    }
    resolveSlide();
  };

  const beforeNextSlide = async () => {
    if (
      timelineRef.current &&
      timelineRef.current.hasOwnProperty(CUSTOM_EVENTS.beforeNextSlide)
    ) {
      return timelineRef.current[CUSTOM_EVENTS.beforeNextSlide]();
    }
  };

  /**
   * Animations are handled imperatively
   * Each new slide index plays the next animation in the
   * displayAnimationsqueue
   *
   * @param {*} index
   * @returns
   */
  const playNextSlide = async (index) => {
    await beforeNextSlide();
    console.log("play slide animation " + index, slideAnimations[index]?.name);
    const tl = getTimeline(index);
    timelineRef.current = tl;

    if (tl) {
      await Promise.resolve(tl.play());
    }
    return resolveSlide();
  };

  useEffect(() => {
    if (slide >= 0) playNextSlide(slide);
  }, [slide]);

  useEffect(() => {
    document.addEventListener("click", skipSlide);
    return () => {
      document.removeEventListener("click", skipSlide);
    };
  }, []);

  return (
    <Slide
      animateEntrance={animateEntrance}
      animateExit={animateExit}
      onMount={init}
      slide={slide}
      // slideAnimation={playSlideAnimation}
    >
      {children}
    </Slide>
  );
}
