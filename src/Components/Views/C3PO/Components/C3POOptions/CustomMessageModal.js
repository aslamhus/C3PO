import React, { useRef } from "react";
import ScreenModal from "../../../../UI/Modals/ScreenModal/ScreenModal";
import InputGroup from "../../../../UI/Inputs/InputGroup/InputGroup";
import GameInput from "../../../../UI/Inputs/GameInput";
import GameButton from "../../../../UI/Buttons/GameButton";
import { useForm } from "react-hook-form";
import useFocusAttributeManager from "../../../../ControlPad/hooks/useFocusAttributeManager";
import useControlPad from "../../../../ControlPad/hooks/useControlPad";

export default function CustomMessageModal({ show, closeModal, onSetMessage }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const ref = useRef();

  const onCustomMessageFormSubmit = (data) => {
    console.log("onCustomMessageFormSubmit", data);
    const { customMessage } = data;

    onSetMessage(customMessage.toUpperCase());
  };

  const { getFocusContext, setCurrentFocus, clickCurrentFocus } = useControlPad(
    "CustomMessageModal",
    {
      up() {
        setCurrentFocus(getManager().getPrevious());
      },
      down() {
        setCurrentFocus(getManager().getNext());
      },
      left() {
        setCurrentFocus(getManager().getPrevious());
      },
      right() {
        setCurrentFocus(getManager().getNext());
      },
      confirm() {
        clickCurrentFocus();
      },
    },
    show,
  );

  const { getManager } = useFocusAttributeManager(ref, getFocusContext(), {});

  return (
    <ScreenModal
      show={show}
      ref={ref}
      width="450px"
      onShow={() => {
        setCurrentFocus(getManager().setFocusItem(0));
      }}
    >
      <ScreenModal.Header>Play with a friend</ScreenModal.Header>
      <ScreenModal.Body>
        <h4 style={{ textAlign: "center" }}>Enter message</h4>
        <p></p>
        <form onSubmit={handleSubmit(onCustomMessageFormSubmit)}>
          <InputGroup
            style={{
              display: "flex",
              justifyContent: "center",
            }}
          >
            <GameInput
              // autoFocus={true}
              type="text"
              name="custom-message"
              placeholder=""
              minLength="3"
              required
              autoComplete="country"
              {...register("customMessage", {
                required: true,
                minLength: 3,
                maxLength: 100,
              })}
              data-focus-context={getFocusContext()}
              data-focus={0}
            />
            {/* {errors?.customMessage && <} */}
          </InputGroup>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <GameButton
              type="button"
              onClick={closeModal}
              className="btn-secondary"
              data-focus={1}
              data-focus-context={getFocusContext()}
            >
              Cancel
            </GameButton>
            <GameButton
              type="submit"
              // onClick={onSetMessage}
              data-focus={2}
              data-focus-context={getFocusContext()}
            >
              OK
            </GameButton>
          </div>
        </form>
      </ScreenModal.Body>
    </ScreenModal>
  );
}
