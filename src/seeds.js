const modules = [
  {
    order: 1,
    title: "Wij Zijn Niet Van Steen",
    subtitle: "Pillar 1 · Awareness",
    description:
      "Je leert emoties herkennen, lichaamssignalen opmerken en zien hoe onderdrukking je relaties, rust en zelfcontrole aantast.",
    lesson: {
      title: "Week 1 · Emotioneel bewustzijn",
      summary: "Zie wat je voelt voordat je probeert het op te lossen.",
      goal:
        "Bewustwording opbouwen rond emoties, spanning in het lichaam en automatische onderdrukking.",
      content:
        "Emoties zijn signalen, geen zwakte. In deze eerste week onderzoeken deelnemers hoe verdriet, frustratie en geluk met elkaar verbonden zijn en waarom mannen vaak leren om alleen boosheid te tonen. De focus ligt niet op veranderen, maar op leren zien wat er al gebeurt.",
      exercise:
        "Houd 7 dagen een emotiedagboek bij. Noteer per dag de situatie, wat je voelde, hoe je reageerde en wat je eigenlijk nodig had."
    }
  },
  {
    order: 2,
    title: "Conditionering & Mannelijke Identiteit",
    subtitle: "Pillar 1 · Awareness",
    description:
      "Je onderzoekt welke regels, overtuigingen en culturele verwachtingen jouw emotionele gedrag hebben gevormd.",
    lesson: {
      title: "Week 2 · Wat heb jij geleerd over emoties?",
      summary: "Herken de patronen die je gedrag ooit beschermden, maar je nu beperken.",
      goal:
        "Inzicht krijgen in aangeleerde overtuigingen over kracht, kwetsbaarheid, schaamte en controle.",
      content:
        "Veel mannen leven nog steeds volgens oude emotionele regels: niet huilen, niet klagen, doorgaan. In deze module onderzoeken we hoe opvoeding, cultuur, stereotypering en prestatiedruk defensiviteit en emotionele afsluiting in stand houden, ook bij mannen van kleur die extra druk ervaren.",
      exercise:
        "Maak twee lijsten: wat je hebt geleerd over emoties en wat je opnieuw wilt leren. Rond af met een korte brief aan je jongere zelf."
    }
  },
  {
    order: 3,
    title: "Verdriet & Boosheid",
    subtitle: "Pillar 1 · Awareness",
    description:
      "Je leert zien wat er onder boosheid, irritatie en controle zit, zodat je minder reactief en meer bewust reageert.",
    lesson: {
      title: "Week 3 · Wat zit onder jouw reacties?",
      summary: "Ontdek de eerste emotie achter irritatie, boosheid of controle.",
      goal:
        "Boosheid leren herkennen als secundaire emotie en de onderliggende pijn of spanning kunnen benoemen.",
      content:
        "Boosheid voelt vaak veiliger dan verdriet, schaamte of onzekerheid. Daarom grijpen veel mannen sneller naar controle, terugtrekking of irritatie. Deze week leert de deelnemer triggers analyseren en onderscheid maken tussen de zichtbare reactie en de kwetsbare emotie daaronder.",
      exercise:
        "Houd een triggerlogboek bij. Schrijf bij elke sterke reactie op: wat gebeurde er, wat voelde je eerst en wat probeerde je te beschermen?"
    }
  },
  {
    order: 4,
    title: "Defensiviteit & Erkenning",
    subtitle: "Pillar 2 · Responsibility",
    description:
      "Je doorbreekt de reflex om jezelf te verdedigen en leert erkenning geven zonder jezelf weg te cijferen.",
    lesson: {
      title: "Week 4 · Gelijk hebben versus verbinding",
      summary: "Vervang verdediging door verantwoordelijkheid en erkenning.",
      goal:
        "Defensief gedrag herkennen, eigenaarschap nemen en relationele veiligheid vergroten.",
      content:
        "Veel conflicten escaleren niet door de inhoud, maar door de reactie. Wanneer ego dreiging voelt, schiet het systeem in verdediging. In deze week leren deelnemers het verschil tussen schuld en verantwoordelijkheid, en oefenen ze met erkenning geven voordat ze gaan uitleggen of corrigeren.",
      exercise:
        "Analyseer een recent conflict. Beschrijf wat de ander zei, wat jij voelde, wat je probeerde te beschermen en herschrijf je reactie in erkenningstaal."
    }
  },
  {
    order: 5,
    title: "Luisteren Om Te Voelen",
    subtitle: "Pillar 4 · Connection",
    description:
      "Je ontwikkelt empathisch luisteren, zodat gesprekken niet langer vastlopen op oplossingen, uitleg of gelijk krijgen.",
    lesson: {
      title: "Week 5 · Begrip zonder oplossen",
      summary: "Luister op emotie, niet alleen op woorden.",
      goal:
        "Empathische communicatie trainen en leren samenvatten zonder te fixen of te verdedigen.",
      content:
        "Veel mannen luisteren om te reageren. Daardoor missen ze de emotionele lading onder de woorden. In deze module draait het om vertragen, toon herkennen, samenvatten en iemand laten voelen dat hij of zij echt gehoord is.",
      exercise:
        "Voer een gesprek van 10 minuten waarin je alleen mag luisteren, samenvatten en erkenning geven. Geen oplossingen, geen advies, geen correctie."
    }
  },
  {
    order: 6,
    title: "Afwijzing & Onzekerheid",
    subtitle: "Pillar 4 · Connection",
    description:
      "Je onderzoekt waarom afwijzing zo diep raakt en hoe je die pijn volwassen verwerkt zonder te escaleren of te verharden.",
    lesson: {
      title: "Week 6 · Wat raakt jou echt?",
      summary: "Zie afwijzing als trigger van oude pijn in plaats van bewijs van falen.",
      goal:
        "Meer stabiliteit opbouwen rond afwijzing, zelfwaarde en kwetsbaarheid.",
      content:
        "Afwijzing activeert vaak oude verhalen over niet goed genoeg zijn, controle verliezen of verlaten worden. Daardoor reageren mannen soms met afstand, irritatie of bewijsdrang. Deze week helpt deelnemers om onder het ego te kijken en te onderscheiden wat er werkelijk geraakt wordt.",
      exercise:
        "Schrijf je afwijzingsgeschiedenis uit. Noteer welke situaties je nog bijblijven, welke betekenis je eraan gaf en hoe dat je gedrag nu nog beïnvloedt."
    }
  },
  {
    order: 7,
    title: "Emotionele Regulatie",
    subtitle: "Pillar 3 · Regulation",
    description:
      "Je ontwikkelt concrete tools om eerst jezelf te reguleren en pas daarna te communiceren of grenzen te stellen.",
    lesson: {
      title: "Week 7 · Controle voor communicatie",
      summary: "Train je stressrespons zodat je niet langer automatisch reageert.",
      goal:
        "Zelfcontrole ontwikkelen met ademhaling, pauze, begrenzing en bewust reageren onder spanning.",
      content:
        "Wanneer het systeem in fight, flight of freeze schiet, is volwassen communicatie vrijwel onmogelijk. In deze week leren deelnemers hoe spanning zich opbouwt, waarom pauze kracht is en hoe een korte regulatie-oefening escalatie kan voorkomen.",
      exercise:
        "Gebruik de 90-secondenregel bij een trigger: stop, adem 4-4-6, wacht en bepaal pas daarna je reactie. Houd een regulatielogboek bij."
    }
  },
  {
    order: 8,
    title: "Emotioneel Leiderschap",
    subtitle: "Integratie · The 4 Pillars of EIC",
    description:
      "Je integreert bewustwording, verantwoordelijkheid, regulatie en verbinding tot een nieuwe standaard in relaties, werk en leiderschap.",
    lesson: {
      title: "Week 8 · Wie kies jij te zijn?",
      summary: "Maak de stap van inzicht naar identiteit en voorbeeldgedrag.",
      goal:
        "Deelnemers helpen om emotionele volwassenheid om te zetten in concrete dagelijkse keuzes en commitments.",
      content:
        "Emotionele intelligentie is geen losse techniek, maar een manier van leven. In de slotweek verbinden we alle vier pijlers: awareness, responsibility, regulation en connection. De deelnemer formuleert wat hij achterlaat, wat hij voortaan anders doet en hoe hij steviger aanwezig wil zijn als partner, vader, leider of man.",
      exercise:
        "Schrijf je persoonlijke Emotional Leadership Manifest met drie oude patronen die je loslaat en drie nieuwe gedragingen die je actief gaat leven."
    }
  }
];

module.exports = { modules };
