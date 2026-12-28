import React, { useState, useRef, useEffect } from "react";
import ScreenModal from "../../UI/Modals/ScreenModal/ScreenModal";
import { fx, useGameSound } from "../../hooks/useGameSound";
import CreatePlayer from "./CreatePlayer";
import useSave from "../../GameSave/hooks/useSave";
import ChoosePlayer from "./ChoosePlayer";
import GameButton from "../../UI/Buttons/GameButton";
import { AnimatePresence, motion } from "framer-motion";
import useControlPad from "../../ControlPad/hooks/useControlPad";
import FocusListManager from "../../ControlPad/FocusListManager";
import FocusAttributeManager from "../../ControlPad/FocusAttributeManager";
import useSaveFiles from "../../GameSave/hooks/useSaveFiles";
import Player from "../Player";

export default function SelectPlayer({
  currentPlayer,
  onSelectPlayer,
  show,
  onClose,
  hide,
}) {
  const [portal, setPortal] = useState(null);

  const selectPlayerRef = useRef(null);

  const { setCurrentFocus, currentFocusRef, getFocusContext, traverseScope } =
    useControlPad(
      "SelectPlayer",
      {
        up() {
          const prev = focusManagerRef.current.getPrevious();
          setCurrentFocus(prev);
        },
        down() {
          const next = focusManagerRef.current.getNext();
          setCurrentFocus(next);
        },
        right() {
          const currentEl = focusManagerRef.current.activeEl;
          if (currentEl && currentEl.classList.contains("save-file")) {
            // get dropdown
            const dropdownToggle = currentEl.querySelector(".dropdown-toggle");
            setCurrentFocus(dropdownToggle);
          }
        },
        left() {
          const currentEl = focusManagerRef.current.activeEl;
          if (currentEl && currentEl.classList.contains(".dropdown-toggle")) {
            setCurrentFocus(currentEl.closest(".save-file"));
          }
        },
        confirm() {
          currentFocusRef.current.click();
        },
        cancel() {
          hide();
        },
      },
      show && selectPlayerRef.current,
    );

  const focusManagerRef = useRef(
    new FocusAttributeManager(selectPlayerRef, getFocusContext()),
  );

  const ref = (el) => {
    if (!el) return;
    setPortal(el);
  };

  const { createPlayer, savePlayer } = useSave();

  const { saveFiles, hasSaves, removeSaveFile } = useSaveFiles();

  const [showCreatePlayerModal, setShowCreatePlayerModal] = useState(false);

  const handleClickNewPlayer = (event) => {
    setShowCreatePlayerModal(true);
  };

  /**
   * @param {Player} player
   */
  const handleCreateNewPlayer = (player) => {
    createPlayer(player);
    player.setSaveCallback(savePlayer);
    onSelectPlayer(player);
  };

  /**
   * @param {Player} player
   */
  const handleSelectPlayer = (player) => {
    player.setSaveCallback(savePlayer);
    player.save();
    onSelectPlayer(player);
  };

  const handleCloseModal = () => {
    setShowCreatePlayerModal(false);
    if (onClose instanceof Function) {
      onClose();
    }
  };

  const handleFirstFocus = () => {
    if (!selectPlayerRef.current) return;
    const next = focusManagerRef.current.getPrevious();
    setCurrentFocus(next);
  };

  // useEffect(() => {
  //   if (!show || !selectPlayerRef.current) return;
  // }, [show, selectPlayerRef.current]);

  return (
    <div>
      <ScreenModal
        show={show}
        // style={{ top: "50%" }}
        width="50cqw"
        style={{
          maxWidth: "550px",
        }}
        onClose={handleCloseModal}
        onShowAnimationComplete={handleFirstFocus}
        ref={ref}
      >
        <ScreenModal.Header>
          <h3>Choose Player</h3>
        </ScreenModal.Header>
        <ScreenModal.Body>
          {hasSaves && !showCreatePlayerModal && (
            <div
              ref={selectPlayerRef}
              style={{
                display: "flex",
                justifyContent: "center",
                flexDirection: "column",
                alignItems: "stretch",
              }}
            >
              {/* Choose player gets data focus index starting at 0 */}
              <ChoosePlayer
                saveFiles={saveFiles}
                onDeletePlayer={removeSaveFile}
                onSelectPlayer={handleSelectPlayer}
                currentPlayer={currentPlayer}
                focusContext={getFocusContext()}
              />
              {/* Game button gets focus index  */}
              <GameButton
                data-focus={saveFiles.length}
                data-focus-context={getFocusContext()}
                onClick={handleClickNewPlayer}
              >
                New Player
              </GameButton>
            </div>
          )}
          {(showCreatePlayerModal || !hasSaves) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              // exit={{ opacity: 0 }}
            >
              <CreatePlayer
                onCreate={handleCreateNewPlayer}
                onCancel={() => setShowCreatePlayerModal(false)}
                isCancelDisabled={!hasSaves}
              />
            </motion.div>
          )}
        </ScreenModal.Body>
      </ScreenModal>
    </div>
  );
}
