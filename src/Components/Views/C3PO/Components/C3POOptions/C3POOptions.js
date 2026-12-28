import React, { useContext, useState, useRef } from "react";
import GameButton from "../../../../UI/Buttons/GameButton";
import ScreenModal from "../../../../UI/Modals/ScreenModal/ScreenModal";
import GameInput from "../../../../UI/Inputs/GameInput";
import CustomMessageModal from "./CustomMessageModal";
import { C3POContext } from "../../context/context";
import { C3PO_ACTIONS } from "../../context/Reducer";
import { useGameControl } from "../../../../GameControl/hooks/useGameControl";
import useFocusAttributeManager from "../../../../ControlPad/hooks/useFocusAttributeManager";
import useControlPad from "../../../../ControlPad/hooks/useControlPad";

export default function C3POOptions({ startGame }) {
  const [showCustomMessageModal, setShowCustomMessageModal] = useState(false);
  const { endGame } = useGameControl();
  const ref = useRef();
  const [state, dispatch] = useContext(C3POContext);

  const setCustomMessage = (message) => {
    dispatch({ type: C3PO_ACTIONS.setCustomMessage, payload: message });
  };

  const startPlayWithAFriend = (customMessage) => {
    setShowCustomMessageModal(false);
    setCustomMessage(customMessage);
    startGame();
  };

  const startSinglePlayer = () => {
    setCustomMessage(null);
    startGame();
  };

  const quit = () => {
    endGame();
  };

  const { setCurrentFocus, getFocusContext } = useControlPad(
    "C3POOptions",
    {
      left() {
        setCurrentFocus(getManager().getPrevious());
      },
      right() {
        setCurrentFocus(getManager().getNext());
      },
      down() {
        setCurrentFocus(getManager().getNext());
      },
      up() {
        setCurrentFocus(getManager().getPrevious());
      },
    },
    true,
    {
      onActivate: () => {
        setCurrentFocus(getManager().setFocusItem(0));
      },
    },
  );

  const { getManager } = useFocusAttributeManager(ref, getFocusContext(), {});

  return (
    <ScreenModal show={true} onClose={quit} ref={ref}>
      <ScreenModal.Header>Game Options</ScreenModal.Header>
      <ScreenModal.Body>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <GameButton
            onClick={startSinglePlayer}
            data-focus={0}
            data-focus-context={getFocusContext()}
          >
            Single Player
          </GameButton>
          <GameButton
            onClick={() => setShowCustomMessageModal(true)}
            data-focus={1}
            data-focus-context={getFocusContext()}
          >
            Play with a friend
          </GameButton>
        </div>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <GameButton
            onClick={quit}
            data-focus={2}
            data-focus-context={getFocusContext()}
          >
            Quit
          </GameButton>
        </div>
        <CustomMessageModal
          show={showCustomMessageModal}
          closeModal={() => setShowCustomMessageModal(false)}
          onSetMessage={startPlayWithAFriend}
        />
      </ScreenModal.Body>
    </ScreenModal>
  );
}
