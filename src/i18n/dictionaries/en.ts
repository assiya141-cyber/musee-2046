import type { Dictionary } from "../types";

const en = {
  meta: {
    title: "Museum 2046 · A journey through time",
    description:
      "Museum 2046: six halls, from artificial intelligence to humanity and society, to understand the sciences and the human achievements shaping 2046.",
  },
  skipLink: "Skip to content",
  header: {
    homeLabel: "Museum 2046 – home",
    navLabel: "Main navigation",
    nav: {
      collections: "Collections",
      about: "About",
      visit: "Visit",
      learn: "Learn",
      escape: "Cyber Escape",
    },
    learnItems: {
      method: "How to read the museum",
      credits: "Image credits",
    },
    allHalls: "All halls",
    languageLabel: "Language",
    cta: "Explore",
    menuOpen: "Menu",
    menuClose: "Close",
    tools: {
      memories: "Memories restored",
      memoriesValue: "{n} of {total}",
      accessible: "Accessible version",
      textSize: "Text size",
      textSizeValue: "{n}%",
      tour: "Guided tour",
    },
  },
  hero: {
    eyebrow: ["Inventions", "Discoveries", "Innovations"],
    title: "Museum",
    tagline: ["The inventions and discoveries that have changed our lives since 2006,", "and the ones we glimpsed in 2046."],
    primaryCta: "Enter the museum",
    tourCta: "Guided tour",
    trailer: "Watch Trailer",
    scroll: "Scroll to explore",
    sceneLabel:
      "A 3D wireframe globe of the Earth, turning slowly on its axis above the museum courtyard: gold coastlines on a fine grid of meridians and parallels.",
  },
  halls: {
    heading: "The six halls",
    intro: "Six halls, one per big theme, from artificial intelligence to humanity and society. Each piece tells who made it, how, and why it matters.",
    highlightsLabel: "In this hall",
    items: {
      ai: {
        title: "Artificial Intelligence Hall",
        description: "How machines learn to recognise, translate and reason, and what that changes for us.",
        highlights: [
          "From the first artificial neurons to large language models",
          "Watch an AI learn, one example at a time",
          "The questions it raises: bias, work, creativity",
        ],
      },
      space: {
        title: "Space & Discoveries Hall",
        description: "From telescopes to distant probes: what space exploration teaches us about the Universe and about Earth.",
        highlights: [
          "The probes that have left the Solar System",
          "Reading the light of the first galaxies",
          "Living and working in orbit",
        ],
      },
      medicine: {
        title: "Medicine & Technology Hall",
        description: "Imaging, genetics, surgical robots: the tools that let us treat earlier and more precisely.",
        highlights: [
          "Seeing inside the body, from X-rays to MRI",
          "Reading and correcting DNA",
          "Prostheses and organs made to measure",
        ],
      },
      environment: {
        title: "Environment & Energy Hall",
        description: "Understanding a changing climate, and the energy sources that can power the world without exhausting it.",
        highlights: [
          "Earth’s climate in data",
          "Sun, wind, water: producing clean energy",
          "Storing energy and sharing it better",
        ],
      },
      "future-inventions": {
        title: "Future Inventions Hall",
        description: "The prototypes and ideas that could enter everyday life by 2046.",
        highlights: [
          "Smart materials and objects that repair themselves",
          "New ways to move: flying, driving, sharing",
          "What laboratories are preparing today",
        ],
      },
      humanity: {
        title: "Humanity & Society Hall",
        description: "Between 2006 and 2046, the human and social advances that made the future fairer: knowledge open to all, heritage protected, communities working together.",
        highlights: [
          "Education and access to knowledge, everywhere",
          "Preserving culture and heritage for future generations",
          "Social innovation, cooperation and inclusion for all",
        ],
      },
    },
  },
  collections: {
    meta: {
      title: "Explore the Museum",
      description: "Six halls, countless discoveries: artificial intelligence, space, medicine, environment, the inventions of the future, and humanity and society, as seen from 2046.",
    },
    nav: { home: "Home", collections: "Collections", about: "About", visit: "Visit" },
    title: "Explore the Museum",
    subtitle: "Six Halls. Countless Discoveries.",
    intro: ["Step into a journey through human achievements,", "from groundbreaking innovations to visionary futures."],
    cardsLabel: "The six halls",
    teasers: {
      ai: "Explore the rise of artificial intelligence.",
      space: "Journey beyond our world.",
      medicine: "Discover life-changing medical innovations.",
      environment: "Innovations for a sustainable tomorrow.",
      "future-inventions": "Imagine what’s next.",
      humanity: "The human progress that shapes a better future.",
    },
    explore: "Explore",
    backHome: "Back to Home",
    credits: "Sources & Credits",
    footerWords: ["Discover", "Learn", "Imagine"],
    sceneLabel:
      "The 2046 hall at night, seen from its polished marble floor: a wide curved wall in champagne metal with six tall lit exhibition displays, one for each hall, from artificial intelligence to humanity and society, around a central pier that carries the museum’s name. Above, balconies with plants, a glass dome on steel ribs, and through it a night city of tall lit towers with aircraft and flying cars. A few visitors stand at the displays.",
    placeholder: "Placeholder image",
    lookHint: "Drag to look around",
    recenter: "Back to centre",
    loading: {
      label: "Loading the museum",
      lines: [
        "You are back from 2046. Your memories are already fading…",
        "An obscure AI, a prompt typed at random, and twenty years crossed.",
        "In 2046, humanity found a way to live intelligently.",
        "The museum gathers what you saw, before it all fades away.",
      ],
    },
    finale: {
      message: "You remember everything. Now it is up to you to build 2046.",
      close: "Close the message",
    },
  },
  intro: {
    label: "Introduction",
    text: "You are back from 2046. Your memories are already fading…",
    skip: "Skip",
    travel: "Journey back: from 2046 to today, 2026",
  },
  timeline: {
    label: "Year",
    today: "Today",
    eras: { aube: "Dawn", jour: "Day", crepuscule: "Dusk", aurore: "Aurora" },
    valueText: "{year}, {era} era",
  },
  journey: {
    travelling: "Travelling to 2046",
    skip: "Skip",
  },
  notFound: {
    title: "This room does not exist.",
    text: "The address may be mistyped, or the room has moved.",
    back: "Back to the home page",
  },
} satisfies Dictionary;

export default en;
