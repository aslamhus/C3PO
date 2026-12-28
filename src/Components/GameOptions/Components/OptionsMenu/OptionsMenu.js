import React, { useRef } from "react";
import classNames from "classnames";
import ScreenModal from "../../../UI/Modals/ScreenModal/ScreenModal";
import useGameOptions from "../../hooks/useGameOptions";
import SoundOptions from "./Components/SoundOptions";
import useSave from "../../../GameSave/hooks/useSave";
import useGamePlayer from "../../../GamePlayer/hooks/useGamePlayer";
import "./options-menu.scss";
import TopMenu from "./Components/TopMenu/TopMenu";
import useControlPad from "../../../ControlPad/hooks/useControlPad";
import useFocusAttributeManager from "../../../ControlPad/hooks/useFocusAttributeManager";

export default function OptionsMenu() {
  const optionsMenuClassnames = classNames("options-menu");
  const { savePlayer } = useSave();
  const { player } = useGamePlayer();

  const {
    state: { showOptionsMenu },
    setShowOptionsMenu,
  } = useGameOptions();

  const ref = useRef();

  const getInputStack = () => findScopesWithinParent(getParent());
  const {
    setCurrentFocus,
    getFocusContext,
    getLastAction,
    traverseScope,
    getClosestScope,
    findScopesWithinParent,
  } = useControlPad(
    "OptionsMenu",
    {
      left() {
        setCurrentFocus(getManager().getPrevious());
      },
      right() {
        setCurrentFocus(getManager().getPrevious());
      },
      down() {
        setCurrentFocus(getManager().getPrevious());
      },
      up() {
        setCurrentFocus(getManager().getPrevious());
      },
    },
    showOptionsMenu,
  );

  const getParent = () => ref.current;

  const { getManager } = useFocusAttributeManager(ref, getFocusContext(), {
    onNoNextInput() {
      const inputStack = getInputStack();
      let closest = null;
      const { handlerName } = getLastAction();
      switch (handlerName) {
        case "up":
          closest = getClosestScope("top", inputStack);
          break;
        case "down":
          closest = getClosestScope("bottom", inputStack);
          break;
        case "left":
          closest = getClosestScope("left", inputStack);
          break;
        case "right":
          closest = getClosestScope("right", inputStack);
          break;
      }
      if (closest) {
        traverseScope(closest);
      }
    },
  });

  const saveOptionsOnClose = () => {
    savePlayer(player);
    setShowOptionsMenu(false);
  };

  return (
    <ScreenModal
      className={optionsMenuClassnames}
      show={showOptionsMenu}
      // show={true}
      width="90%"
      height="90%"
      onClose={saveOptionsOnClose}
      ref={ref}
    >
      <ScreenModal.Header>
        <h2>Options</h2>
      </ScreenModal.Header>
      <ScreenModal.Body>
        <TopMenu
          isOptionsMenuOpen={showOptionsMenu}
          getInputStack={getInputStack}
          setShowOptionsMenu={setShowOptionsMenu}
        />
        <div
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ flexGrow: 1 }}>
            <h3
              data-focus={0}
              data-focus-context={getFocusContext()}
              style={{ textAlign: "center" }}
            >
              {player?.getName()}
            </h3>
            <SoundOptions
              isOptionsMenuOpen={showOptionsMenu}
              getInputStack={getInputStack}
            />
          </div>
        </div>
      </ScreenModal.Body>
      <ScreenModal.Footer>
        {/* <div className="screen-modal-card outline">
          <h4>Shortcuts</h4>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              gap: "2rem",
            }}
          >
            <span>
              <em>F</em> - Full Screen
            </span>
            <span>
              <em>Spacebar</em> - Toggle Options
            </span>
          </div>
        </div> */}
        {/* <GameButton onClick={toggleFullScreen}>Full Screen</GameButton> */}
      </ScreenModal.Footer>
    </ScreenModal>
  );
}
