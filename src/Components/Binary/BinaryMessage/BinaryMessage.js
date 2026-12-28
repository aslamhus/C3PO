import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useLayoutEffect,
  useCallback,
} from "react";
import gsap from "gsap";
import Byte from "../Byte/Byte";
import { getByteDataFromMessage, connectFullWords } from "./utils";
import "./binary-message.css";
import { displayBits } from "../../Views/C3PO/Components/BinaryLesson/Slides/animations/slide1/display-bits";
import { useGameSound } from "../../hooks/useGameSound";
import useBytesMounted from "./hooks/useBytesMounted";
import { motion, AnimatePresence } from "framer-motion";
import classNames from "classnames";
const animationSpeed = 0.5;

/**
 * TODO:
 * handleCharDecoded should fire onGuessCorrect,
 * handleGuessAnimationComplete should only fire onGuessIncorrect
 * Remove onGuessAnimationComplete or make it only deal with animation logic,
 * remove onCharDecoded
 */
export default function BinaryMessage({
  message,
  decoded = [],
  hidden,
  show,
  onShow,
  guessChar,
  onGuessStart,
  onGuessComplete,
  onGuessCorrect,
  onGuessIncorrect,
  onWordDecoded,
  onCharDecoded,
  onMessageDecoded,
}) {
  const [byteData, setByteData] = useState([]);
  const binaryRef = useRef();

  const sound = useGameSound();

  const {
    onByteMount,
    bytesReady,
    isMounted,
    bytesDisplayed,
    setBytesDisplayed,
  } = useBytesMounted({
    message,
    hidden,
    onDisplayBytes: () => {
      console.log("bytes ready -> display bits", {
        bytesReady,
        isMounted,
        binaryRef,
      });
      displayBits(binaryRef, 0, sound, ".byte-bits", "chirp")
        .play()
        .then(() => {
          setBytesDisplayed(true);
        });
    },
  });
  const masterTimelineRef = useRef(
    gsap.timeline({
      paused: true,
    }),
  );
  const childTimelinesRef = useRef([]);

  const binaryMessageClassname = classNames("binary-message", {
    "bytes-displayed": bytesDisplayed,
    ready: bytesReady,
  });

  /**
   * Guess
   *
   * setting guess state in child <Byte/> component
   * begins animations
   *
   * @param {string} binary - the binary code of the guess letter,
   * to match agains the byte
   * */
  const guess = (guessChar) => {
    const [char, binary] = guessChar;
    let delay = 0,
      delayIncrement = 0.1 * animationSpeed,
      guessWasCorrect = false,
      countCharsFound = 0;

    const { current: masterTl } = masterTimelineRef;
    // clear animation timeline
    masterTl.clear();
    // Note: we don't actually change the decoded state
    // at this point, we simply count the total characters decoded (if any)
    // decoding happens in the child component, Byte, so that the decoded
    // animation can run at the appropriate time. The decoded animation
    // is triggered by setting bytes "decoded" prop to true
    let bits = byteData.map((data, index) => {
      if (data.binary == binary) {
        countCharsFound++;
        guessWasCorrect = true;
      }
      data.guess = binary;
      return data;
    });
    // send the guess to the byte component
    setByteData(bits);

    childTimelinesRef.current.forEach(([childTl, id, char]) => {
      // console.log("play animation for", char, { timelinesChar: char });
      childTl.play();
      childTl.progress(0);
      masterTl.add(childTl, delay);
      delay += delayIncrement;
    });

    masterTl.eventCallback("onStart", () => handleGuessStart(char, binary));

    masterTl.eventCallback("onComplete", () =>
      handleGuessAnimationComplete(
        guessWasCorrect,
        countCharsFound,
        char,
        binary,
        bits,
      ),
    );
    masterTl.play(0);
  };

  // /**
  //  * Fired after byte guess animation completes
  //  */
  const handleCharDecoded = ({
    char,
    binaryCode,
    id,
    byteRef,
    wordFound = false,
  }) => {
    if (onCharDecoded instanceof Function) {
      onCharDecoded({ char, binaryCode, id, byteRef, wordFound });
    }
  };

  const handleWordDecoded = ({ char, id, byteRef, binaryCode }) => {
    if (!isMounted) return;
    // Note: when the word is decoded, the byte holding the last guessed char
    // will be removed from byteData, so it never fires onCharDecoded.
    // Therefore we should fire onCharDecoded with the last guessed char
    if (onWordDecoded instanceof Function) {
      onWordDecoded({ word: char, char: guessChar, id, byteRef });
    }
    handleCharDecoded({
      char: guessChar[0],
      binaryCode,
      id,
      byteRef,
      wordFound: true,
    });
  };

  const handleGuessAnimationComplete = (
    guessWasCorrect,
    countCharsFound,
    char,
    binary,
    bits,
  ) => {
    // note: once the guess animation is complete we can safely set each
    // correctly guessed bit decoded property to true
    bits = bits.map((b) => {
      if (b.binary == binary) {
        b.decoded = true;
      }
      return b;
    });
    bits = connectFullWords(bits);

    setByteData(bits);
    const params = [guessWasCorrect, countCharsFound, char, binary, bits];
    if (onGuessComplete instanceof Function) {
      onGuessComplete(...params);
    }
    if (guessWasCorrect) {
      if (onGuessCorrect instanceof Function) {
        onGuessCorrect(...params);
      }
    } else {
      if (onGuessIncorrect instanceof Function) {
        onGuessIncorrect(...params);
      }
    }
  };

  const handleGuessStart = () => {
    if (onGuessStart instanceof Function) {
      onGuessStart(byteData);
    }
  };

  const addByteAnimationToTimeline = (id, timeline, char) => {
    // console.log("add  timeline", { id, char });
    childTimelinesRef.current.push([timeline, id, char]);
  };

  const removeByteAnimationTimeline = (id, char) => {
    childTimelinesRef.current = childTimelinesRef.current.filter(
      ([timeline, _id]) => {
        if (_id == id) {
          // console.log("remove byte animation", { id, char });
        }
        return _id != id;
      },
    );
  };

  /**
   * Guess a character
   */
  useEffect(() => {
    if (guessChar) {
      guess(guessChar);
    }
  }, [guessChar]);

  /**
   * Set the byte data when a new message is received
   */
  useEffect(() => {
    if (!message?.length) return;
    let data;
    try {
      data = getByteDataFromMessage(message, decoded);
    } catch (error) {
      console.error("error converting message to bytes", { message }, error);
      throw error;
    }
    setByteData(connectFullWords(data));
    const preDecodedChars = data
      .filter((bit) => bit.decoded)
      .map((bit) => bit.char);
    if (preDecodedChars.length) {
      // TODO: check if every each unique predecoded char covers all its instances
      // and ony then, disable the chars
      // control.disableKeys(preDecodedChars);
    }
    setBytesDisplayed(false);
    console.log("message", message);
  }, [message]);

  useEffect(() => {
    if (!byteData.length) return;
    if (byteData.every((bit) => bit.decoded === true)) {
      if (onMessageDecoded instanceof Function) {
        onMessageDecoded(message);
      }
    }
  }, [byteData]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.05 }}
      ref={binaryRef}
      className={binaryMessageClassname}
      // style={{ opacity: 0 }}
      hidden={hidden}
    >
      <div className="binary-message-scroll-container">
        {byteData.map((data, index) => {
          return (
            <React.Fragment key={`binary-message-${data.uniqid}`}>
              <Byte
                {...data}
                id={`binary-message-${data.uniqid}`}
                index={index}
                binaryCode={data.binary}
                guessBinary={data.guess}
                char={data.char}
                wordFound={data?.wordFound}
                animationDelay={data.animationDelay}
                // onByteGuessAnimationComplete={onByteGuessAnimationComplete}
                onBuildAnimationTimeline={addByteAnimationToTimeline}
                onRemoveAnimationTimeline={removeByteAnimationTimeline}
                onCharDecoded={handleCharDecoded}
                onWordDecoded={handleWordDecoded}
                animationSpeed={animationSpeed}
                onMount={onByteMount}
              />
            </React.Fragment>
          );
        })}
      </div>
    </motion.div>
  );
}
