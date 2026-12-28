import React from "react";
import { getRandomArrayElement } from "../../../../../utils/utils";
import { characterToBinaryDict } from "../../../../ControlKeypad/binaryDict";
import guessDemoLetter from "./guessDemoLetter";

export const explainBinary = async ({
  binaryLesson,
  skippable,
  speak,
  dismissSpeechBubble,
  player,
  c3po,
  showKeypad,
  control,
}) => {
  await skippable(binaryLesson.show());
  control.disableKeypad(true);
  await showKeypad(true);

  c3po.proposeIdea();
  await skippable(
    speak(
      <>
        There are only two letters in <span className="binary">binary</span>.
      </>,
      { tapToContinue: true },
    ),
  );

  dismissSpeechBubble();

  await skippable(binaryLesson.start());
  await skippable(
    speak(
      <>
        <span className="bit">0</span> and <span className="bit">1</span>!
      </>,
    ),
  );

  await skippable(
    speak(
      <>
        Each letter in <span className="binary">binary</span> is called a{" "}
        <span className="bit">bit</span>
      </>,
      { tapToContinue: true },
    ),
  );
  await skippable(binaryLesson.next());
  await skippable(
    speak(
      <>
        <span className="bit">0</span> is a <span className="bit">bit</span>
      </>,
    ),
  );

  await skippable(binaryLesson.next());
  await skippable(
    speak(
      <>
        and <span className="bit">1</span> is a <span className="bit">bit</span>
      </>,
    ),
  );
  dismissSpeechBubble();

  await skippable(binaryLesson.next());

  await skippable(binaryLesson.next());

  await skippable(
    speak(
      <>
        When you put 8 <span className="bit">bits</span> together...
      </>,
    ),
  );
  dismissSpeechBubble();
  await skippable(binaryLesson.next());

  c3po.celebrate();
  await skippable(
    speak(
      <>
        They become a <span className="byte">byte</span>!
      </>,
    ),
  );

  c3po.rest();

  await skippable(binaryLesson.next());
  await skippable(
    speak(
      <>
        Half a <span className="byte">byte</span> is called a{" "}
        <span className="keyword nibble">nibble</span>, but this is no time for
        snacks!
      </>,
    ),
  );

  c3po.rest();
  // to do - make this multiple choice - if you get the right answer increase health
  await skippable(
    speak(
      <>
        By mixing 0<span style={{ fontSize: "smaller" }}>s</span> and 1
        <span style={{ fontSize: "smaller" }}>s</span> , you can make a total of
        256 different <span className="byte">bytes</span>!
      </>,
    ),
  );
  // enumerate all bytes
  await skippable(binaryLesson.next());

  await skippable(
    speak(
      <>
        Computers use special <span className="byte">bytes</span> for every
        letter of the human alphabet.
      </>,
    ),
  );

  dismissSpeechBubble();

  // highlight key on keypad
  await skippable(binaryLesson.next());
  c3po.proposeIdea();
  await skippable(
    speak(
      <>
        Can you guess which letter this <span className="byte">byte</span> is?
      </>,
    ),
  );

  const firstLetterOfName = player.getName().split("")[0];
  // glow enabled key
  await guessDemoLetter({ firstLetterOfName, control });
  await skippable(binaryLesson.next());

  await skippable(
    speak(
      <>
        It's <span className="player">{firstLetterOfName}</span>, for{" "}
        <span className="player">{player.getName()}</span>!
      </>,
    ),
  );
  c3po.fret();
  await skippable(speak(<>But that's all I can remember...</>));

  // await skippable(
  //   speak(
  //     <>
  //       Every letter has a matching{" "}
  //       <span className="byte">byte</span> {"("}8{" "}
  //       <span className="bit">bits</span>
  //       {")"}
  //     </>,
  //   ),
  // );
  // const randomLetter = getRandomArrayElement(
  //   Object.keys(characterToBinaryDict.uppercase).filter(
  //     (l) => !l.includes(["I", "O"]),
  //   ),
  // );
  // const correspondingByte = characterToBinaryDict.uppercase[randomLetter];
  // await skippable(
  //   speak(
  //     <>
  //       For example, the letter <span className="keyword">{randomLetter}</span>{" "}
  //       is written <span className="byte">{correspondingByte}</span>!
  //     </>,
  //   ),
  // );

  await skippable(
    speak(
      <>
        All my other <span className="bit">bits</span> and{" "}
        <span className="byte">bytes</span> are jumbled up!
      </>,
    ),
  );
  dismissSpeechBubble();
  c3po.reset();

  skippable(speak(<>Oh!!</>));

  await skippable(binaryLesson.next());
  // bits and bytes should fall from the top of the control screen
  skippable(c3po.removeSand());
  binaryLesson.next();
  await skippable(
    speak(<>It must be all this sand stuck in my circuits...</>, {
      tapToContinue: true,
    }),
  );
  c3po.rest();
  binaryLesson.next();
  // await skippable(
  //   speak(
  //     <>
  //       I can't remember which <span className="byte">byte</span> matches which
  //       human letter!
  //     </>,
  //   ),
  // );
  // Add sand back in here

  // await skippable(binaryLesson.next());

  // await skippable(
  //   speak(
  //     <>
  //       If you help me guess what the message says, I can put my{" "}
  //       <span className="bit">bits</span> and{" "}
  //       <span className="byte">bytes</span> back in order!
  //     </>,
  //   ),
  // );

  // await skippable(speak(<>Will you help me?</>));
};
