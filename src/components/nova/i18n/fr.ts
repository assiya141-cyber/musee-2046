import type { NovaTexts } from "./types";

export const fr = {
  greet: "Saluer NOVA, votre guide du musée",
  welcome: {
    title: "Bienvenue au Musée 2046 !",
    lines: [
      "Je suis NOVA, votre guide.",
      "Derrière chaque vitrine, une salle : à gauche les vraies réussites de 2006 à 2026, à droite les souvenirs que vous avez rapportés de 2046.",
    ],
    question: "Choisissez une salle, et sauvez vos souvenirs avant qu’ils ne s’effacent !",
    label: "Message de bienvenue de NOVA",
    close: "Fermer le message de NOVA",
  },
  voice: {
    lang: "fr-FR",
    enable: "Activer la voix de NOVA",
    mute: "Couper la voix de NOVA",
    unmute: "Réactiver la voix de NOVA",
    unavailable: "La voix de NOVA n’est pas disponible dans cette langue sur cet appareil.",
  },
} satisfies NovaTexts;
