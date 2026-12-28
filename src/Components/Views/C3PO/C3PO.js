import React, { useState, useRef, useEffect } from "react";
import c3po from "@images/C-3P0.png";
import SpeechBubble from "../../SpeechBubble/SpeechBubble";
import Body from "./Body/Body";
import { C3PO_VIEW_SCREENS, useC3PO } from "./hooks/useC3PO";
import { useGameStage } from "../../GameStage/hooks/useGameStage";
import TatooineBackground from "./TatooineBackground/TatooineBackground";
import useGamePlayer from "../../GamePlayer/hooks/useGamePlayer";
import { useTipModal } from "../../UI/Modals/TipModal/useTipModal";
import useSave from "../../GameSave/hooks/useSave";
import ViewScreenPortal from "../../GameControl/ViewScreen/ViewScreenPortal";
import HudFooterPortal from "../../UI/HUD/Components/HudFooterPortal";
import PowerUpContainer from "./Components/PowerUps/PowerUpContainer";
import useC3POPowerUps from "./hooks/useC3POPowerUps";
import GameOverModal from "./Components/GameOverModal/GameOverModal";
import GameButton from "../../UI/Buttons/GameButton";
import R2D2 from "./R2D2/R2D2";
import useR2D2 from "./R2D2/hooks/useR2D2";
import outro from "./game/outro";
import { intro } from "./game/intro";
import "./c3po.css";

const C3PO = ({ isMobile }) => {
  const stage = useGameStage();
  const viewScreenPortalRef = useRef();
  const tatooineBgRef = useRef(0);
  // get state, actions, game control, and sound control from useC3PO hook
  const {
    ref,
    getBody,

    getAnimator,
    state,
    actions,
    control,
    sound,
    bodyClassNames,
    energyLevelClassName,
    currentViewScreen,
    views,
    binaryLesson,
  } = useC3PO({
    stage,
    isMobile,
  });

  const { player } = useGamePlayer();

  const {
    loaded,
    c3poState,
    showSpeechBubbleAnimationDuration,
    showTapToContinue,
    energy,
    isC3POSpeaking,
    gameOver,
    introFinished,
    outroStarted,
  } = state;
  const tip = useTipModal();
  // handle game start by passing game state, actions, game control, and sound control to main game loop
  const { savePlayer } = useSave();

  const R2 = useR2D2({
    isMobile,
    getGameStage: stage.getGameStage,
    cueSoundFx: sound.cueSoundFx,
  });

  const startC3POGame = () =>
    intro({
      state,
      actions,
      control,
      sound,
      stage,
      player,
      tip,
      savePlayer,
      binaryLesson,
      getAnimator,
      R2,
    });

  const endC3OGame = () => {
    outro({ state, actions, control, sound, player, getAnimator, R2 });
  };
  // const [showTatooineFromSpace, setShowTatooineFromSpace] = useState(false);
  // const [showTatooineDesert, setShowTatooineDesert] = useState(false);
  // const tatooineSpaceRef = useRef();

  const { consumePowerUps, hintDisabled } = useC3POPowerUps({
    getAnimator,
    speak: actions.speak,
    isSpeaking: isC3POSpeaking,
    message: state.message,
    player,
  });

  useEffect(() => {
    if (loaded) {
      startC3POGame();
      // endC3OGame();
    }
  }, [loaded]);

  useEffect(() => {
    if (outroStarted) {
      endC3OGame();
    }
  }, [outroStarted]);
  return (
    <>
      {/* {showTatooineDesert && <TatooineFromSpace ref={tatooineSpaceRef} />} */}
      {/* {!showTatooineDesert && ( */}
      <div className="c3po-container">
        <TatooineBackground className={energyLevelClassName}>
          {/* Characters go inside this container.
           Changing z-index allows them to move between layers */}
          <R2D2
            size={R2.size}
            ref={R2.ref}
            portal={R2.portal}
            isBeeping={R2.isBeeping}
          />
          <Body
            energy={energy}
            className={energyLevelClassName}
            ref={ref}
            style={{ opacity: c3poState != "hidden" ? 1 : 0 }}
            isSpeaking={isC3POSpeaking}
          ></Body>
        </TatooineBackground>
        {/* C3PO sprite */}
        <img src={c3po} className="c3po-reference"></img>
        <SpeechBubble
          showAnimationDuration={showSpeechBubbleAnimationDuration}
          enableTapToContinue={showTapToContinue}
        />
      </div>
      {/* )} */}
      {gameOver && (
        <GameOverModal
          show={gameOver}
          onEndGame={() => control.endGame()}
          onReplay={() => actions.handleRestartGame()}
        />
      )}
      <HudFooterPortal active={true}>
        {introFinished && !outroStarted && (
          <PowerUpContainer
            onConsumeAny={consumePowerUps}
            disabled={
              isC3POSpeaking ||
              currentViewScreen == C3PO_VIEW_SCREENS.LEVEL_UP ||
              gameOver
            }
          >
            {/* <HealPowerUp onUse={consumeHealPowerUp} /> */}
          </PowerUpContainer>
        )}
      </HudFooterPortal>
      <ViewScreenPortal
        ref={viewScreenPortalRef}
        title={currentViewScreen}
        active={
          currentViewScreen == C3PO_VIEW_SCREENS.BINARY ||
          currentViewScreen == C3PO_VIEW_SCREENS.DICT ||
          currentViewScreen == C3PO_VIEW_SCREENS.LEVEL_UP ||
          currentViewScreen == C3PO_VIEW_SCREENS.LESSON
        }
      >
        {views.LessonView}
        {views.BinaryMessageView}
        {views.DictionaryView}
        {views.LevelUpView}
      </ViewScreenPortal>
    </>
  );
};

const TestButtons = ({ showBinary, control, binaryLesson }) => {
  return (
    <div
      style={{
        position: "absolute",
        bottom: "0",
        display: "flex",
        zIndex: 9999999,
      }}
    >
      <GameButton
        size="sm"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          actions.showBinary();
        }}
      >
        Show binary
      </GameButton>{" "}
      <GameButton
        size="sm"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          control.toggleKeypad(!control.state.showKeypad);
        }}
      >
        Show keypad
      </GameButton>
      <GameButton
        size="sm"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          binaryLesson.show();
        }}
      >
        Show Lesson
      </GameButton>
    </div>
  );
};

export default C3PO;
