export type Lang = "en" | "de"

export interface Fact {
  k: string
  v: string
}

export interface Theme {
  title: string
  body: string
}

export interface TimelineItem {
  year: string
  title: string
  org: string
}

export interface ProjectItem {
  id: string
  title: string
  tag: string
  body: string
  figCaption: string
  image: string
  linkLabel: string
  href: string
}

export interface I18nContent {
  nav: {
    research: string
    publications: string
    about: string
    projects: string
    contact: string
    switchLang: string
    toggleTheme: string
  }
  focus: {
    label: string
    allTopics: string
    clear: string
    hint: string
    paperSingular: string
    paperPlural: string
    projectSingular: string
    projectPlural: string
  }
  hero: {
    kicker: string
    h1Before: string
    h1Llm: string
    h1Mid: string
    h1Synth: string
    h1After: string
    leadSynth: string
    leadRet: string
    leadCls: string
    leadRest: string
    cta: string
    cv: string
    photoAlt: string
  }
  research: {
    kicker: string
    title: string
    lead: string
    bodyBefore: string
    bodySynth: string
    bodyMid: string
    bodyRet: string
    bodyPreModel: string
    bodyModel: string
    bodyAfter: string
    link: string
    facts: Fact[]
    themes: Theme[]
  }
  publications: {
    title: string
    subtitleA: string
    subtitleB: string
    sourceFallback: string
    empty: string
    filters: Record<string, string>
    types: Record<string, string>
    paper: string
    bibtex: string
    hideBibtex: string
    copyBibtex: string
    copiedBibtex: string
    dblpRecord: string
    showMore: string
    showing: string
    total: string
    showLess: string
    undated: string
  }
  about: {
    title: string
    lead: string
    bodyBefore: string
    bodyCls: string
    bodyMid: string
    bodyRet: string
    bodyAfter: string
    cv: string
    photoAlt: string
    timeline: TimelineItem[]
  }
  projects: {
    title: string
    hint: string
    zoomLabel: string
    closeLabel: string
    items: ProjectItem[]
  }
  contact: { kicker: string; colophon: string }
  notFound: { title: string; body: string; back: string }
}

