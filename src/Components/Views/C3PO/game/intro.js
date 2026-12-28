import React from "react";
import { speed } from "../../../../config";
import gameEvents from "./events";
import { wait, createSkippable } from "@utils/global-game-actions";

import BinaryDecoder from "../../../GamePlayer/games/BinaryDecoder";
import Player from "../../../GamePlayer/Player";
import shuffle from "lodash/shuffle";

/**
 * Main game loop for C3PO
 *
 * How do main game loops work?
 * Each Game has its own main hook, i.e. useC3PO.js.
 * This hook returns the game dependencies, specifically:
 * - state
 * - actions
 * - game control
 * - sound control
 *
 * These depencies are then passed to the main game loop.
 * The main game loop groups actions into events like "questionIdentity" or "startGameInstruction".
 * The events are composed of actions that are executed in a specific order.
 * Main function handles the execution of all the game events.
 *
 *
 * @typedef {Object} MainProps
 * @property {Object} state - the c3po state
 * @property {Object} actions - all c3po action dependencies
 * @property {Object} control - the game control object
 * @property {Object} sound - the game sound object
 * @property {Player} player - the player
 *
 * @param {MainProps} - props
 */
export const intro = async ({
  state,
  actions,
  control,
  sound,
  player,
  tip,
  binaryLesson,
  getAnimator,
  R2,
}) => {
  // testBinaryKeyboard({ state, actions, control });
  // return;
  // testSpeechBubbleAndKeypadToggle({ state, actions, control, stage });
  // return;
  const { cueSoundFx, cueMusic, music, fx } = sound;
  const c3po = getAnimator();
  const { showTip, hideTip, getTipFocusContext } = tip;

  const {
    speak,
    askQuestion,
    dismissSpeechBubble,
    showBinary,
    guessChar,
    getGameStage,
    showC3PO,
    handleGameOver,
    setIntroFinished,
    highlightEnergyBar,
  } = actions;

  const gameHistory = player.getHistory(BinaryDecoder);
  // reset all previous state

  control.toggleKeypad(false);
  control.toggleControls(false);
  control.resetKeypad();
  // control.disableKeys([...gameHistory.getCharsDecodedArray()]);

  await dismissSpeechBubble();
  let musicCues = [
    music.jawaTheme,
    music.desertAndRobotAuction,
    music.tatooineDuneSea,
  ];
  if (gameHistory.skipInstructions) {
    musicCues = shuffle([
      music.jawaTheme,
      music.desertAndRobotAuction,
      music.tatooineDuneSea,
    ]);
  }
  cueMusic(musicCues);
  c3po.reset();
  R2.getAnimator().clearProps();
  showC3PO();
  await gameEvents.exitStageLeft(c3po, 0);

  c3po.setXPercent(0);

  // define show keypad with guess char as callback when pressing a key
  const showKeypad = (show = true) => {
    control.toggleKeypad(show, { onPressChar: guessChar });
  };
  let skippable = createSkippable();
  /****** start all actions here *******/
  // testExplainBinary({
  //   state,
  //   actions,
  //   control,
  //   sound,
  //   player,
  //   tip,
  //   skippable,
  //   binaryLesson,
  //   getAnimator,
  //   showKeypad,
  //   R2,
  // });
  // return;
  if (
    gameHistory.played &&
    !gameHistory.skipInstructions &&
    !gameHistory.storyComplete
  ) {
    showTip(
      <button
        className="hud-button"
        data-focus={0}
        data-focus-context={getTipFocusContext()}
        onClick={() => {
          skippable.skip();
          hideTip();
          gameHistory.setSkipInstructions(true);
        }}
      >
        Skip
      </button>,
      {
        hideTimeout: 5000,
      },
    );
  }

  try {
    setTimeout(() => {
      if (gameHistory.skipInstructions || gameHistory.storyComplete) {
        skippable.skip();
      }
    }, 1);
    await skippable(
      gameEvents.peekAbooEntrance(c3po, speak, skippable),
      "peakAboo",
    );

    let identityConfirmed = await skippable(
      gameEvents.questionIdentity(
        c3po,
        control.toggleControls,
        speak,
        askQuestion,
        dismissSpeechBubble,
        player,
        skippable,
      ),
    );

    if (!identityConfirmed) {
      // c3po.think();
      await gameEvents.exitStageLeft(c3po, 2);

      control.endGame();
      return;
    }
    await skippable(speak("Thank goodness!"));
    await skippable(dismissSpeechBubble());

    // begin game instruction
    let willYouHelpMe = await skippable(
      gameEvents.startGameInstruction({
        c3po,
        getGameStage: getGameStage(),
        speak,
        askQuestion,
        dismissSpeechBubble,
        showBinary,
        showKeypad,
        sound,
        player,
        skippable,
        control,
        binaryLesson,
        highlightEnergyBar,
        R2,
      }),
    );
    if (willYouHelpMe === false) {
      handleGameOver();
      return;
    }
  } catch (error) {
    // skip game instruction and move c3po to position
    if (error.name != "AbortError") {
      throw error;
    }
    showBinary();
    showKeypad();
    dismissSpeechBubble();
    control.toggleControls(true);
    c3po.reset();
    c3po.animate(c3po.body, { rotate: 0, x: 0, duration: 0 });
    await c3po.walkTo(0.025, { steps: 1, duration: 0 });
  }

  control.disableKeypad(false);
  // game begins
  gameHistory.setPlayed(true);
  player.save();
  setIntroFinished(true);
  return true;

  // showKeypad();
};

const testExplainBinary = async ({
  state,
  actions,
  control,
  sound,
  player,
  tip,
  skippable,
  binaryLesson,
  getAnimator,
  showKeypad,
  R2,
}) => {
  const {
    speak,
    askQuestion,
    dismissSpeechBubble,
    showBinary,
    guessChar,
    getGameStage,
    showC3PO,
    handleGameOver,
    setIntroFinished,
    highlightEnergyBar,
  } = actions;
  const { cueSoundFx, cueMusic, music, fx } = sound;
  const c3po = getAnimator();
  const { showTip, hideTip, getTipFocusContext } = tip;
  c3po.reset();
  c3po.animate(c3po.body, { rotate: 0, x: 0, duration: 0 });
  await c3po.walkTo(0.025, { steps: 1, duration: 0 });
  gameEvents.startGameInstruction({
    c3po,
    getGameStage: getGameStage(),
    speak,
    askQuestion,
    dismissSpeechBubble,
    showBinary,
    showKeypad,
    player,
    skippable,
    control,
    binaryLesson,
    showKeypad,
    sound,
    control,
    highlightEnergyBar,
    R2,
  });
  return;
  await showBinary();
  gameEvents.explainBinary({
    skippable,
    speak,
    binaryLesson,
    dismissSpeechBubble,
    player,
    c3po,
    showKeypad,
    control,
  });
};
