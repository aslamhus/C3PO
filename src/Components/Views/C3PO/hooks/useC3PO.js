import React, {
  useContext,
  useRef,
  useEffect,
  useMemo,
  useState,
  use,
} from "react";

import BinaryMessage from "../../../Binary/BinaryMessage";
import EnergyBar from "../../../UI/EnergyBar";
import ScoreCard from "../../../UI/ScoreCard/ScoreCard";
import { C3POContext } from "../context/context";
import { C3PO_ACTIONS, C3POStates } from "../context/Reducer";
import { getMessage } from "../../words";
import { useGameSound } from "../../../hooks/useGameSound";
import {
  CONTROL_STRIP_TYPE,
  useGameControl,
} from "../../../GameControl/hooks/useGameControl";
import { useAskQuestion } from "../../../GameControl/AskQuestion/hooks/useAskQuestion";
import { useSpeak } from "../../../SpeechBubble/useSpeak";
import useGamePlayer from "../../../GamePlayer/hooks/useGamePlayer";
import classNames from "classnames";
import { getEnergyLevel } from "../../../UI/EnergyBar/energy-levels";
import useGuess from "./useGuess";
import C3POControlStripMenu from "../Components/C3POControlStripMenu/C3POControlStripMenu";
import useC3POScore from "./useC3POScore";
import useC3POAnimate from "./useC3POAnimate/useC3POAnimate";
import usePowerUps from "../Components/PowerUps/hooks/usePowerUps";
import useStopWatch from "../../../GameControl/Clock/hooks/useStopWatch";
import Dictionary from "../Components/Dictionary/Dictionary";
import BinaryDecoder from "../../../GamePlayer/games/BinaryDecoder";
import useSave from "../../../GameSave/hooks/useSave";
import LevelUp from "../Components/LevelUp/LevelUp";
import { wait } from "../../../../utils/global-game-actions";
import { getDecodedCharArrayForMessage, getEnergy } from "../utils";
import { getRandomArrayElement } from "../../../../utils/utils";
import HintConsumable from "../Components/PowerUps/Types/HintConsumable";
import useBinaryLesson from "../Components/BinaryLesson/useBinaryLesson";
import C3POAnimate from "../C3POAnimate";

export const C3PO_GAME_MODE = {
  SINGLE_PLAYER: "single_player",
  PLAY_WITH_A_FRIEND: "play_with_a_friend",
};

export const C3PO_VIEW_SCREENS = {
  LESSON: "lesson",
  BINARY: "binary",
  DICT: "dict",
  LEVEL_UP: "level_up",
};
// const decoded = [];
// const decoded = [true, true, true, true, true, false, true, true, false, true];

