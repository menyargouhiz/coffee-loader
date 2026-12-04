// Texts shown in the modal, by language and tone. "funny" is the default tone: waiting should feel like a coffee break.

export const DRINKS = {
  espresso: { coffee: "#3b2112", foam: null, fill: 0.62, label: { fr: "Espresso", en: "Espresso" } },
  long: { coffee: "#5a3519", foam: null, fill: 0.92, label: { fr: "Café long", en: "Long coffee" } },
  cappuccino: { coffee: "#6e4426", foam: "#f4e6d2", fill: 0.9, label: { fr: "Cappuccino", en: "Cappuccino" } },
};

export const TEXTS = {
  fr: {
    title: "Préparation en cours",
    ready: "Votre café est prêt !",
    loading: "Chargement…",
    close: "Fermer",
    soundOn: "Couper le son",
    soundOff: "Activer le son",
    progress: (n) => `${n} %`,
    classic: ["Mouture des grains…", "Chauffe de l'eau à 92 °C…", "Extraction en cours…", "Le café arrive, patience…"],
    funny: [
      "Mouture des grains… avec amour.",
      "On chauffe l'eau à 92 °C, pas un degré de plus.",
      "Vos octets infusent tranquillement.",
      "On tasse le café, pas vos performances.",
      "Un bon espresso ne se presse pas… enfin si, à 9 bars.",
      "Le serveur prend son café, il revient tout de suite.",
    ],
    cappuccino: "On fait mousser le lait…",
  },
  en: {
    title: "Brewing",
    ready: "Your coffee is ready!",
    loading: "Loading…",
    close: "Close",
    soundOn: "Mute sound",
    soundOff: "Turn sound on",
    progress: (n) => `${n}%`,
    classic: ["Grinding the beans…", "Heating the water to 92 °C…", "Extracting…", "Coffee's coming, hang on…"],
    funny: [
      "Grinding the beans… with love.",
      "Heating the water to 92 °C, not one degree more.",
      "Your bytes are brewing quietly.",
      "We tamp the coffee, not your performance.",
      "A good espresso can't be rushed… well, at 9 bars it can.",
      "The server is on a coffee break, back in a sec.",
    ],
    cappuccino: "Frothing the milk…",
  },
};

/** Messages for a language, tone and drink (the cappuccino adds its milk step). */
export function messagesFor(lang, tone, drink) {
  const t = TEXTS[lang] ?? TEXTS.fr;
  const list = [...(t[tone] ?? t.funny)];
  if (drink === "cappuccino") list.splice(2, 0, t.cappuccino);
  return list;
}
