import React from "react";
import { speed } from "@config";
import { wait } from "@utils/global-game-actions";
import { explainBinary } from "./explainBinary";
import { wonderWhereR2HasGone } from "./wonderWhereR2HasGone";

export const startGameInstruction = async ({
  c3po,
  speak,
  askQuestion,
  dismissSpeechBubble,
  showBinary,
  showKeypad,
  player,
  skippable,
  control,
  binaryLesson,
  sound,
  highlightEnergyBar,
  R2,
}) => {
  await wonderWhereR2HasGone({
    c3po,
    speak,
    dismissSpeechBubble,
    player,
    skippable,
    R2,
  });
  await skippable(c3po.proposeIdea());
  const response = await skippable(
    askQuestion({
      question: (
        <>
          <span className="player">{player.getName()}</span>, will you help me
          decode the message?
        </>
      ),
      responses: [
        { title: "Okay", value: "Okay" },
        { title: "No", value: "No" },
      ],
    }),
  );
  // await highlightEnergyBar(control, sound);
  if (response == "Okay") {
    return explainGame({
      c3po,
      speak,
      showBinary,
      showKeypad,
      player,
      skippable,
      control,
      askQuestion,
      control,
      binaryLesson,
      dismissSpeechBubble,
      highlightEnergyBar,
      sound,
    });
  }
  await dismay({ c3po, speak, showKeypad });
  return false;
};

const dismay = async ({ c3po, speak, showKeypad }) => {
  c3po.reset();
  await c3po.rest(0.5);
  speak("We're doomed...", { tapToContinue: false });
  await wait(1);
  showKeypad(false);
  return;
};

const explainGame = async ({
  c3po,
  speak,
  showBinary,
  showKeypad,
  player,
  skippable,
  control,
  sound,
  binaryLesson,
  dismissSpeechBubble,
  askQuestion,
  highlightEnergyBar,
}) => {
  // c3po.stop();
  c3po.rest();
  await skippable(speak("Thank the maker!"));
  control.disableKeypad(true);
  showBinary();
  await skippable(
    speak(
      <>
        The message is written in <span className="binary">binary</span>
      </>,
    ),
  );

  await skippable(
    speak(<>That's how we droids talk to each other.</>, {
      tapToContinue: true,
    }),
  );
  await showBinary();

  // action to display message
  const response = await skippable(
    askQuestion({
      question: (
        <>
          Would you like to learn how to decode{" "}
          <span className="binary">binary</span>?
        </>
      ),
      responses: [
        { title: "Yes!", value: "Yes" },
        { title: "No", value: "No" },
      ],
    }),
  );
  if (response === "Yes") {
    await skippable(speak("Excellent!"));
    dismissSpeechBubble();
    await skippable(
      explainBinary({
        skippable,
        speak,
        binaryLesson,
        dismissSpeechBubble,
        player,
        c3po,
        showKeypad,
        control,
      }),
    );
  } else {
    await skippable(speak("How rude!"));
  }

  showBinary();
  await c3po.rest();
  await c3po.look("right");

  c3po.holdBattery();

  highlightEnergyBar(true);
  await skippable(
    speak(
      <>
        Oh, dear... I'm afraid my <span className="battery">battery</span> is
        running low
      </>,
      { tapToContinue: true },
    ),
  );

  c3po.look("right");
  c3po.reset();
  await skippable(
    speak(<>Can you decode the message before it runs out?</>, {
      tapToContinue: true,
    }),
  );

  highlightEnergyBar(false);

  c3po.look("right");
  await skippable(
    speak(
      <>
        We can decode the message by{" "}
        <span style={{ color: "green" }}>guessing the letters!</span>
      </>,
      { tapToContinue: true },
    ),
  );
  control.enableKeys(control.getKeys());

  c3po.rest();

  c3po.look("straight");
  await skippable(
    speak(
      <>
        You're my only hope, <span className="player">{player.getName()}!</span>
      </>,
      { tapToContinue: false },
    ),
  );
  showKeypad(); // Note that show keypad forces the game pressChar callback
  control.disableKeypad(false);
  c3po.look("right");
  // return c3po.rest();
};
