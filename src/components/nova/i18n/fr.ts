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
  threshold: {
    name: "NOVA",
    halls: {
      ai: "Ici, les machines ont appris à voir et à comprendre. Vos souvenirs de 2046 y sont encore, à moitié effacés.",
      space: "Ici, l’humanité a regardé plus loin que jamais. Suivez les années jusqu’aux étoiles de 2046.",
      medicine: "Ici, vingt ans de découvertes ont sauvé des vies. Certaines de vos visions de 2046 s’y cachent encore.",
      environment: "Ici, face à la crise du climat, des femmes et des hommes ont trouvé des solutions. Voyez où elles mènent.",
      "future-inventions": "Ici, des collectifs passionnés ont inventé avec presque rien. Voyez ce que leurs idées sont devenues.",
      humanity: "Ici, les plus belles réussites sont des gestes humains. Sauvez les derniers souvenirs avant qu’ils ne s’effacent.",
    },
  },
  voice: {
    lang: "fr-FR",
    enable: "Activer la voix de NOVA",
    mute: "Couper la voix de NOVA",
    unmute: "Réactiver la voix de NOVA",
    unavailable: "La voix de NOVA n’est pas disponible dans cette langue sur cet appareil.",
  },
} satisfies NovaTexts;
