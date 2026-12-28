import React, { useCallback, useMemo, useRef } from "react";

import Form from "react-bootstrap/Form";
import { useGameSound } from "../../../../hooks/useGameSound";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faVolume,
  faVolumeHigh,
  faVolumeLow,
  faVolumeMedium,
  faVolumeXmark,
} from "@fortawesome/free-solid-svg-icons";
import useFocusAttributeManager from "../../../../ControlPad/hooks/useFocusAttributeManager";
import useControlPad from "../../../../ControlPad/hooks/useControlPad";

export default function SoundOptions({ isOptionsMenuOpen, getInputStack }) {
  const { setMusicGain, setFXGain, musicGain, fxGain } = useGameSound();

  const ref = useRef();

  const {
    setCurrentFocus,
    getFocusContext,
    getLastAction,
    traverseScope,
    getClosestScope,
    findScopesWithinParent,
  } = useControlPad(
    "SoundOptions",
    {
      up() {
        const next = getManager().getNext();
        setCurrentFocus(next);
      },
      down() {
        const next = getManager().getNext();
        setCurrentFocus(next);
      },
      left() {
        setCurrentFocus(getManager().getPrevious());
      },
      right() {
        setCurrentFocus(getManager().getPrevious());
      },
    },
    isOptionsMenuOpen,
    {
      onActivate() {
        setCurrentFocus(getManager().setFocusItem(0));
      },
    },
  );

  const { getManager } = useFocusAttributeManager(ref, getFocusContext(), {
    onNoNextInput(nextIndex) {
      let closest = null;
      const inputStack = getInputStack();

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
      console.log("traverse scope", closest);
      if (closest) {
        return traverseScope(closest);
      }
      return nextIndex;
    },
  });

  const handleRangeChange = (event) => {
    const { target } = event;

    switch (target.name) {
      case "music-gain":
        setMusicGain(target.value);
        break;
      case "fx-gain":
        setFXGain(target.value);
        break;
    }
  };
  return (
    <div ref={ref}>
      <h3>Volume</h3>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "1rem",
          justifyContent: "center",
        }}
      >
        <GainCard
          label="Music"
          gain={musicGain}
          name="music-gain"
          onChange={handleRangeChange}
          focusContext={getFocusContext()}
          focusIndex={0}
        />
        <GainCard
          label="FX"
          gain={fxGain}
          name="fx-gain"
          onChange={handleRangeChange}
          focusContext={getFocusContext()}
          focusIndex={1}
        />
      </div>{" "}
    </div>
  );
}

const GainCard = ({
  label,
  gain,
  name,
  onChange,
  focusContext,
  focusIndex,
}) => {
  const handleKeyDown = (event) => {
    switch (event.code) {
      case "ArrowLeft":
      case "ArrowRight":
        // prevent control pad from firing and use range controls
        event.stopPropagation();
        return;

      default:
        // prevent range controls from firing and allow control pad
        event.preventDefault();
    }
  };
  return (
    <div
      className="screen-modal-card"
      style={{ flexBasis: "40%", flexGrow: 1 }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <div>
          <Form.Label>{label}</Form.Label> <VolumeIcon gain={gain} />
        </div>
        {gain}
      </div>
      <Form.Range
        min={0}
        value={gain}
        step={0.1}
        max={2}
        name={name}
        onChange={onChange}
        data-focus={focusIndex}
        data-focus-context={focusContext}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
};

const VolumeIcon = ({ gain }) => {
  const icon = useMemo(() => {
    let icon = faVolume;
    if (gain == 1) icon = faVolume;
    else if (gain == 0) icon = faVolumeXmark;
    else if (gain > 0 && gain < 0.75) icon = faVolumeLow;
    else if (gain >= 0.75 && gain < 1.5) icon = faVolumeMedium;
    else if (gain >= 1.5) icon = faVolumeHigh;

    return icon;
  }, [gain]);

  return <FontAwesomeIcon icon={icon} />;
};
