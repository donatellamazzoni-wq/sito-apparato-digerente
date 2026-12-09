// Lista di 20 parole chiave sull'apparato digerente (2ª media).
// Ogni elemento contiene: parola, emoji, definizione semplice e 3 parole vietate per Taboo.

const paroleChiave = [
  {
    parola: "Digestione",
    emoji: "🍽️",
    definizione: "Il processo che trasforma il cibo in sostanze piccolissime utilizzabili dal corpo.",
    vietate: ["Cibo", "Mangiare", "Stomaco"]
  },
  {
    parola: "Enzimi",
    emoji: "✂️",
    definizione: "Proteine speciali che tagliano le molecole grandi del cibo in pezzi minuscoli.",
    vietate: ["Tagliare", "Proteine", "Chimica"]
  },
  {
    parola: "Nutrienti",
    emoji: "⚡",
    definizione: "Le sostanze utili contenute nei cibi, come zuccheri, proteine, grassi e vitamine.",
    vietate: ["Cibo", "Energia", "Sostanze"]
  },
  {
    parola: "Saliva",
    emoji: "💧",
    definizione: "Liquido prodotto in bocca che inumidisce il cibo e inizia a digerire gli amidi.",
    vietate: ["Bocca", "Liquido", "Sputo"]
  },
  {
    parola: "Ptialina",
    emoji: "🍞",
    definizione: "L'enzima presente nella saliva che trasforma l'amido in zuccheri più semplici.",
    vietate: ["Saliva", "Amido", "Bocca"]
  },
  {
    parola: "Bolo",
    emoji: "🧆",
    definizione: "La pallina morbida di cibo masticato e impastato con la saliva pronto per essere ingoiato.",
    vietate: ["Bocca", "Saliva", "Masticare"]
  },
  {
    parola: "Esofago",
    emoji: "管",
    definizione: "Il canale muscolare che porta il bolo dalla faringe fino allo stomaco.",
    vietate: ["Tubo", "Stomaco", "Gola"]
  },
  {
    parola: "Peristalsi",
    emoji: "🌊",
    definizione: "I movimenti a onda dei muscoli del tubo digerente che spingono avanti il cibo.",
    vietate: ["Movimento", "Muscoli", "Spingere"]
  },
  {
    parola: "Stomaco",
    emoji: "🎒",
    definizione: "Organo a forma di sacco dove i succhi gastrici lavorano il cibo trasformandolo in chimo.",
    vietate: ["Pancia", "Acido", "Chimo"]
  },
  {
    parola: "Succhi gastrici",
    emoji: "🧪",
    definizione: "Liquidi molto acidi prodotti dallo stomaco per disinfettare il cibo e digerire le proteine.",
    vietate: ["Stomaco", "Acido", "Liquido"]
  },
  {
    parola: "Pepsina",
    emoji: "🥩",
    definizione: "L'enzima dello stomaco che spezza le proteine in frammenti più piccoli.",
    vietate: ["Stomaco", "Proteine", "Enzima"]
  },
  {
    parola: "Chimo",
    emoji: "🥣",
    definizione: "La poltiglia acida e semiliquida che esce dallo stomaco dopo la digestione gastrica.",
    vietate: ["Stomaco", "Poltiglia", "Bolo"]
  },
  {
    parola: "Intestino tenue",
    emoji: "➰",
    definizione: "La prima parte dell'intestino, lunga circa 7 metri, dove si completa la digestione.",
    vietate: ["Lungo", "Assorbire", "Pancia"]
  },
  {
    parola: "Villi intestinali",
    emoji: "🧽",
    definizione: "Piccole pieghe dell'intestino tenue che assorbono i nutrienti e li passano al sangue.",
    vietate: ["Assorbire", "Sangue", "Intestino"]
  },
  {
    parola: "Chilo",
    emoji: "🥛",
    definizione: "Il liquido ricco di nutrienti pronti per essere assorbiti nell'intestino tenue.",
    vietate: ["Intestino", "Chimo", "Liquido"]
  },
  {
    parola: "Fegato",
    emoji: "🤎",
    definizione: "La ghiandola più grande del corpo umano; produce la bile per digerire i grassi.",
    vietate: ["Bile", "Ghiandola", "Grassi"]
  },
  {
    parola: "Bile",
    emoji: "🟢",
    definizione: "Liquido prodotto dal fegato che scioglie i grassi in goccioline piccolissime.",
    vietate: ["Fegato", "Grassi", "Verde"]
  },
  {
    parola: "Pancreas",
    emoji: "🍃",
    definizione: "Ghiandola che produce il succo pancreatico, ricco di enzimi digestivi molto potenti.",
    vietate: ["Ghiandola", "Succo", "Enzimi"]
  },
  {
    parola: "Intestino crasso",
    emoji: "🚰",
    definizione: "L'ultimo tratto dell'intestino, dove si riassorbe l'acqua e si formano le feci.",
    vietate: ["Acqua", "Feci", "Ultimo"]
  },
  {
    parola: "Assorbimento",
    emoji: "🩸",
    definizione: "Il passaggio dei nutrienti digeriti dall'intestino al sangue.",
    vietate: ["Sangue", "Villi", "Nutrienti"]
  }
];

// Azioni da mimare legate all'apparato digerente.
const azioniMimo = [
  "Masticare un boccone croccante",
  "Deglutire un sorso d'acqua",
  "Il cibo scende lungo l'esofago",
  "Lo stomaco mescola il cibo",
  "I succhi gastrici digeriscono un pasto",
  "I villi intestinali assorbono i nutrienti",
  "Il fegato produce la bile",
  "La bile emulsiona i grassi",
  "Il pancreas produce enzimi",
  "I muscoli spingono il cibo con movimenti a onda",
  "Un nutriente entra nel sangue",
  "La saliva inizia a digerire il pane",
  "Il cibo diventa una poltiglia nello stomaco",
  "L'intestino assorbe l'acqua",
  "Un boccone fa tutto il viaggio nell'apparato digerente"
];
