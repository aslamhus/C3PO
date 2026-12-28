import React from "react";
import { getRandomArrayElement } from "../../utils/utils";

export const hardestWords = [
  // Common words that often trip people up
  "believe",
  "separate",
  "necessary",
  "definitely",
  "restaurant",
  "independent",
  "colleague",
  "consensus",
  "misspell",
  "coolly",
  "occurrence",
  "perseverance",
  "embarrassed",
  "accommodate",

  // Silent letters, unusual patterns and loanwords
  "handkerchief",
  "nauseous",
  "minuscule",
  "liaison",
  "entrepreneur",
  "conscientious",
  "fuchsia",
  "connoisseur",

  // Advanced vocabulary
  "gladiolus",
  "zeitgeist",
  "sobriquet",
  "uxorious",
  "auscultation",
  "interlocutory",
  "logorrhea",
  "diarrhoea",
  "pulchritudinous",
  "synecdoche",

  // Spelling bee and obscure words
  "spoliator",
  "virescence",
  "maculature",
  "triskaidekaphobia",
  "Laodicean",
  "vivisepulture",
  "stichomythia",
  "Ursprache",
  "feuilleton",
  "scherenschnitte",

  // Extremely long words
  "antidisestablishmentarianism",
  "floccinaucinihilipilification",
  "pseudopseudohypoparathyroidism",
];
export const starwarsWords = [
  "JAWA",
  "CARBONITE",
  "LIGHTSABER",
  "STORM TROOPERS",
  "LANDO CALRISSIAN",
];

