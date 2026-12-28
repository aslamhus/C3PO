import React, { useRef, useEffect, useState } from "react";

import { SpeechBubbleContext } from "./context/context";
import { actions } from "./context/Reducer";
import { useTypeText } from "./TypeText/useTypeText";

/**
 * @typedef {Object} Props
 * @property {Function} getAnimator
 *
 * @param {Props}
 */
export const useSpeak = ({ getAnimator, onAfterSpeak, onTapToContinue }) => {
  const [state, dispatch, speechBubbleAnchorRef, offsetRef] =
    React.useContext(SpeechBubbleContext);
  const currentSpeakerRef = useRef();
  const { isSpeaking, show } = state;
  const {
    state: { isTypingComplete },
    setIsTyping,
  } = useTypeText();
  const [currentSpeaker, _setCurrentSpeaker] = useState(null);
  const [tapCount, _setTapCount] = useState(0);
  const isSpeakingRef = useRef(false);
  const tapCountRef = useRef(0);
  const tapTotalRef = useRef(1);
  const resolverRef = useRef(null);

  const setSpeechBubbleAnchor = (el) => {
    speechBubbleAnchorRef.current = el;
  };

  const setCurrentSpeaker = (speaker) => {
    currentSpeakerRef.current = speaker;
    _setCurrentSpeaker(speaker);
  };
  // const setCurrentSpeaker = (speaker) => {
  //   currentSpeakerRef.current = speaker;
  //   dispatch({ type: actions.setCurrentSpeaker, payload: speaker });
  // };
  const getSpeechBubbleAnchor = () => speechBubbleAnchorRef.current;
  const setIsSpeaking = (value) => {
    isSpeakingRef.current = value;
    dispatch({ type: actions.setIsSpeaking, payload: value });
  };

  const setTapCount = (value) => {
    tapCountRef.current = value;
    _setTapCount(value);
  };

  const handleTypingComplete = () => {
    setIsSpeaking(false);

    handleAfterSpeak();
    // set tap count to 1
    setTapCount(1);
    if (state.tapToContinue) {
      setShowTapToContinue(true);
    } else {
      resolveSpeak();
    }
  };

  const handleBeforeSpeak = (tapToContinue, speaker) => {
    setCurrentSpeaker(speaker);
    setIsSpeaking(true);
    // wait for user to tap to continue
    setTapToContinue(tapToContinue);
    setShowTapToContinue(false);
    // reset tap count
    setTapCount(0);
  };

  const handleAfterSpeak = () => {
    // Note: normally after speak fires after isSpeaking is set to false
    // nowever, after speak may acts as a cleanup function if there has been an error
    // in that case we need to set is speaking to false
    // console.log("after speak -> stop speaking next");

    const animator = getAnimator();
    if (animator) {
      if (currentSpeakerRef.current === animator.getSpeaker()) {
        animator.stopSpeaking();
      }
    }
    setCurrentSpeaker(null);
    setIsSpeaking(false);
    if (onAfterSpeak instanceof Function) {
      onAfterSpeak();
    }
  };

  const handleTaps = () => {
    document.body.style.cursor = "";
    // increment tap count
    setTapCount(tapCountRef.current + 1);
    // fast forward after one tap,
    // (the typing animationg is completed and C3PO stops speaking)
    if (tapCountRef.current === 1) {
      setIsTyping(false);
      setIsSpeaking(false);
    }
    if (tapCountRef.current > 1) {
      setTapToContinue(false);
      setShowTapToContinue(false);
    }
    return tapCountRef.current;
  };

  /**
   * Handle tap to continue (click anywhere on the screen)
   * we must define the handleTapToContinue function within the speak scope
   * in order to resolve the promise and remove the event listener
   *
   * When the user clicks the screen, the type text animation will complete
   * When the user clicks again, the speech bubble will disappear
   * (and the promise will resolve)
   * @param {*} event
   */
  const handletapToContinue = (event) => {
    event.preventDefault();
    let taps = handleTaps();
    if (taps >= tapTotalRef.current) {
      document.removeEventListener("click", handletapToContinue);
      resolveSpeak(true);
      if (onTapToContinue instanceof Function) {
        onTapToContinue();
      }
    }
  };

  const handleError = (error) => {
    console.error(error);
    handleAfterSpeak();
  };

  const resolveSpeak = (value) => {
    if (resolverRef.current) {
      resolverRef.current(value);
    }
  };
  /**
   * Speak
   *
   * Sets the speech. The rest is up to useSpeechBubble to display the text.
   * @param {string} speech
   * @param {Number} options
   * @param {Object} animatorArgs optional
   * @returns
   */
  const speak = async (
    speech,
    options = { wait: 0, tapToContinue: true },
    animatorArgs = {},
  ) => {
    resolveSpeak();
    return new Promise((resolve, reject) => {
      resolverRef.current = resolve;

      dispatch({ type: actions.speak, payload: speech });
      const animator = getAnimator();
      handleBeforeSpeak(options.tapToContinue, animator.getSpeaker());
      if (animator) {
        animator.speak(animatorArgs);
      } else {
        throw new Error("Failed to speak - c3po ref was empty");
      }
      if (options.tapToContinue) {
        // console.log("waiting for a tap to continue");
        tapTotalRef.current = 2;
        document.addEventListener("click", handletapToContinue);
      } else if (options.wait) {
        tapTotalRef.current = 1;
        document.addEventListener("click", handletapToContinue);
        /**
         * In this instance, we are waiting for a certain amount of time.
         * This is sometimes used when we want ask a question, and wait for the user to respond.
         *
         * Here we can tap to continue, but not to resolve the promise.
         */

        // resolve after wait duration
        const delay = state.showAnimationDuration;
        setTimeout(
          () => {
            resolve(true);
          },
          delay * 1000 + 500 + options.wait * 1000,
        );
      } else {
        // wait until c3po is not speaking
        // console.log("wait unti c3po is not speaking");
        tapTotalRef.current = 2;
        document.addEventListener("click", handletapToContinue);
        // const interval = setInterval(() => {
        //   if (isSpeakingRef.current == false) {
        //     clearInterval(interval);
        //     resolve(true);

        //     document.removeEventListener("click", handletapToContinue);
        //   }
        // }, 500);
      }
    }).catch(handleError);
  };
  const setOffset = ({ x, y }) => {
    if (x === undefined || y === undefined) {
      throw new Error(
        "Invalid offset for speech bubble : " + JSON.stringify(offset),
      );
    }
    offsetRef.current = { x, y };
    dispatch({ type: actions.setOffset, payload: { x, y } });
  };

  const dismissSpeechBubble = () => {
    dispatch({ type: actions.show, payload: false });
    dispatch({ type: actions.speak, payload: "" });
    // dispatch({ type, payload: "" });
    return new Promise((resolve) => {
      const delay = state.showAnimationDuration;
      setTimeout(() => {
        resolve(true);
      }, delay * 1000);
    });
  };

  const setTapToContinue = (value) =>
    dispatch({ type: actions.setTapToContinue, payload: value });

  const setShowTapToContinue = (value) =>
    dispatch({ type: actions.showTapToContinue, payload: value });

  useEffect(() => {
    if (isTypingComplete) {
      handleTypingComplete();
    }
  }, [isTypingComplete]);

  useEffect(() => {
    // console.log("isSpeaking useEffect -> ", isSpeaking);
    if (!show) return;
  }, [isSpeaking]);

  return {
    speak,
    dismissSpeechBubble,
    isSpeakingRef,
    state,
    setSpeechBubbleAnchor,
    getSpeechBubbleAnchor,
    setOffset,
  };
};
