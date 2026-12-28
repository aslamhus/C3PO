import React from "react";
import { wait } from "../../../../utils/global-game-actions";
import { R2_BEEPS } from "../R2D2/R2D2Animate";
import BinaryDecoder from "../../../GamePlayer/games/BinaryDecoder";
export default async function outro({
  control,
  actions,
  player,
  getAnimator,
  sound,
  R2,
}) {
  const { cueSoundFx, cueMusic, fx, music } = sound;
  const c3po = getAnimator();
  cueMusic(music.droidTheme);
  control.toggleControls(false);
  actions.showC3PO();
  const gameHistory = player.getHistory(BinaryDecoder);

  const R2Animator = R2.getAnimator();
  // start testing

  // c3po.walk(0.15, { duration: 0 });
  // c3poSearches(c3po);
  // return;
  // await c3po.walk(0.5, { duration: 0 });
  // await r2Enters(R2);
  // c3po.walk(1, { duration: 5 });
  // return;
  // end testing
  await c3po.jump(3);
  await actions.speak(
    <>
      You did it, <span className="player">{player.getName()}</span>!
    </>,
  );

  c3po.rest();

  await actions.speak("You  decoded the message!");
  await actions.dismissSpeechBubble();
  await c3po.walk(0.15);

  await actions.speak(
    <>
      Now if only <span className="R2D2-key-word">Artoo</span> were here, we
      could get off this blasted rock!
    </>,
  );
  await actions.speak(<>Oh, where have you gone you mischievous tinpot?!</>);
  await actions.dismissSpeechBubble();
  await c3poSearches(c3po);

  await r2Enters(R2);

  await c3poTurnsInSurprise(c3po);
  await c3po.rest(0, false);

  c3po.look("down right", 0);
  await actions.speak(
    <>
      <span className="R2D2-key-word">R2-D2</span>, am I glad to see you!
    </>,
  );
  await c3po.fret(1);
  await R2.speak("Beboop bop...", { beep: R2_BEEPS.cheeky });
  await c3po.proposeIdea();
  await actions.speak("How rude!");

  c3po.rest(1, false);
  await actions.speak(
    <>
      <span className="R2D2-key-word">Artoo</span>, we've decoded the message
      from <span className="keyword">Princess Yasmine</span>
    </>,
  );
  await actions.speak("I think we'd better be on our way");
  await R2.speak("Bweep bop!", { beep: R2_BEEPS.assertive });
  await c3po.walkTo(0.15, { duration: 1, steps: 12 });
  await actions.speak("Goodness gracious me!");
  await actions.speak(
    <>
      There are <span className="keyword">MORE</span> messages to decode?
    </>,
  );
  await R2.speak("Boop Bweep!", { beep: R2_BEEPS.excited });
  c3po.think();
  await actions.speak(
    <>
      Well we better get decoding. Maybe we'll even meet some other characters
      along the way...
    </>,
  );
  await R2.speak("BOOP BOP BOOP!", { beep: R2_BEEPS.happy });
  await c3po.reset(0.1);
  await c3poTurnBody(c3po, 1);

  await c3po.proposeIdea(1);
  const response = await actions.askQuestion({
    question: (
      <>
        <span className="player">{player.getName()}</span>, will you lend us
        your decoding and spelling skills?
      </>
    ),
    responses: [
      { title: "yes", value: "yes" },
      { title: "no", value: false },
    ],
  });
  await control.toggleControls(false);
  if (response === "yes") {
    c3po.celebrate(2);
    R2.beep(R2_BEEPS.whistle);
    await actions.speak(<>Hurray!</>);
    await actions.speak("You've unlocked a new level!");
    c3po.rest(1);
    await R2.speak("Beep bop!", { beep: R2_BEEPS.whistle });
    // turn and look down at r2 mid sentence
    setTimeout(async () => {
      await c3poTurnBody(c3po, -1);
      c3po.look("down right");
    }, 250);
    await actions.speak(
      <>
        <span className="R2D2-key-word">Artoo</span> says we should... what?
      </>,
    );
    await actions.speak(
      <>
        Go back to the <span className="keyword">main menu</span>? Are we in
        some sort of video game?!
      </>,
    );
    await R2.speak("Beep bop bop bop bop bop bop boop-boop.", {
      beep: R2_BEEPS.laugh,
    });
    c3po.reset(1);
    await actions.speak(<>I'm not hallucinating, you bag of bolts!</>);
    await c3po.rest();
    await c3poTurnBody(c3po, 1);
    await actions.speak(
      <>
        <span className="player">{player.getName()}</span>, let's go back to
        this <span className="keyword">main menu</span> to start the next
        level{" "}
      </>,
    );
    await actions.speak(
      <>
        <span className="R2D2-key-word">Artoo</span> says you can even input
        your own messages so you can decode with a friend!
      </>,
    );
    await actions.speak(<>Come along, then!</>);
    actions.dismissSpeechBubble();
    await c3poTurnBody(c3po, 1);
    c3po.walk(1, { duration: 5 });
    R2.beep(R2_BEEPS.confirm);
    await R2Animator.walkTo(1.1, { withSound: true, duration: 4.5 });
    // exeunt
  } else {
    //
    await actions.speak("Well. I suppose we're on our own.");
    await R2.speak("Beep... boop....", { beep: R2_BEEPS.sad });
    // TODO: add C3po and r2 leaving in a huff
  }
  // end game and return to main menu
  gameHistory.setStoryComplete(true);
  player.save();
  return control.endGame();
}

const r2Enters = async (R2) => {
  R2.setSize("md");
  const R2Animator = R2.getAnimator();

  R2Animator.reset(1);
  await R2Animator.animate(
    R2Animator.getBody(),
    {
      height: "45%",
      bottom: "-10%",
      y: "100%",
    },
    { duration: 0.01 },
  );
  R2Animator.setZIndex(3);
  await R2Animator.animate(R2Animator.getBody(), {
    y: "0%",
    duration: 0.7,
  });

  await R2.beep({ beep: R2_BEEPS.excited });

  // R2Animator.walkTo(0.01);
};

const c3poSearches = async (c3po) => {
  await c3po.walk(0.15, { duration: 1.5 });
  c3po.think();

  await wait(1);
  c3po.mainTimeline.clear();
  await c3poTurnHead(c3po, -1);
  await wait(0.8);
  await c3poTurnHead(c3po, 1);
  await wait(0.75);
  c3po.rest();
  await c3po.walk(0.15, { duration: 1.5 });
  c3po.think();

  await c3po.look("left");
  await wait(0.5);

  await c3po.look("right");
  await wait(1);
  await c3po.look("left");
  // let these actions play out as r2d2 pops out!
  setTimeout(async () => {
    await wait(0.5);

    c3po.look("right");
  });
};

const c3poTurnsInSurprise = async (c3po) => {
  c3po.reset();
  await c3poTurnBody(c3po, -1);

  await c3po.jump(3);

  c3po.look("down right", 1);
};

const c3poTurnHead = async (c3po, direction = 1) => {
  return c3po.animate(c3po.bodyParts.head.head, {
    scaleX: direction,
    duration: 0.1,
  });
};

const c3poTurnBody = async (c3po, direction = 1) => {
  return c3po.animate(c3po.getBody(), {
    scaleX: direction,
    duration: 0,
  });
};