const en: I18nContent = {
  nav: {
    research: "Research",
    publications: "Publications",
    about: "About",
    projects: "Projects",
    contact: "Contact",
    switchLang: "Auf Deutsch wechseln",
    toggleTheme: "Toggle dark mode",
  },
  focus: {
    label: "Focus",
    allTopics: "All topics",
    clear: "Reset focus to all topics",
    hint: "Pick a topic to highlight its substory across the page",
    paperSingular: "paper",
    paperPlural: "papers",
    projectSingular: "project",
    projectPlural: "projects",
  },
  hero: {
    kicker: "PhD researcher, Technical University of Munich",
    h1Before: "I make ",
    h1Llm: "language models",
    h1Mid: " work in ",
    h1Synth: "expert domains where data is scarce",
    h1After: ".",
    leadSynth: "Synthetic data",
    leadRet: "retrieval",
    leadCls: "text classification",
    leadRest: ", and evaluation for medicine, tax, and other fields where real examples are private or expensive.",
    cta: "Get in touch",
    cv: "CV",
    photoAlt: "Portrait of Fabian Karl",
  },
  research: {
    kicker: "Current project · Software Campus Leadership Accelerator",
    title: "AIdapt: grounded synthetic data for specialized domains",
    lead: "I was selected for the Software Campus Leadership Accelerator to lead my own publicly funded research project, from proposal to delivery, together with DATEV eG.",
    bodyBefore: "Expert annotation is costly, privacy rules lock real data away, and naively prompted ",
    bodySynth: "synthetic data",
    bodyMid: " hallucinates. AIdapt builds an automated pipeline: generation grounded in ",
    bodyRet: "domain documents and terminology",
    bodyPreModel: ", then validated before ",
    bodyModel: "a model",
    bodyAfter: " ever trains on it.",
    link: "Project page at TUM",
    facts: [
      { k: "Role", v: "Project lead" },
      { k: "Programme", v: "Software Campus Leadership Accelerator" },
      { k: "Industry partner", v: "DATEV eG" },
      { k: "Funding", v: "BMFTR" },
      { k: "Duration", v: "March 2027 to February 2029" },
    ],
    themes: [
      { title: "Synthetic data", body: "Generating training and evaluation data that respects domain constraints and privacy rules." },
      { title: "Retrieval", body: "Finding and ranking the right documents so that models answer from verifiable evidence." },
      { title: "Evaluation", body: "Benchmarks and empirical studies testing whether models hold up on real-world text." },
    ],
  },
  publications: {
    title: "Publications",
    subtitleA: "Always current. Synced live from",
    subtitleB: ".",
    sourceFallback: "Live sync is unavailable right now. Showing the list from the last site update; the newest entries are on",
    empty: "No publications match this filter.",
    filters: { all: "All", conference: "Conference", journal: "Journal", workshop: "Workshop", preprint: "Preprint", thesis: "Thesis" },
    types: { conference: "Conference", journal: "Journal", workshop: "Workshop", preprint: "Preprint", thesis: "Thesis", article: "Article" },
    paper: "Paper",
    bibtex: "BibTeX",
    hideBibtex: "Hide BibTeX",
    copyBibtex: "Copy",
    copiedBibtex: "Copied",
    dblpRecord: "DBLP",
    showMore: "Show all {total} publications",
    showing: "Showing {shown} of {total}",
    total: "{total} publications in total",
    showLess: "Show fewer",
    undated: "n.d.",
  },
  about: {
    title: "About",
    lead: "I believe practical applications drive the need for better algorithms. That is why my research starts from real documents and real constraints.",
    bodyBefore: "I am a PhD candidate at the sebis chair of TU Munich. Before that I studied computer science at Ulm University, where I worked on ",
    bodyCls: "text classification",
    bodyMid: " and ",
    bodyRet: "document retrieval",
    bodyAfter: " and began my doctoral research.",
    cv: "Full CV (PDF)",
    photoAlt: "Fabian Karl smiling, in an office hallway",
    timeline: [
      { year: "2025 to now", title: "PhD researcher", org: "TU Munich, sebis" },
      { year: "2024", title: "PhD researcher", org: "Ulm University" },
      { year: "2024", title: "M.Sc. Computer Science", org: "Ulm University, grade 1.2" },
      { year: "2022", title: "B.Sc. Computer Science", org: "Ulm University, grade 1.3" },
    ],
  },
  projects: {
    title: "Side projects and open source",
    hint: "Click any figure to inspect full size.",
    zoomLabel: "Zoom",
    closeLabel: "Close",
    items: [
      {
        id: "crawldoc",
        title: "CRAWLDoc Pipeline",
        tag: "Information Retrieval · IRRJ '26",
        body: "Contextual neural document ranking and LLM-based bibliographic metadata extraction from web resources.",
        figCaption: "Fig. 1 — CRAWLDoc contextual ranking and bibliographic extraction pipeline.",
        image: "/assets/projects/crawldoc/p1.png",
        linkLabel: "Read paper",
        href: "https://doi.org/10.54195/IRRJ.23861",
      },
      {
        id: "eff-inference",
        title: "Efficient Inferencing",
        tag: "Model Compression · Pareto Study",
        body: "Distillation, pruning, and quantization of small language models benchmarked across CPUs and laptops.",
        figCaption: "Fig. 2 — Throughput vs. F1 Pareto frontier across compressed encoder models.",
        image: "/assets/projects/eff_inference/p1.png",
        linkLabel: "Code",
        href: "https://github.com/FKarl/Efficient-Inferencing",
      },
      {
        id: "graph-mlp",
        title: "Graph-MLP Sampling",
        tag: "Graph Representation Learning",
        body: "Thirteen sampling strategies compared across six standard node-classification benchmarks.",
        figCaption: "Fig. 3 — Graph-MLP neighborhood contrastive training architecture.",
        image: "/assets/projects/Graph-MLP/p1.png",
        linkLabel: "Code",
        href: "https://github.com/FKarl/Graph-MLP-Sampling",
      },
      {
        id: "tadl",
        title: "German Party Manifestos",
        tag: "Topic Modeling · Interactive App",
        body: "Topic modeling and blind statement rating of German party manifestos with LDA, HDP, and BERT.",
        figCaption: "Fig. 4 — Blind statement-rating interface for German election manifestos.",
        image: "/assets/projects/tadl/p1.png",
        linkLabel: "Live demo",
        href: "https://www.tadl.fkarl.de/",
      },
    ],
  },
  contact: { kicker: "Collaboration, talks, or questions about a paper", colophon: "Munich · No trackers" },
  notFound: {
    title: "Page not found",
    body: "The page you are looking for does not exist or has moved.",
    back: "Back to home",
  },
}

