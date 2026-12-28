import React, { useEffect, useState, useRef, useLayoutEffect } from "react";
import { useGameStage } from "../GameStage/hooks/useGameStage";
import { GAME_STAGE_EVENTS } from "../GameStage/events";
import { constraints } from "../GameStage/constraints";
import gsap from "gsap";
import _debounce from "lodash/debounce";
// import * as textFit from "../../utils/textFit.min.js";
import { SpeechBubbleContext } from "./context/context.js";
import { actions } from "./context/Reducer.js";
import throttle from "lodash/throttle.js";

export const useSpeechBubble = ({
  // offset: _offset = { x: 0, y: 0 }, // Note: offset must be set through useSpeak hook now
  showAnimationDuration = 0.5,
  enableTapToContinue = true,
  onTypingStart = null,
  onTypingComplete = null,
  onBeforeShowSpeechBubble = null,
  onShowSpeechBubble = null,
}) => {
  const context = React.useContext(SpeechBubbleContext);
  const [state, dispatch, speechBubbleAnchorRef, offsetRef] = context;
  const {
    speech,
    bubbleText,
    show,
    showTapToContinue,
    isPrepared,
    arrowPosition,
    positions,
  } = state;

  const positionsRef = useRef(positions);
  const constraintsRef = useRef(null);
  const bubbleRef = useRef();

  const setShow = (value) => {
    dispatch({ type: actions.show, payload: value });
  };

  /**
   * Bubble text is the internal state of the received speech.
   * It is set when speech is received.
   *
   * @param {*} value
   */
  const setBubbleText = (value) => {
    dispatch({ type: actions.setBubbleText, payload: value });
  };

  const setIsPrepared = (value) =>
    dispatch({ type: actions.setIsPrepared, payload: value });

  const setArrowPosition = (value) =>
    dispatch({ type: actions.setArrowPosition, payload: value });

  const setPositions = (value) => {
    positionsRef.current = value;
    dispatch({ type: actions.setPositions, payload: value });
  };

  const setConstraints = (value) => {
    constraintsRef.current = value;
  };

  const {
    doesElementBreakConstraints,
    doRelativeBoundsBreakConstraints,
    getComputedConstraints,
    getPositionRelativeToGameStage,
    getGameStage,
  } = useGameStage();

  const findArrowPosition = () => {
    let arrowPosition;
    const {
      left: anchorLeft,
      width: anchorWidth,
      height,
    } = getPositionRelativeToGameStage(speechBubbleAnchorRef.current);
    const constraintBounds = getComputedConstraints();
    const bubbleContainerBounds = getPositionRelativeToGameStage(
      bubbleRef.current.parentElement,
    );
    let arrowLeft = anchorLeft + anchorWidth - bubbleContainerBounds.left;
    let arrowLeftPercent = (arrowLeft / bubbleContainerBounds.width) * 100;
    if (anchorLeft + anchorWidth < constraintBounds.width / 2) {
      arrowPosition = { left: arrowLeftPercent + "%" };
    } else {
      // later, the arrow should flip and adjust from the right
      arrowPosition = { left: arrowLeftPercent + "%" };
    }

    return arrowPosition;
  };

  const setSpeechBubblePosition = () => {
    if (!speechBubbleAnchorRef?.current) {
      // console.error("no anchor", anchorRef);
      return;
    }
    const { left, bottom, width, height } = getPositionRelativeToGameStage(
      speechBubbleAnchorRef.current,
    );

    let gameStageBounds = getGameStage().getBoundingClientRect();
    let constraintBounds = getComputedConstraints();
    // Center speech bubble above anchor
    // NOTE: we previously used pixels for offset, now we use percent
    const offset = offsetRef.current;
    const leftPx = left + width / 2;
    const leftPercent =
      (leftPx / gameStageBounds.width) * 100 + parseFloat(offset.x);
    const bottomPx = bottom + height / 2;
    const bottomPercent =
      (bottomPx / gameStageBounds.height) * 100 + parseFloat(offset.y) * -1;
    let maxWidthPercent =
      (constraintBounds.width / gameStageBounds.width) * 100;
    if (maxWidthPercent > 70) {
      maxWidthPercent = 65;
    }
    setPositions({
      left: `${leftPercent}%`,
      bottom: `${bottomPercent}%`,
      top: "unset",
      right: "unset",
      width: "unset",
      height: "unset",
      maxWidth: `${maxWidthPercent}%`,
      // always use constraints to overwrite positions
      ...constraintsRef.current,
    });
  };

  // useEffect(() => {
  //   console.log("speech bubble positions", positions, anchor, bubbleRef);
  // }, [positions]);

  const handleGameStageUpdated = () => applyConstraints();

  /**
   * Apply constraints
   *
   * Check for broken constraints, then apply the constraint bounds
   * to speech bubble. i.e., broken constraint is 'right', apply
   * right value of game stage constraint to speech bubble right.
   * Unset the opposite constraint of speech bubble, i.e. for right,
   * left would be unset.
   *
   * @returns {Boolean} - whether constraints pass or not
   */
  const applyConstraints = () => {
    if (!positionsRef?.current) return;
    if (!bubbleRef.current) {
      throw new Error("failed to apply constraint, could not find bubble ref");
    }
    const speechBubbleContainer = bubbleRef.current.parentElement;
    const breakConstraints = doesElementBreakConstraints(speechBubbleContainer);

    if (breakConstraints) {
      const { constraintsBroken, constraintBounds, elemBounds } =
        breakConstraints;

      // console.log("broken constraints", constraintsBroken, {
      //   breakConstraints,
      //   speechBubbleContainer,
      // });
      // constraints broken i.e. top, bottom, left, right
      // anchor speech bubble to constraint limit
      const constraintPositions = constraintsBroken.reduce(
        (pos, constraint) => {
          if (constraint != "width" && constraint != "height") {
            pos[constraint] =
              `${constraintBounds[`${constraint}Percent`] * 100}%`;
            const opposite = constraints[constraint].opposite;
            pos[opposite] = "unset";
          } else {
            // handle width/height
            if (constraint == "width") {
              // const widthPercent = constraintBounds.width / elemBounds
              pos["maxWidth"] = constraintBounds.width + "px";
            }
            // console.log("%chandle width or height", "color:red");
          }
          // console.log(".     new pos ------>", pos);
          return pos;
        },
        {},
      );

      // console.error("broken constraints", constraintsBroken, adjustedPosition);
      setConstraints(constraintPositions);
      setPositions({ ...positionsRef?.current, ...constraintsRef.current });

      return false;
    }
    setConstraints({});
    return true;
  };

  const parseSpeech = (speech) => ({ __html: speech });

  const hideBubble = async () => {
    await gsap.to(bubbleRef.current, {
      scale: 0,
      opacity: 0,
      duration: showAnimationDuration,
    });
    setShow(false);
  };

  const showBubble = async () => {
    computeFontSize();
    await gsap.set(bubbleRef.current, { scale: 0 });
    // setting show to true will begin typing
    setShow(true);
    await gsap.to(bubbleRef.current, {
      opacity: 1,
      scale: 1,
      duration: showAnimationDuration,
    });
    if (onShowSpeechBubble instanceof Function) {
      onShowSpeechBubble(bubbleRef?.current);
    }
  };

  const computeFontSize = () => {
    const speechTargets = bubbleRef.current.querySelectorAll(".speech");
    // console.log("compute", speechTargets);
    // textFit(speechTargets[0]);
  };

  const handleResize = React.useCallback(
    throttle(() => {
      if (applyConstraints()) {
        setSpeechBubblePosition();
      }

      // setTimeout(() => computeFontSize(), 10);
    }, 60),
    [],
  );

  const prepareBubble = async () => {
    if (!bubbleRef.current) {
      throw new Error("Speech bubble has not rendered");
    }
    // setShowTapToContinue(false);
    setIsPrepared(false);
    // if bubble is already showing, hide it
    if (show) {
      // console.log("hiding bubble");
      await hideBubble();
    }
    // setting bubble text triggers the process showing the speech bubble
    setBubbleText(speech);
    setSpeechBubblePosition();
    if (onBeforeShowSpeechBubble instanceof Function) {
      onBeforeShowSpeechBubble(bubbleRef?.current);
    }
  };

  const checkConstraints = async () => {
    // set scale to 1 before applying onstraints so we can calculate actual size
    await gsap.set(bubbleRef.current, { scale: 1 });
    return applyConstraints();
  };

  const handleTypingStart = () => {
    // console.log("onTypingStart");
    if (onTypingStart instanceof Function) {
      onTypingStart();
    }
  };

  const handleTypingComplete = () => {
    // set speech bubble to null. This is important as it allows 3po to
    // repeat the same phrase. Since setting the speech state triggers the useSpeak/useSpeechBubble
    // process via useEffect, the new speech must be different from the current speech value
    dispatch({ type: actions.speak, payload: "" });
    if (onTypingComplete instanceof Function) {
      onTypingComplete();
    }
  };

  /**
   * 1. Receive new speech
   * - hide the bubble
   * - set is prepared to false
   * - set the bubble text
   * - set the position based on anchor
   * - fire 'onBeforeShowSpeechBubble'
   */
  useLayoutEffect(() => {
    // console.log("1. Receive new speech", speech);
    if (!speech) return;
    speech && prepareBubble();
  }, [speech]);

  /**
   * 2. Whenever positions are set/adjusted,
   * set the arrow position and check constraints. If constraints pass
   * set is prepared to true. This will be first triggered
   * by 'prepareBubble'. But if constraints are broken by
   * the position set in prepareBubble, we may need to set
   * the positions again, at which we will checkConstraintsAndArrowPosition
   *
   * !IMPORTANT: There is a potential for an infinite loop here. When positions are updated
   * checkConstraints is called, which updates the positions if constraints are broken.
   */
  useLayoutEffect(() => {
    // console.log("new positions", positions);
    if (positions) {
      const arrowPosition = findArrowPosition();
      setArrowPosition(arrowPosition);
      checkConstraints().then((pass) => {
        if (pass) setIsPrepared(true);
      });
    }
  }, [positions]);

  /**
   * 3. Show the speech bubble
   * - speech bubble is now rendered
   * - apply constraints
   * - set the scale to 0
   * - animate entrance
   */
  useLayoutEffect(() => {
    if (isPrepared) {
      // console.log("3. isPrepared - show the speech bubble");
      showBubble();
    }
  }, [isPrepared]);

  useLayoutEffect(() => {
    document.addEventListener(
      GAME_STAGE_EVENTS.updateconstraints,
      handleGameStageUpdated,
    );
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener(
        GAME_STAGE_EVENTS.updateconstraints,
        handleGameStageUpdated,
      );
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return {
    bubbleRef,
    bubbleText,
    show,
    showTapToContinue,
    positions,
    arrowPosition,
    parseSpeech,
    handleTypingStart,
    handleTypingComplete,
    speechBubbleAnchorRef,
  };
};
