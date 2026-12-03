import type { AvenirText } from "./types";

const en = {
  meta: {
    title: "The future starts now",
    description:
      "The exit of Museum 2046: vote for the world you want, meet the people who build the future, choose a mission, write a letter to 2046 and light your star.",
  },
  languageLabel: "Page language",

  hero: {
    eyebrow: "Museum exit",
    title: "The future starts now",
    sentence: "Back in 2026. What you saw in 2046 is not written yet: it depends on what we do, starting today.",
    timelineLabel: "Timeline: back from 2046 to 2026",
    timelineText: "The timeline goes back from 2046 to 2026. You are in 2026.",
    now: "You are here",
    scroll: "Scroll down",
  },

  vote: {
    heading: "What world do we want in 2046?",
    intro: "One memory of the future per hall. Vote for the one you most want to see happen.",
    futureBadge: "Memory of the future",
    according: "according to",
    sdgLabel: "SDG",
    choose: "I vote for this future",
    chosen: "My vote",
    resultHeading: "Your world of 2046",
    result: "You chose “{title}”. This future answers the UN’s Goal {sdg}: “{name}”.",
    privacy: "Your vote stays on this device. It is never sent anywhere.",
    sdgNote:
      "In 2015, the 193 UN member states adopted 17 Sustainable Development Goals (SDGs) to be reached by 2030. Each memory is linked to one of them.",
    sdgNames: {
      1: "No poverty",
      3: "Good health and well-being",
      7: "Affordable and clean energy",
      8: "Decent work and economic growth",
      9: "Industry, innovation and infrastructure",
      13: "Climate action",
    },
    items: {
      ai: { title: "Work transformed", text: "AI has changed most jobs, without making work disappear." },
      space: { title: "A base at the Moon’s south pole", text: "Astronauts live in small groups near the Moon’s south pole." },
      medicine: { title: "The end of malaria", text: "Malaria survives only in a few regions." },
      environment: { title: "The ozone layer repaired", text: "The ozone layer, which protects us from the sun, has almost finished healing." },
      "future-inventions": { title: "ITER lights its sun", text: "The ITER reactor has burned a plasma ten times more powerful than the energy put into it." },
      society: { title: "Extreme poverty falls again", text: "Better-paid jobs where the poorest people live are pushing poverty back." },
    },
  },

  builders: {
    heading: "Who builds the future?",
    intro: "The Nuit de l’Info challenge names five kinds of inventors. Here is a true story for each.",
    realBadge: "True story",
    source: "Source",
    items: {
      scientists: {
        label: "Slightly mad scientists",
        title: "Graphene with sticky tape",
        text: "In Manchester, Andre Geim and Konstantin Novoselov used ordinary sticky tape to peel off a layer of carbon just one atom thick. Nobel Prize in Physics 2010.",
      },
      lepine: {
        label: "Inventors of the Concours Lépine",
        title: "Dreeft, wheels that brake",
        text: "In 2023, Colin Gallois and Lancelot Durand won the President of the Republic’s prize for Dreeft, wheels that let you brake a wheelchair by pedalling backwards.",
      },
      collectives: {
        label: "Passionate communities",
        title: "Gamers help AIDS research",
        text: "In 2011, players of the online game Foldit found in three weeks the shape of an enzyme from a virus related to AIDS, a puzzle that had stumped scientists for more than ten years.",
      },
      teams: {
        label: "Committed teams",
        title: "The first image of a black hole",
        text: "In 2019, more than 200 researchers from several continents linked eight radio telescopes into one Earth-sized “telescope” and showed a black hole for the first time.",
      },
      chance: {
        label: "Happy accidents",
        title: "A plastic-eating enzyme",
        text: "In 2018, while studying an enzyme that digests plastic, researchers from Portsmouth and NREL accidentally made it even better at the job.",
      },
    },
  },

  missions: {
    heading: "Choose your mission",
    intro: "Free actions you can start tonight. Turn a card over to see the steps.",
    flip: "See the 3 steps",
    back: "Turn the card back",
    stepsLabel: "Steps",
    choose: "I choose this mission",
    chosen: "My mission",
    linkLabel: "Start:",
    items: {
      code: {
        title: "Learn to code",
        teaser: "Make your first games by snapping blocks together.",
        steps: ["Open Scratch, free and created at MIT.", "Follow a 10-minute tutorial.", "Share your first project."],
        link: "Scratch",
      },
      wikipedia: {
        title: "Contribute to Wikipedia",
        teaser: "Make free knowledge a little more accurate.",
        steps: ["Read the help page for beginners.", "Fix a mistake in an article you know well.", "Add a reliable source to a sentence that has none."],
        link: "Wikipedia: introduction",
      },
      opensource: {
        title: "Contribute to free software",
        teaser: "Make your first contribution to an open project.",
        steps: ["Open the “First Contributions” guide.", "Follow it step by step, in your language if it exists.", "Propose your first change."],
        link: "First Contributions (GitHub)",
        language: "guide translated into many languages",
      },
      digital: {
        title: "Shrink your digital footprint",
        teaser: "Making our devices is what pollutes most.",
        steps: ["Keep your phone and computer longer.", "Get them repaired before buying new.", "Choose refurbished."],
        link: "ADEME guide",
        language: "in French",
      },
      greenwall: {
        title: "Support the Great Green Wall",
        teaser: "An African project to turn the Sahel green again.",
        steps: ["Discover the project launched in 2007 by the African Union.", "Tell the people around you about it.", "Support an association that plants trees near you or in the Sahel."],
        link: "The Great Green Wall (UNCCD)",
      },
    },
  },

  letter: {
    eyebrow: "End of the visit",
    heading: "Light your star",
    intro: "Every memory you saved shines here. Your letter will become your star, the only one that will never go out.",
    fieldLabel: "A letter to 2046",
    invitation: "Before you go, leave a word for the future: a dream, a promise, a wish.",
    placeholder: "Write here… someone may read it in twenty years.",
    counter: "{n} / {max} characters",
    privacy: "Your letter stays on this device. It is never sent. Leave out your name and address.",
    seal: "Seal my letter",
    empty: "Write a few words first.",
    sealedTitle: "Your letter is sealed. It will wait for its time.",
    sealedOn: "Sealed on {date}",
    openIn: "To be opened in 2046",
    reread: "Read my letter again",
    hide: "Hide my letter",
    erase: "Erase my letter",
    light: "Light my star",
    writeFirst: "Write your letter first",
    starName: "Your star: read your letter",
    litText: "This is your star. Touch it to read your letter again.",
    final: "Memories fade. The future starts here.",
    home: "Back to the museum",
    dialogTitle: "Your letter to 2046",
    missionLabel: "Your mission",
    noMission: "Not chosen yet",
    download: "Save as an image",
    close: "Close",
    imageTitle: "A letter to 2046",
    imageFooter: "Museum 2046 — to be opened in 2046",
  },

  credits: {
    summary: "Sources and thanks",
    teamHeading: "The team",
    team: "Team VOID — Nuit de l’Info 2026",
    members: "[NAMES TO BE ADDED]",
    sourcesHeading: "Sources",
    checked: "Sources consulted on {date}.",
    sourcesGroups: {
      sdg: "Sustainable Development Goals",
      memories: "Memories of the future (forecasts)",
      builders: "True stories",
      missions: "Missions",
    },
  },
} satisfies AvenirText;

export default en;
