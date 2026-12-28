import React, { useRef } from "react";

import { C3POFeeling } from "../animations/feelings/feelings";
export default function useGuess({
  getAnimator,
  state,
  control,
  onGuessStart,
  onCorrectGuess,
  onIncorrectGuess,
  onGuessComplete,
  player,
}) {
  const { energy, message } = state;
  const lastPhraseRef = useRef();

  const handleGuessStart = () => {
    const c3po = getAnimator();
    c3po.rest(0);
    c3po.look("right", 0);
    if (onGuessStart instanceof Function) {
      onGuessStart();
    }
  };

  const handleGuessComplete = async (
    wasCorrect,
    countCharsFound,
    char,
    binary,
    bits,
  ) => {
    if (onGuessComplete instanceof Function) {
      onGuessComplete();
    }
  };

  const handleGuessCorrect = (
    guessWarCorrect,
    countCharsFound,
    char,
    binary,
    bits,
  ) => {
    const c3po = getAnimator();
    const decodedBits = bits.filter((b) => b.decoded);

    // check if message is completely decoded -> game complete
    if (char === " ") {
      countCharsFound /= 2;
    }
    let increment = parseFloat(Number(countCharsFound) * 0.025);
    const currentEnergy = energy + increment;
    let phrases = [
      <>
        Well done, master <span className="player">{player.getName()}!</span>
      </>,
      `I believe in you!`,
      `Oh, excellent!`,
      `Hurray!`,
      `Oh, wonderful!`,
      `I'm impressed!`,
      `Bravo!`,
      `Good guessing!`,
    ];
    if (
      C3POFeeling["near-death"](currentEnergy) ||
      C3POFeeling.dazed(currentEnergy) ||
      C3POFeeling.faint(currentEnergy)
    ) {
      phrases = [
        `I was starting to worry!`,
        `I think we're going to make it!`,
        `Thank the maker!`,
        `I never doubted you!`,
        `I can see again!`,
        "Oh, oh, that's much better!",
      ];
    }
    if (
      C3POFeeling.well(currentEnergy) ||
      C3POFeeling.excellent(currentEnergy)
    ) {
      phrases = [
        `Almost there!`,
        `I wish R2 could see this!`,
        `You're quite clever...for a human being.`,
        "It's quite possible we're going to make it.",
        `This is easy!`,
      ];
    }
    c3po.celebrate(3);

    if (onCorrectGuess instanceof Function) {
      onCorrectGuess({
        phrase: getPhrase(phrases),
        energy: currentEnergy,
        increment,
        countCharsFound,
        bits,
      });
    }
  };

  /**
   * Get C3PO phrase without repeating the last phrase
   * @param {*} phrases
   * @returns
   */
  const getPhrase = (phrases) => {
    let randIndex = Math.floor(Math.random() * phrases.length);
    let phrase = phrases[randIndex];
    while (phrase == lastPhraseRef.current) {
      randIndex = Math.floor(Math.random() * phrases.length);
      phrase = phrases[randIndex];
    }
    lastPhraseRef.current = phrase;
    return phrase;
  };

  const getSurvivalProbability = () => {
    const allKeys = control.getKeys();
    const possibleKeysToGuess = allKeys.filter(
      (key) => !control.state.disabledKeys[key],
    ).length;
    const correctCharsDistinct = Object.keys(
      Array.from(state.message).reduce((acc, char) => {
        acc[char] = true;
        return acc;
      }, {}),
    );
    const energyLeft = (parseFloat(energy) - 0.1) * 10;
    const p =
      1 - (1 - correctCharsDistinct.length / possibleKeysToGuess) ** energyLeft;

    return p.toFixed(5);
  };

  const handleGuessIncorrect = async (
    uessWasCorrect,
    countCharsFound,
    char,
    binary,
    bits,
  ) => {
    const c3po = getAnimator();
    // increment bad guesses
    const decrement = 0.1;
    const currentEnergy = energy - decrement;

    // actions
    if (currentEnergy <= 0.25) {
      c3po.dazed();
    } else {
      c3po.fret();
    }
    //phrases
    let phrases = [
      `Goodness gracious me...`,
      `Oh, wonderful...`,
      `We're doomed.`,
      `How did it come to this?`,
      `I blame R2.`,
      "Well, don't blame me.",
      `I'm not long for this world...`,
      "I seem to be made to suffer.",
      "This is madness!",
    ];
    if (C3POFeeling.faint(currentEnergy)) {
      phrases = [
        `I'm going to regret this.`,
        `Our chances of survival are approximately ${getSurvivalProbability()}!`,

        `I've got a bad feeling about this...`,
        `Not quite.`,
        "I need an oil bath....",
        "Sometimes I just don't understand human behaviour.",
        "Well, that's not right.",
        "Oh, my circuits...",
      ];
    }
    if (
      C3POFeeling["near-death"](currentEnergy) ||
      C3POFeeling.dazed(currentEnergy)
    ) {
      phrases = [
        `Low... battery... `,
        "I'm fading...",
        "I feel faint...",
        "ZZzzzzzppt---fs",
        "Everything is going rather grey...",
        "I'm not ready to die!",
        <>
          I feel sketchy, master{" "}
          <span className="player">{player.getName()}...</span>
        </>,
      ];
    }
    if (onIncorrectGuess instanceof Function) {
      onIncorrectGuess({
        phrase: getPhrase(phrases),
        energy: currentEnergy,
        decrement,
        bits,
      });
    }
  };

  // const hint = async (oppositeCase, c3po) => {
  //   // dismissSpeechBubble();
  //   await c3po.rest(0);
  //   await c3po.proposeIdea();
  //   speak(
  //     <>
  //       But I wonder if there's{" "}
  //       {oppositeCase.caseType == "lowercase" ? "a small" : "a big"}{" "}
  //       <span className="letter-not-found">{oppositeCase.char}</span>?
  //     </>,
  //     { tapToContinue: false },
  //   );
  // };

  return {
    handleGuessComplete,
    handleGuessStart,
    handleGuessCorrect,
    handleGuessIncorrect,
  };
}
