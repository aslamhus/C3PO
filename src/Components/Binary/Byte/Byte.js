import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { binaryToCharacter } from "../../ControlKeypad/binaryDict";
import {
  getTimeline,
  animateDecode,
  createByteDecodedTimeline,
} from "./animations";
import "./byte.scss";
import classNames from "classnames";
import gsap from "gsap";
import { createWordFoundTimeline } from "../BinaryMessage/utils";
import NumberFlow from "@number-flow/react";
import ByteWithBits from "../../Views/C3PO/Components/BinaryLesson/Components/ByteWithBits";

export const Byte = React.forwardRef((props, ref) => {
  const {
    id,
    index,
    char,
    colors = ["#55e142", "#02914e", "#c3ff4c"],

    // colors = ["#54e14200", "#02914e00", "#c3ff4c00"],
    binaryCode,
    guessBinary,
    animationDelay = 0,
    onByteGuessAnimationComplete,
    onBuildAnimationTimeline,
    onRemoveAnimationTimeline,
    onCharDecoded,
    onWordDecoded,
    decoded: _decoded,
    wordFound: _wordFound = false,
    animationSpeed,
    wordAlreadyFound,
    focusContext,
    onMount,
  } = props;

  const byteRef = useRef();
  const updateTickRef = useRef(0);
  const byteIndexRef = useRef(0);
  const [isMounted, setIsMounted] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [binaryAnimatingValue, setBinaryAnimatingValue] = useState(binaryCode);
  const [guessAnimationComplete, setGuessAnimationComplete] = useState(false);
  const [isDecoded, setIsDecoded] = useState(_decoded);
  const [wordFound, setIsWordFound] = useState(_wordFound);
  const [wordFoundAnimationComplete, setWordFoundAnimationComplete] =
    useState(false);
  const [decodedChar, setDecodedChar] = useState(
    _decoded ? binaryToCharacter[guessBinary] : "",
  );
  const [timeline, _setTimeline] = useState(null);
  const timelineRef = useRef(null);
  const setTimeline = (value) => {
    _setTimeline(value);
    timelineRef.current = value;
  };

  const byteClassNames = classNames(`byte`, {
    decoded: isDecoded || wordFound,
    "word-found": wordFound,
    "word-found-animation-complete":
      wordAlreadyFound || wordFoundAnimationComplete,
  });

  const buildGuessAnimation = (
    callbacks = { onComplete: null, onStart: null, onUpdate: null },
  ) => {
    const timeline = getTimeline(byteRef, colors, {
      duration: 0.3 * animationSpeed,
      delay: 0,
      ...callbacks,
    });
    setTimeline(timeline);

    if (onBuildAnimationTimeline instanceof Function) {
      onBuildAnimationTimeline(id, timeline, char);
    }
  };

  const removeGuessAnimation = () => onRemoveAnimationTimeline(id, char, index);

  const startDecodeSuccessAnimation = () => {
    const tl = createByteDecodedTimeline(byteRef.current);
    tl.play();
  };

  const handleDecode = useCallback(() => {
    // if (!guessBinary || !binaryCode) return;
    if (guessBinary == binaryCode) {
      // success animation
      startDecodeSuccessAnimation();
      setDecodedChar(char);
      setIsDecoded(true);

      return true;
    }
    return false;
  }, [guessBinary]);

  const startWordFoundAnimation = () => {
    if (props.wordAlreadyFound) return;
    const tl = createWordFoundTimeline(byteRef.current, 1);
    tl.eventCallback("onComplete", () => setWordFoundAnimationComplete(true));
    tl.play();
  };

  useEffect(() => {
    if (guessAnimationComplete) {
      setGuessAnimationComplete(false);
      handleDecode();
    }
  }, [guessAnimationComplete]);

  useEffect(() => {
    // don't trigger onWordDecoded until the byte is mounted,
    // as sometimes the game starts with predecoded words
    if (!wordFound) return;

    if (wordFound && !wordFoundAnimationComplete) {
      startWordFoundAnimation();

      // console.log("WORD DECODED");
      if (onWordDecoded instanceof Function) {
        onWordDecoded({ char, id, binaryCode, byteRef });
      }
    }
  }, [wordFound]);

  useEffect(() => {
    if (_wordFound != wordFound) {
      setIsWordFound(_wordFound);
    }
  }, [_wordFound]);

  useEffect(() => {
    if (isDecoded) {
      removeGuessAnimation();
      if (!isMounted) return;

      if (onCharDecoded instanceof Function) {
        onCharDecoded({ char, binaryCode, id, byteRef });
      }
    }
  }, [isDecoded]);

  useEffect(() => {
    if (wordFound) {
      removeGuessAnimation();
    }
  }, [wordFound]);

  useEffect(() => {
    if (!isMounted) {
      setIsMounted(true);
      if (onMount instanceof Function) {
        onMount(char, index);
      }
    }

    if (isDecoded || wordFound) return;
    buildGuessAnimation({
      onStart: () => {
        setIsAnimating(true);
        setGuessAnimationComplete(false);
      },
      onComplete: () => {
        setIsAnimating(false);
        setGuessAnimationComplete(true);
        updateTickRef.current = 0;
        byteIndexRef.current = 0;
      },
      onUpdate: () => {
        let speed = 5;
        let length = 8;
        let bits = binaryCode.split("");
        updateTickRef.current++;
        if (updateTickRef.current % speed === 0) {
          byteIndexRef.current++;
        }
        if (byteIndexRef.current > 7) {
          byteIndexRef.current = 0;
        }

        bits[byteIndexRef.current] = bits[byteIndexRef.current] == 0 ? 1 : 0;
        let value = bits.join("");
        // console.log("update!", value);
        setBinaryAnimatingValue(value);
      },
    });
    return () => {
      removeGuessAnimation();
    };
  }, []);

  return (
    <div
      id={id}
      ref={byteRef}
      className={byteClassNames}
      // data-char={char}
      data-binary-code={binaryCode}
    >
      {/* <div className="animating-color-overlay"></div> */}
      {isDecoded && !wordFound && (
        <p className="letter-found">{char ?? "??"}</p>
      )}
      {!isDecoded && !wordFound && (
        <>
          {/* <ByteWithBits
            byteData={[
              // { binary: !isAnimating ? binaryCode : binaryAnimatingValue },
              { binary: binaryCode },
            ]}
            noContainer={true}
          /> */}
          <span className="byte-bits">
            {!isAnimating ? binaryCode : binaryAnimatingValue}
          </span>
          {/* <NumberFlow
            value={!isAnimating ? binaryCode : binaryAnimatingValue}
            format={{ style: "decimal", useGrouping: false }}
            trend={0}
            isolate={true}
            digits={8}
          ></NumberFlow> */}
        </>
      )}
      {wordFound && <p className="word-found">{char}</p>}
    </div>
  );
});

export default Byte;