const de: I18nContent = {
  nav: {
    research: "Forschung",
    publications: "Publikationen",
    about: "Über mich",
    projects: "Projekte",
    contact: "Kontakt",
    switchLang: "Switch to English",
    toggleTheme: "Dunkelmodus umschalten",
  },
  focus: {
    label: "Fokus",
    allTopics: "Alle Themen",
    clear: "Fokus auf alle Themen zurücksetzen",
    hint: "Wähle ein Thema, um passende Inhalte auf der Seite hervorzuheben",
    paperSingular: "Publikation",
    paperPlural: "Publikationen",
    projectSingular: "Projekt",
    projectPlural: "Projekte",
  },
  hero: {
    kicker: "Doktorand, Technische Universität München",
    h1Before: "Ich mache ",
    h1Llm: "Sprachmodelle",
    h1Mid: " nutzbar für ",
    h1Synth: "Fachgebiete, in denen Daten knapp sind",
    h1After: ".",
    leadSynth: "Synthetische Daten",
    leadRet: "Retrieval",
    leadCls: "Textklassifikation",
    leadRest: " und Evaluation für Medizin, Steuern und andere Bereiche, in denen echte Beispiele vertraulich oder teuer sind.",
    cta: "Kontakt",
    cv: "Lebenslauf",
    photoAlt: "Porträt von Fabian Karl",
  },
  research: {
    kicker: "Aktuelles Projekt · Software Campus Leadership Accelerator",
    title: "AIdapt: fundierte synthetische Daten für Fachdomänen",
    lead: "Ich wurde für den Software Campus Leadership Accelerator ausgewählt und leite dort mein eigenes öffentlich gefördertes Forschungsprojekt, vom Antrag bis zum Ergebnis, gemeinsam mit der DATEV eG.",
    bodyBefore: "Annotation durch Fachleute ist teuer, Datenschutz hält echte Daten unter Verschluss, und naiv erzeugte ",
    bodySynth: "synthetische Daten",
    bodyMid: " halluzinieren. AIdapt entwickelt eine automatisierte Pipeline: Die Generierung stützt sich auf ",
    bodyRet: "Dokumente und Terminologie der Domäne",
    bodyPreModel: ", und jedes Beispiel wird validiert, bevor ",
    bodyModel: "ein Modell",
    bodyAfter: " damit trainiert wird.",
    link: "Projektseite der TUM",
    facts: [
      { k: "Rolle", v: "Projektleiter" },
      { k: "Programm", v: "Software Campus Leadership Accelerator" },
      { k: "Industriepartner", v: "DATEV eG" },
      { k: "Förderung", v: "BMFTR" },
      { k: "Laufzeit", v: "März 2027 bis Februar 2029" },
    ],
    themes: [
      { title: "Synthetische Daten", body: "Trainings- und Evaluationsdaten erzeugen, die Fachregeln und Datenschutz einhalten." },
      { title: "Retrieval", body: "Die richtigen Dokumente finden und ranken, damit Modelle auf Basis von Belegen antworten." },
      { title: "Evaluation", body: "Benchmarks und empirische Studien, die prüfen, ob Modelle auf echten Texten bestehen." },
    ],
  },
  publications: {
    title: "Publikationen",
    subtitleA: "Immer aktuell. Live synchronisiert mit",
    subtitleB: ".",
    sourceFallback: "Die Live-Synchronisierung ist gerade nicht verfügbar. Angezeigt wird der Stand der letzten Aktualisierung; die neuesten Einträge stehen auf",
    empty: "Keine Publikationen für diesen Filter.",
    filters: { all: "Alle", conference: "Konferenz", journal: "Journal", workshop: "Workshop", preprint: "Preprint", thesis: "Abschlussarbeit" },
    types: { conference: "Konferenz", journal: "Journal", workshop: "Workshop", preprint: "Preprint", thesis: "Abschlussarbeit", article: "Artikel" },
    paper: "Paper",
    bibtex: "BibTeX",
    hideBibtex: "BibTeX ausblenden",
    copyBibtex: "Kopieren",
    copiedBibtex: "Kopiert",
    dblpRecord: "DBLP",
    showMore: "Alle {total} Publikationen anzeigen",
    showing: "{shown} von {total} angezeigt",
    total: "Insgesamt {total} Publikationen",
    showLess: "Weniger anzeigen",
    undated: "o. J.",
  },
  about: {
    title: "Über mich",
    lead: "Ich bin überzeugt, dass praktische Anwendungen den Bedarf an besseren Algorithmen treiben. Deshalb beginnt meine Forschung bei echten Dokumenten und echten Rahmenbedingungen.",
    bodyBefore: "Ich promoviere am Lehrstuhl sebis der TU München. Davor habe ich an der Universität Ulm Informatik studiert, dort zu ",
    bodyCls: "Textklassifikation",
    bodyMid: " und ",
    bodyRet: "Dokument-Retrieval",
    bodyAfter: " gearbeitet und meine Promotion begonnen.",
    cv: "Vollständiger Lebenslauf (PDF)",
    photoAlt: "Fabian Karl lächelnd in einem Büroflur",
    timeline: [
      { year: "Seit 2025", title: "Doktorand", org: "TU München, sebis" },
      { year: "2024", title: "Doktorand", org: "Universität Ulm" },
      { year: "2024", title: "M.Sc. Informatik", org: "Universität Ulm, Note 1,2" },
      { year: "2022", title: "B.Sc. Informatik", org: "Universität Ulm, Note 1,3" },
    ],
  },
  projects: {
    title: "Nebenprojekte und Open Source",
    hint: "Klicke auf eine Abbildung zum Vergrößern.",
    zoomLabel: "Vergrößern",
    closeLabel: "Schließen",
    items: [
      {
        id: "crawldoc",
        title: "CRAWLDoc Pipeline",
        tag: "Information Retrieval · IRRJ '26",
        body: "Kontextuelles neuronales Dokument-Ranking und LLM-gestützte Extraktion bibliografischer Metadaten aus Webquellen.",
        figCaption: "Abb. 1 — CRAWLDoc-Pipeline für kontextuelles Ranking und bibliografische Extraktion.",
        image: "/assets/projects/crawldoc/p1.png",
        linkLabel: "Zum Paper",
        href: "https://doi.org/10.54195/IRRJ.23861",
      },
      {
        id: "eff-inference",
        title: "Efficient Inferencing",
        tag: "Modellkompression · Pareto-Studie",
        body: "Distillation, Pruning und Quantisierung kleiner Sprachmodelle im Benchmark über CPUs und Laptops.",
        figCaption: "Abb. 2 — Durchsatz-vs.-F1-Pareto-Front komprimierter Encoder-Modelle.",
        image: "/assets/projects/eff_inference/p1.png",
        linkLabel: "Code",
        href: "https://github.com/FKarl/Efficient-Inferencing",
      },
      {
        id: "graph-mlp",
        title: "Graph-MLP Sampling",
        tag: "Graph Representation Learning",
        body: "Dreizehn Sampling-Strategien im empirischen Vergleich über sechs Standard-Benchmarks.",
        figCaption: "Abb. 3 — Graph-MLP-Trainingsarchitektur mit kontrastivem Nachbarschaftsverlust.",
        image: "/assets/projects/Graph-MLP/p1.png",
        linkLabel: "Code",
        href: "https://github.com/FKarl/Graph-MLP-Sampling",
      },
      {
        id: "tadl",
        title: "Deutsche Wahlprogramme",
        tag: "Topic Modeling · Interaktive Demo",
        body: "Topic Modeling und anonyme Aussagenbewertung deutscher Wahlprogramme mit LDA, HDP und BERT.",
        figCaption: "Abb. 4 — Blinde Bewertungs-Oberfläche für deutsche Wahlprogramme.",
        image: "/assets/projects/tadl/p1.png",
        linkLabel: "Live-Demo",
        href: "https://www.tadl.fkarl.de/",
      },
    ],
  },
  contact: { kicker: "Zusammenarbeit, Vorträge oder Fragen zu einem Paper", colophon: "München · Keine Tracker" },
  notFound: {
    title: "Seite nicht gefunden",
    body: "Die gesuchte Seite existiert nicht oder wurde verschoben.",
    back: "Zur Startseite",
  },
}

export const i18n: Record<Lang, I18nContent> = { en, de }

export const LINKS = {
  email: "fabian.karl@tum.de",
  cv: "/resources/CV_Fabian_Karl.pdf",
  scholar: "https://scholar.google.com/citations?user=Pv9PEEQAAAAJ",
  github: "https://github.com/FKarl",
  linkedin: "https://www.linkedin.com/in/FKarl",
  x: "https://x.com/FabiKarl",
  orcid: "https://orcid.org/0009-0008-0079-5604",
  dblp: "https://dblp.uni-trier.de/pid/239/6427-1.html",
  aidapt:
    "https://www.cs.cit.tum.de/sebis/research/natural-language-processing/adapting-ai-models-to-specialized-domains-via-grounded-synthetic-data-generation-aidapt/",
}