export const useC3PO = ({ stage, isMobile }) => {
  const [state, dispatch] = useContext(C3POContext);
  const [levelComplete, setLevelComplete] = useState(false);
  const isGuessingRef = useRef(false);
  const energyRef = useRef(state.energy);

  const { currentViewScreen } = state;
  const { player } = useGamePlayer();

  /** @type {BinaryDecoder} gameHistroy */
  const gameHistory = useMemo(() => {
    return player?.getHistory(BinaryDecoder);
  }, [player, level]);

  const { incorrectGuesses, charsDecoded, wordsDecoded } = stats || {};

  const { savePlayer } = useSave();

  const { ask } = useAskQuestion();

  const { getBody, getAnimator, ref } = useC3POAnimate({
    loaded: state.loaded,
    getGameStage: stage.getGameStage,
    isMobile,
    onLoad() {
      dispatch({
        type: C3PO_ACTIONS.load,
        payload: true,
      });
      setSpeechBubbleAnchor(getAnimator().getBody().querySelector(".head"));
    },
  });

  const {
    speak: _speak,
    dismissSpeechBubble,
    setSpeechBubbleAnchor,
    setOffset,
    state: { isSpeaking, currentSpeaker, isTypingComplete },
  } = useSpeak({ getAnimator });

  const isC3POSpeaking = useMemo(
    () => isSpeaking && currentSpeaker === getAnimator().getSpeaker(),
    [isSpeaking, currentSpeaker],
  );

  const speak = (...args) => {
    setSpeechBubbleAnchor(getAnimator().getBody().querySelector(".head"));
    setOffset({ x: 0, y: !isMobile ? "-12.5%" : "-12.5%" });
    return _speak(...args);
  };

  const control = useGameControl();

  const decoded = useMemo(() => {
    return [];
    // if (!state.message) return [];
    // return getDecodedCharArrayForMessage(state.message, gameHistory);
  }, [state.message]);

  const askQuestion = async ({ question, responses }) => {
    // set the game stage constraints for the control pad
    stage.setConstraints({ x: [0, "50%"], y: [0, "100%"] });
    await speak(question, { tapToContinue: false });
    return ask({ question, responses });
  };

  const { cueSoundFx, cueMusic, music, fx, trackManagerRef, pauseMusic } =
    useGameSound();

  const {
    level,
    points,
    addToStats,
    stats,
    moveByteToScoreCard,
    scoreCardRef,
    setLevel,
    getLongestStreak,
    streaks,
    resetStats,
  } = useC3POScore({
    player,
    onStreak: () => {
      let c3poFx = fx.hello;
      if (Math.random() * 10 > 3) {
        c3poFx = getRandomArrayElement([
          // fx.ohhh,
          fx.goodnessGraciousMe,
          fx.helloIThink,
          fx.atLast,
          fx.ohhh,
        ]);
      }
      cueSoundFx(c3poFx);
    },
  });

  const {
    handleGuessComplete,
    handleGuessStart,
    handleGuessCorrect,
    handleGuessIncorrect,
  } = useGuess({
    player,
    getAnimator,
    state,
    control,
    onGuessStart: (char, binary) => {
      control.disableKeypad(true);
      isGuessingRef.current = true;
      dismissSpeechBubble();
      cueSoundFx(fx.working2);
    },
    onGuessComplete: () => {
      control.disableKeypad(false);
      isGuessingRef.current = false;
    },
    onCorrectGuess: ({ phrase, energy, countCharsFound, increment, bits }) => {
      setEnergy(energy);
      if (bits.every((bit) => bit.decoded)) {
        handleGameVictory();
        return;
      }
      speak(phrase, { tapToContinue: false });
    },
    onIncorrectGuess: ({ phrase, energy, decrement, bits }) => {
      setEnergy(energy);
      speak(phrase, { tapToContinue: false });
      addToStats("incorrectGuesses", 1);
      cueSoundFx(fx.error);
    },
  });

  const stopWatch = useStopWatch();

  const GAME_MODE = useMemo(() => {
    return state.customMessage
      ? C3PO_GAME_MODE.PLAY_WITH_A_FRIEND
      : C3PO_GAME_MODE.SINGLE_PLAYER;
  }, [state.customMessage]);

  const {
    enablePowerUpType,
    disablePowerUpType,
    disableAllPowerUps,
    enableAllPowerUps,
  } = usePowerUps();

  /**
   * TO DO: this needs to set the custom view screen component instead,
   * or use a useEffect to check if showBinary is true
   */
  const showBinary = (value = true) => {
    setCurrentViewScreen(C3PO_VIEW_SCREENS.BINARY);
    // control.toggleKeypad(true);
  };

  const showDictionary = (value = true) => {
    setCurrentViewScreen(C3PO_VIEW_SCREENS.DICT);
    control.toggleKeypad(false);
  };

  const showLevelUp = (value = true) => {
    setCurrentViewScreen(C3PO_VIEW_SCREENS.LEVEL_UP);
    control.toggleKeypad(false);
  };

  const energyLevelClassName = classNames(
    `energy-level-${getEnergyLevel(state.energy)}`,
    { "highlight-energy-bar": state.highlightEnergyBar },
  );

  const showC3PO = () =>
    dispatch({ type: C3PO_ACTIONS.updateC3poState, payload: C3POStates.SHOW });

  const toggleSpeechBubble = (bool) =>
    dispatch({ type: C3PO_ACTIONS.toggleSpeechBubble, payload: bool });

  /**
   * @param {Number|String} value - can be set to value, or incremented (+=10) or decremented (-=15)
   * @returns
   */
  const setEnergy = (value) => {
    value = getEnergy(value, energyRef.current);
    energyRef.current = value;
    dispatch({ type: C3PO_ACTIONS.setEnergy, payload: value });
  };

  const guessChar = (char, binary) => {
    control.disableKeys([char]);
    dispatch({ type: C3PO_ACTIONS.guessChar, payload: [char, binary] });
  };

  const setIntroFinished = (value) => {
    dispatch({ type: C3PO_ACTIONS.setIntroFinished, payload: value });
  };

  const setCurrentViewScreen = (value) => {
    dispatch({ type: C3PO_ACTIONS.setCurrentViewScreen, payload: value });
  };

  const highlightEnergyBar = (value) => {
    dispatch({ type: C3PO_ACTIONS.setHighlightEnergyBar, payload: value });
  };

  const handleGameOver = () => {
    setEnergy(0);
  };

  const binaryLesson = useBinaryLesson({
    toggleControls: control.toggleControls,
    currentViewScreen,
    setCurrentViewScreen,
    message: state.message,
    player,
  });
  /**
   * End game and return to start screen
   */
  const onGameOver = async () => {
    const c3po = getAnimator();
    disablePowerUpType(HintConsumable);
    // alert("game over");
    // disableAllPowerUps();
    control.disableKeypad(true);
    pauseMusic();

    // give player opportunity to revive c3po
    await c3po.collapse(cueSoundFx(fx.powerDown));
    setTimeout(async () => {
      if (energyRef.current > 0) {
        control.disableKeypad(false);
        await c3po.reset(0);
        await speak("That was close!", { tapToContinue: false });
        enablePowerUpType(HintConsumable);
        return;
      }
      // failed to revive
      cueMusic(music.tatooineEbonHawk);
      dispatch({ type: C3PO_ACTIONS.setGameOver, payload: true });
      disableAllPowerUps();
    }, 100);
  };

  const handleGameVictory = async () => {
    const c3po = getAnimator();
    await wait(2);

    handleLevelUp();
    control.resetKeypad();
    // control.disableKeys([...gameHistory.getCharsDecodedArray()]);
    speak("You solved it!!!", { tapToContinue: false });
    await c3po.celebrate(3);
  };

  const setMessage = (message) =>
    dispatch({
      type: C3PO_ACTIONS.setMessage,
      payload: message,
    });

  const setMessageForLevel = (level) => {
    const newMessage = getMessage(level, gameHistory.getMessagesDecoded());
    if (!newMessage) {
      return false;
    } else {
      setMessage(newMessage);
    }
    return true;
  };

  const completeStory = () => {
    dispatch({ type: C3PO_ACTIONS.setEnergy, payload: 1 });
    setCurrentViewScreen(null);
    dispatch({ type: C3PO_ACTIONS.setOutroStarted, payload: true });
  };

  const handleLevelUp = () => {
    setLevelComplete(true);
    cueSoundFx(fx.pazaakWin);
    const gameHistory = player.getHistory(BinaryDecoder);
    stopWatch.stop();
    // only level up in single player
    if (
      GAME_MODE == C3PO_GAME_MODE.SINGLE_PLAYER &&
      gameHistory.storyComplete
    ) {
      let nextLevel = gameHistory.getLevel() + 1;
      gameHistory.setLevel(nextLevel);
      setLevel(nextLevel);
    }
    // init fastest time
    if (!gameHistory.getFastestTime()) {
      gameHistory.setFastestTime(stopWatch.getTime());
    }
    // init longest streak
    if (!gameHistory.getLongestStreak()) {
      gameHistory.setLongestStreak(getLongestStreak());
    }
    savePlayer(player);

    showLevelUp();
  };

  const handleContinueAfterLevelUp = async (nextLevel) => {
    setLevelComplete(false);
    if (!gameHistory.storyComplete) {
      completeStory();
      return;
    }
    if (GAME_MODE == C3PO_GAME_MODE.PLAY_WITH_A_FRIEND) {
      control.endGame();
      return;
    }
    const c3po = getAnimator();

    // console.log("NEXT LEVEL", nextLevel);
    resetStats();
    if (!setMessageForLevel(nextLevel)) {
      handleNoMessagesToDecode();
    }
    dismissSpeechBubble();
    showBinary();
    control.toggleKeypad(true);
    stopWatch.reset();
    stopWatch.start();
    await wait(0.5);
    // TODO: Tell player how many charactrs are left to decode
    const remainingChars = gameHistory.getCharsRemaining();
    c3po.look("right");
    c3po.think();
    const phrases = [
      `Hmmmm....`,
      <>
        Can you help me decode this,{" "}
        <span className="player">{player.getName()}</span>?
      </>,
      "Hmmm!",
      "Oh, my! Another message!!",
    ];
    speak(getRandomArrayElement(phrases), {
      tapToContinue: false,
    });
  };

  const handleRestartGame = () => {
    // revert c3po game state to initial
    dispatch({ type: C3PO_ACTIONS.restartGame });
    control.toggleControls(false);
    enableAllPowerUps();
  };

  const handleNoMessagesToDecode = async () => {
    const c3po = getAnimator();
    await wait(1.2);
    control.disableKeypad();
    c3po.think();
    await speak(
      "Well, you've done it! There are no more messages to decode. Come back another day!",
      {
        tapToContinue: false,
      },
    );
  };

  /** Show Energy Bar */
  useEffect(() => {
    if (state.energy != null && state.energy != undefined) {
      control.setControlStripComponent(
        <EnergyBar
          now={state.energy}
          highlight={state.highlightEnergyBar}
          paused={stopWatch.paused}
        />,
        CONTROL_STRIP_TYPE.TERTIARY,
        {
          overwrite: true,
        },
      );
    }
    if (state.energy <= 0) {
      onGameOver();
    }
  }, [state.energy, state.highlightEnergyBar, stopWatch.paused]);

  const BinaryMessageView = useMemo(() => {
    return (
      <BinaryMessage
        // decoded={Array.from({ length: state.message?.length }).map(
        //   (_, index) => index != state.message.length - 1,
        // )}
        // decoded={[]}
        show={currentViewScreen == C3PO_VIEW_SCREENS.BINARY}
        hidden={currentViewScreen != C3PO_VIEW_SCREENS.BINARY}
        onShow={() => showBinary()}
        message={state.message}
        guessChar={state.guessChar}
        onCharDecoded={({ char, id, binaryCode, byteRef }) => {
          gameHistory.pushDecodedChar(char, binaryCode);
          cueSoundFx(fx.success);
          moveByteToScoreCard(byteRef, {
            onComplete: () => {
              addToStats("charsDecoded", 1);
              gameHistory.setCharsDecodedCount(stats.charsDecoded + 1);
            },
          });
        }}
        onWordDecoded={({ word, char, id, binaryCode, byteRef }) => {
          moveByteToScoreCard(byteRef, {
            onComplete: () => {
              addToStats("wordsDecoded", 1);
              gameHistory.setWordsDecodedCount(stats.wordsDecoded);
              gameHistory.pushWordsDecoded(word);
            },
          });
          cueSoundFx(fx.heal);
        }}
        onMessageDecoded={(message) => {
          // console.log("message decoded", message);
          gameHistory.pushMessageDecoded(message);
        }}
        onGuessComplete={handleGuessComplete}
        onGuessStart={handleGuessStart}
        onGuessCorrect={handleGuessCorrect}
        onGuessIncorrect={handleGuessIncorrect}
      ></BinaryMessage>
    );
  }, [decoded, state.message, state.guessChar, currentViewScreen]);

  const DictionaryView = useMemo(() => {
    return (
      <Dictionary
        hidden={currentViewScreen != C3PO_VIEW_SCREENS.DICT}
        player={player}
      />
    );
  }, [player, currentViewScreen]);

  const LevelUpView = useMemo(() => {
    return (
      <LevelUp
        // onLevelUp={getEquipped}
        stats={stats}
        time={stopWatch.time}
        onContinue={handleContinueAfterLevelUp}
        level={level}
        longestStreak={getLongestStreak()}
        hidden={currentViewScreen != C3PO_VIEW_SCREENS.LEVEL_UP}
        gameHistory={gameHistory}
        onNewRecord={(id, value, previousRecord) => {
          console.log("new record", { id, value, previousRecord });
        }}
        points={points}
      />
    );
  }, [
    level,
    levelComplete,
    player,
    currentViewScreen,
    gameHistory,
    streaks,
    stats,
    points,
  ]);

  useEffect(() => {
    // console.log("levelComplete", levelComplete);
  }, [levelComplete]);

  useEffect(() => {
    // console.log("current view screen", currentViewScreen);
  }, [currentViewScreen]);

  useEffect(() => {
    control.setControlStripComponent(
      <ScoreCard
        ref={scoreCardRef}
        points={points}
        level={level}
        player={player}
        wordsDecoded={wordsDecoded}
        charsDecoded={charsDecoded}
        incorrectGuesses={incorrectGuesses}
        time={stopWatch.time}
      />,
      CONTROL_STRIP_TYPE.PRIMARY,
    );
  }, [points, level, stopWatch.time]);

  useEffect(() => {
    control.setControlStripComponent(
      <C3POControlStripMenu
        showDictionary={showDictionary}
        showBinary={() => {
          showBinary();
          control.toggleKeypad(true);
        }}
        currentViewScreen={currentViewScreen}
        disabled={
          currentViewScreen === C3PO_VIEW_SCREENS.LEVEL_UP ||
          !state.introFinished
        }
      />,
      CONTROL_STRIP_TYPE.SECONDARY,
    );
  }, [currentViewScreen]);

  useEffect(() => {
    if (state.energy <= 0) return;

    setEnergy(state.energy - 0.005);
  }, [stopWatch.time]);

  /**
   * When intro is finished, start the timer and set the message
   */
  useEffect(() => {
    if (state.introFinished) {
      stopWatch.start();
    }
  }, [state.introFinished]);

  // set the story message, player's custom message, or the next level message
  useEffect(() => {
    if (!gameHistory.storyComplete) {
      return setMessage(state.storyMessage);
    }
    if (GAME_MODE === C3PO_GAME_MODE.PLAY_WITH_A_FRIEND) {
      return setMessage(state.customMessage);
    }
    if (!setMessageForLevel(level)) {
      handleNoMessagesToDecode();
    }
  }, []);

  return {
    ref,
    getBody,
    getAnimator,
    energyLevelClassName,
    state: {
      ...state,
      isSpeaking,
      isC3POSpeaking,
      isTypingComplete,
    },
    control,
    binaryLesson,
    actions: {
      cueSoundFx,
      cueMusic,
      dismissSpeechBubble,
      setSpeechBubbleAnchor,
      showBinary,
      guessChar,
      handleGuessStart,
      toggleSpeechBubble,
      getGameStage: stage.getGameStage,
      askQuestion,
      showC3PO,
      speak,
      askQuestion,
      setEnergy,
      handleRestartGame,
      handleGameOver,
      setIntroFinished,
      highlightEnergyBar,
    },
    sound: {
      cueSoundFx,
      cueMusic,
      music,
      fx,
    },
    currentViewScreen,
    views: {
      BinaryMessageView,
      DictionaryView,
      LevelUpView,
      LessonView: binaryLesson.LessonView,
    },
  };
};