export const starWarsWordsByDifficulty = {
  easy: [
    {
      message: "DEATH STAR",
      hint: "I think Artoo said something about secret plans to the...",
    },
    {
      message: "MOON",
      hint: "According to my data banks, this object appears at night",
    },
    { message: "HAN SOLO", hint: "A well known smuggler." },
    {
      message: "DASH RENDAR",
      hint: "Didn't he own the millenium Falcon once?",
    },
    {
      message: "OBI-WAN KENOBI",
      hint: "Searching my memory banks, it's a bit fuzzy, but I think Artoo once belonged to this jedi knight.",
    },
    { message: "JEDI KNIGHT", hint: "They're force users, or so I believe." },
    {
      message: "PRINCESS LEIA",
      hint: "When we left in the escape pod, she slipped Artoo a data rod.",
    },
    {
      message: "WOOKIEE",
      hint: (
        <>
          From <span className="kashyyyk place-name">Kashyyyk</span>. Very
          furry. Not so cuddly.
        </>
      ),
    },
    {
      message: "JAWA",
      hint: "Crawlers of the sand, tinkerers and traders. ",
    },

    {
      message: "SITH",
      hint: "The yin to the Jedi yang.",
    },
    {
      message: "PARSEC",
      hint: "Equal to 3.26 light years.",
    },
    { message: "SARLAAC", hint: "Those frightfully big worms of Tatooine" },

    {
      message: "YODA",
      hint: "A grand master Jedi, very old. A bit creepy, if you ask me.",
    },

    {
      message: "R2-D2",
      hint: "He called me a 'mindless philosopher' when we last parted, that bag of buckets.",
    },
  ],
  medium: [
    {
      message: "QUI GON JINN",
      hint: "An old Jedi Master. He fought in the clone wars and was apprenticed by Obi-Wan.",
    },
    {
      message: "QUI GON JINN",
      hint: "An old Jedi Master. He fought in the clone wars and was apprenticed by Obi-Wan.",
    },
    {
      message: "AURABESH",
      hint: "It's the galactic language, Aura... something or the other.",
    },
    {
      message: "DAGOBAH",
      hint: "My data banks says it's an abandoned, swampy planet.",
    },
    {
      message: "PRIMARY POWER COUPLER",
      hint: "My main chest component. It's not the secondary, but the...",
    },
    { message: "THERE IS NO TRY.", hint: "Don't forget the punctuation!" },
    { message: "DARTH VADER", hint: "He's more machine than man." },
    {
      message: "IG-88",
      hint: "He's another one of those dreadful bounty hunters, isn't he?",
    },

    {
      message: "DANTOOINE",
      hint: "Not Tatooine, but similar. Let's never go there.",
    },
    { message: "BESPIN", hint: "Up above the clouds, a beautiful city!" },
    {
      message: "JABBA THE HUTT",
      hint: "A slithering crime lord of massive proportions.",
    },
    { message: "BOBA FETT", hint: "Another of those bounty hunters." },

    {
      message: "RANCOR",
      hint: "A reptilian carnavore. A monstrous beast! Ohhhh!",
    },

    {
      message: "TATOOINE",
      hint: "It's this miserable planet. What's it called, again?",
    },

    { message: "GROGU", hint: "What a cute little creature. Green. Big ears." },
    { message: "GALAXY", hint: "A long time ago, in a..." },

    {
      message: "THE FORCE WILL BE WITH YOU, ALWAYS",
      hint: "A nice way for a Jedi to say goodbye.",
    },

    {
      message: "IMPERIAL GUARD",
      hint: "Several ranks above a storm trooper.",
    },

    {
      message: "JAR JAR BINKS",
      hint: "My data banks register him as a Gungan.",
    },

    { message: "C-3PO", hint: "Could it be... me?" },

    {
      message: "R5-D4",
      hint: "I think they're a distant cousin of Artoo. A prototype perhaps.",
    },

    {
      message: "FORCE JUMP",
      hint: "How on earth do Jedi leap about like that?",
    },

    {
      message: "PIZZA THE HUTT",
      hint: "Spaceballs? What in the maker's name!?!?",
    },
  ],
  hard: [
    {
      message: "KASHYYYK",
      hint: "Where the Wookies roam.",
    },
    {
      message: "X-WING",
      hint: "The Rebel Alliance pilot these nimble spacecraft!",
    },
    {
      message: "WAMPA",
      hint: "Carnivorous snarling ice creatures of Hoth. How abominable!",
    },
    {
      message: "CYBORG",
      hint: "My designation is C-3PO, *something* relations. ",
    },
    {
      message: "EWOK",
      hint: "They look awfully cuddly, don't you think? But, whatever is their species?",
    },

    {
      message: "MOS EISLEY",
      hint: "They frown on serving droids in this town.",
    },

    { message: "JANGO FETT", hint: "A relative of Boba chap, perhaps?" },

    {
      message: "HAN & CHEWIE",
      hint: "I think there's an ampersand in this one.",
    },
    {
      message: "GENERAL GRIEVOUS",
      hint: "A many-armed, many-lightsaber-wielding cyborg with a bit of a cough.",
    },

    {
      message: "GRAND MOFF TARKIN",
      hint: "Didn't Artoo say he's the commander of that big imperial station they're building?",
    },
    {
      message: "LUKE, I AM YOUR FATHER",
      hint: "I think there might be some punctuation in here.",
    },
    { message: "IT'S A TRAP!", hint: "Admiral Ackbar. That's all I know." },
    {
      message: "IG-11",
      hint: "Yet another bounty hunter. There must be more than 10 of them.",
    },
    {
      message: "Q9-0",
      hint: "Also known as Zero. My data banks say they were a modified RA-90 Protocol droid.",
    },
    {
      message: "YAVIN-4",
      hint: "Don't tell anyone, but I think it's the location of the rebel base!",
    },
    {
      message: "ARVALA-7",
      hint: "Another barren planet in the Outer rim. Rocks and sand dunes. Boring.",
    },
  ],
};

export const getMessageHint = (message) => {
  for (let difficulty in starWarsWordsByDifficulty) {
    const m = starWarsWordsByDifficulty[difficulty].find(
      (m) => m.message == message,
    );
    if (m) {
      return m.hint;
    }
  }
};

/**
 * @param {number} level
 * @param {Array<string>} wordsDecoded
 * @returns {Array|false} - false if there are no messages to choose from
 */
export const getMessage = (level, messagesDecoded) => {
  // console.log("------------ GET MESSAGE ------------");
  // console.log("messages already decoded", messagesDecoded);
  let messages = [];
  const { easy, medium, hard } = starWarsWordsByDifficulty;
  let difficulty = "";
  level = parseInt(level);
  // console.log(easy.length, medium.length, hard.length);
  if (!easy.every((message) => messagesDecoded.includes(message.message))) {
    messages = easy;
    difficulty = "easy";
  } else if (
    !medium.every((message) => messagesDecoded.includes(message.message))
  ) {
    messages = medium;
    difficulty = "medium";
  } else if (
    !hard.every((message) => messagesDecoded.includes(message.message))
  ) {
    messages = hard;
    difficulty = "hard";
  } else {
    messages = hardestWords;
    difficulty = "hardest";
  }

  messages = messages
    .map((m) => m.message)
    .filter((m) => !messagesDecoded.includes(m));
  // console.log(difficulty + " messages to choose from", messages);
  if (!messages.length) {
    return false;
  }
  return getRandomArrayElement(messages);
};
