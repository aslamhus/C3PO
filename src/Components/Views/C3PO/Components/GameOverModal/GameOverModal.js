import React, { useRef } from "react";
import ScreenModal from "../../../../UI/Modals/ScreenModal/ScreenModal";
import useControlPad from "../../../../ControlPad/hooks/useControlPad";
import useFocusAttributeManager from "../../../../ControlPad/hooks/useFocusAttributeManager";
import GameButton from "../../../../UI/Buttons/GameButton";

export default function GameOverModal({ show, onReplay, onEndGame }) {
  const ref = useRef();
  const { getFocusContext, clickCurrentFocus, setCurrentFocus } = useControlPad(
    "GameOverModal",
    {
      right() {
        setCurrentFocus(getManager().getNext());
      },
      left() {
        setCurrentFocus(getManager().getPrevious());
      },
    },
    show,
    {
      allowScopeTraversal: false,
      onActivate: () => {
        setCurrentFocus(getManager().setFocusItem(1));
      },
    },
  );

  const { getManager } = useFocusAttributeManager(ref, getFocusContext());
  return (
    <ScreenModal
      className="screen-modal-game-over"
      show={show}
      closeOnOverlayClick={false}
      ref={ref}
    >
      <ScreenModal.Header>
        <h1> Game Over</h1>
      </ScreenModal.Header>
      <ScreenModal.Body>
        <div style={{ textAlign: "center" }}>
          <h3>Play again?</h3>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <GameButton
              type="button"
              onClick={onEndGame}
              data-focus={0}
              data-focus-context={getFocusContext()}
            >
              No
            </GameButton>
            <GameButton
              type="button"
              onClick={onReplay}
              autoFocus={true}
              data-focus={1}
              data-focus-context={getFocusContext()}
            >
              Yes
            </GameButton>
          </div>
        </div>
      </ScreenModal.Body>
    </ScreenModal>
  );
}
