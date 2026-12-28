import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import R2D2Animate, { R2_BEEPS } from "../R2D2Animate";
import { useSpeak } from "../../../../SpeechBubble/useSpeak";
import { useGameSound } from "../../../../hooks/useGameSound";
export default function useR2D2({ isMobile, getGameStage }) {
  const [size, setSize] = useState("xs");
  const [isBeeping, setIsBeeping] = useState(false);
  const [portal, setPortal] = useState(null);
  const r2Ref = useRef();
  const animatorRef = useRef();

  /**
   * @returns {R2D2Animate}
   */
  const getAnimator = () => animatorRef.current;

  const { cueSoundFx, fx } = useGameSound();

  const {
    speak: _speak,
    setSpeechBubbleAnchor,
    setOffset,
    dismissSpeechBubble,
    state: { isSpeaking, currentSpeaker, isTypingComplete },
  } = useSpeak({
    getAnimator,
    onTapToContinue: () => {
      dismissSpeechBubble();
    },
  });

  const beep = async (beep) => {
    setIsBeeping(true);
    await getAnimator().beep(beep);
    setIsBeeping(false);
  };

  /**
   *
   * @param {*} speech
   * @param {*} R2SpeakOptions
   * @returns
   */
  const speak = (
    speech,
    speakOptions = { tapToContinue: true, wait: null, beep: null },
  ) => {
    const beep = speakOptions?.beep;
    setSpeechBubbleAnchor(getAnimator().getBody());
    setOffset({ x: "-6%", y: "-30%" });
    return _speak(speech, { tapToContinue: true }, { beep });
  };

  const refInitializer = (el) => {
    if (r2Ref.current) return;
    r2Ref.current = el;
    animatorRef.current = new R2D2Animate(
      r2Ref,
      getGameStage,
      isMobile,
      cueSoundFx,
    );
  };

  useEffect(() => {
    if (isSpeaking && currentSpeaker === getAnimator().getSpeaker()) {
      setIsBeeping(true);
    } else {
      setIsBeeping(false);
    }
  }, [isSpeaking, currentSpeaker]);

  // console.log({
  //   isBeeping,
  //   isSpeaking,
  //   currentSpeaker,
  // });
  return {
    ref: refInitializer,
    size,
    getAnimator,
    setSize,
    setPortal,
    speak,
    isBeeping,
    beep,
  };
}
