import React, { useEffect, useRef, useState } from "react";
import ConfirmButton from "../../UI/Buttons/ConfirmButton";
import { motion } from "framer-motion";
import SelectPlayer from "../../GamePlayer/Components/SelectPlayer";
import { useGameSound } from "../../hooks/useGameSound";
import SpaceBackground from "./Components/SpaceBackground";
import "./game-start-screen.css";
import useGamePlayer from "../../GamePlayer/hooks/useGamePlayer";
import Player from "../../GamePlayer/Player";
import BinaryDecoder from "../../GamePlayer/games/BinaryDecoder";
import useControlPad from "../../ControlPad/hooks/useControlPad";
import FocusAttributeManager from "../../ControlPad/FocusAttributeManager";
import { useTipModal } from "../../UI/Modals/TipModal/useTipModal";

export default function GameStartScreen({ onPressGameStart, isMobile }) {
  const { player, setPlayer } = useGamePlayer();
  const { cueSoundFx, cueMusic, music } = useGameSound();
  const [showSelectPlayerModal, setShowSelectPlayerModal] = useState(false);
  const { showTip, getTipFocusContext } = useTipModal();

  const ref = useRef();
  const [mounted, setMounted] = useState(false);

  const getGameStartButton = () => {
    return getManager().getFocusItem(0);
  };

  const {
    getFocusContext,
    clickCurrentFocus,
    setCurrentFocus,
    traverseScope,
    getNextScope,
    getLastAction,
    getCurrentFocus,
    findScopeWithName,
  } = useControlPad(
    "GameStartScreen",
    {
      up(event) {
        setCurrentFocus(getManager().getPrevious());
      },
      down(event) {
        setCurrentFocus(getManager().getNext());
      },
      left(event) {
        setCurrentFocus(getManager().getPrevious());
      },
      right(event) {
        setCurrentFocus(getManager().getNext());
      },
      confirm(event) {
        clickCurrentFocus();
      },
      cancel(event) {
        const nextScope = getNextScope();

        traverseScope(nextScope);
      },
    },
    true,
    {
      onActivate: () => {
        setCurrentFocus(getManager().setFocusItem(0));
      },
    },
  );

  const getManager = () => focusManagerRef.current;

  const focusManagerRef = useRef(
    new FocusAttributeManager(ref, getFocusContext(), {
      onNoNextInput: (nextIndex, direction, items) => {
        traverseScope(findScopeWithName("HUD"));
      },
    }),
  );

  /**
   * @param {Player} player
   */
  const handleSelectPlayer = async (player) => {
    // initialize new game
    if (!player.history.getGame(BinaryDecoder)) {
      player.history.addGame(new BinaryDecoder());
    }
    setPlayer(player);
    // start the game
    if (onPressGameStart instanceof Function) {
      onPressGameStart(BinaryDecoder, player);
    }
    // clear the select player modal
    setShowSelectPlayerModal(false);
  };

  const handleGameStart = (event) => {
    setShowSelectPlayerModal(true);
  };

  useEffect(() => {
    if (!ref.current || mounted) return;
    if (!mounted) {
      setMounted(true);
    }
    cueMusic(music.binarySunet);
    // setCurrentFocus(getNext());
    // showTip(
    //   <div
    //     style={{
    //       background: "white",
    //       transform: "translateX(100%)",
    //       padding: "0.1cqw",
    //     }}
    //   >
    //     <h2>Hello world</h2>
    //     <button data-focus={0} data-focus-context={getTipFocusContext()}>
    //       Option 1
    //     </button>
    //     <button data-focus={1} data-focus-context={getTipFocusContext()}>
    //       Option 2
    //     </button>
    //   </div>,
    //   { hideTimeout: 100000 },
    // );
  }, [ref.current]);

  return (
    <motion.div
      variants={{
        initial: {
          opacity: 0,
        },
        enter: {
          opacity: 1,
          transition: { duration: 1 },
        },
        exit: {
          y: "-100%",
          opacity: 0,
          transition: { duration: 0, ease: "linear" },
          // transition: { duration: 3, ease: 'linear' },
        },
      }}
      exit="exit"
      className="game-start-screen"
      initial="initial"
      animate="enter"
      ref={ref}
    >
      <SpaceBackground />
      {/* <div
        className="space-overlay"
        style={{ backgroundImage: `url(${spaceOverlay})` }}
      ></div>
      <div
        className="space-overlay distant-stars"
        style={{ backgroundImage: `url(${spaceOverlay2})` }}
      ></div> */}
      <div className="game-start-screen-title">
        <h1>Star Wars</h1>
        <h2>Binary Decoder</h2>
        <SelectPlayer
          onSelectPlayer={handleSelectPlayer}
          show={showSelectPlayerModal}
          hide={() => setShowSelectPlayerModal(false)}
          onClose={() => setShowSelectPlayerModal(false)}
          currentPlayer={player}
        />
        <ConfirmButton
          data-focus-context={getFocusContext()}
          data-focus={1}
          onClick={handleGameStart}
        >
          Start
        </ConfirmButton>
      </div>
      {!isMobile && (
        <div className="game-start-screen-footer">
          -- Press <em>SPACEBAR</em> for options --
        </div>
      )}
    </motion.div>
  );
}
