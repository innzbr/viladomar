/**
 * Institutional copy, in the voice of an international real-estate developer:
 * factual, measured, investment-led. Overrides the matching keys of the base dictionaries.
 */
import type { Locale } from "./i18n";

type Pair = [string, string];
export interface Copy {
  meta: { title: string; description: string };
  hero: { kicker: string; title: string; lead: string; cta: string; cta2: string };
  explorer: { title: string; lead: string };
  project: { title: string; lead: string; amenitiesTitle: string; techTitle: string };
  location: { title: string; lead: string; points: Pair[] };
  residency: { title: string; lead: string };
  contact: { title: string; lead: string };
  chat: { open: string; hello: string };
}

export const tabs: Record<Locale, { home: string; model: string; units: string; residency: string; chat: string }> = {
  pt: { home: "Início", model: "Maquete", units: "Unidades", residency: "Residência", chat: "Concierge" },
  en: { home: "Home", model: "3D model", units: "Residences", residency: "Residency", chat: "Concierge" },
  es: { home: "Inicio", model: "Maqueta", units: "Unidades", residency: "Residencia", chat: "Concierge" },
  de: { home: "Start", model: "3D-Modell", units: "Einheiten", residency: "Residenz", chat: "Concierge" },
  fr: { home: "Accueil", model: "Maquette", units: "Lots", residency: "Résidence", chat: "Concierge" },
  it: { home: "Home", model: "Plastico", units: "Unità", residency: "Residenza", chat: "Concierge" },
};

export const copy: Record<Locale, Copy> = {
  pt: {
    meta: {
      title: "CSQ Vila do Mar | Residências frente mar em João Pessoa, Brasil",
      description:
        "Empreendimento residencial frente mar no Jardim Oceania, João Pessoa. 130 unidades de 132 a 281 m², gardens e coberturas. Elegível à autorização de residência por investimento imobiliário (RN 36). Valores em BRL, EUR e USD.",
    },
    hero: {
      kicker: "CSQ Engenharia · João Pessoa, Brasil",
      title: "Residências frente mar no Nordeste do Brasil",
      lead: "130 unidades em terreno de quase um hectare, com 100 metros de frente para a praia do Jardim Oceania. Entrega prevista para julho de 2031, com pagamento direto à incorporadora.",
      cta: "Consultar disponibilidade",
      cta2: "Agendar apresentação",
    },
    explorer: {
      title: "Disponibilidade",
      lead: "Inventário atualizado pela incorporadora. Selecione a unidade na maquete ou na lista para ver planta, valor e condições.",
    },
    project: {
      title: "Projeto e assinaturas",
      lead: "Volume em U voltado para o mar, com pavimentos escalonados até a orla. Arquitetura de linhas atemporais, materiais de alto padrão e áreas comuns concebidas como um clube privativo.",
      amenitiesTitle: "Lazer e serviços",
      techTitle: "Tecnologia e segurança",
    },
    location: {
      title: "Localização",
      lead: "Avenida da orla do Jardim Oceania, bairro de maior valorização residencial de João Pessoa, próximo a Manaíra e ao MAG Shopping.",
      points: [
        ["Mercado", "O Nordeste liderou o crescimento das vendas de imóveis de alto padrão no Brasil em 2025, com alta de 64,5%."],
        ["Acessibilidade", "Aeroporto Internacional de João Pessoa a cerca de 25 minutos. Conexões internacionais via Recife, a cerca de 2 horas."],
        ["Investimentos na cidade", "Aston Martin, Pininfarina e Vila Galé anunciaram empreendimentos em João Pessoa."],
      ],
    },
    residency: {
      title: "Elegível à residência por investimento",
      lead: "A Resolução Normativa CNIg nº 36/2018 concede autorização de residência ao estrangeiro que investe a partir de R$ 700 mil em imóvel urbano no Nordeste. Todas as unidades disponíveis atendem ao requisito, inclusive na fase de obra.",
    },
    contact: {
      title: "Atendimento ao investidor",
      lead: "Solicite tabela completa, plantas e simulação de pagamento em EUR ou USD. Retorno em até um dia útil, no seu idioma.",
    },
    chat: {
      open: "Concierge",
      hello: "Olá, sou o concierge do CSQ Vila do Mar. Posso informar disponibilidade, valores em EUR ou USD, condições de pagamento e o processo de residência por investimento. Como posso ajudar?",
    },
  },
  en: {
    meta: {
      title: "CSQ Vila do Mar | Beachfront residences in João Pessoa, Brazil",
      description:
        "Beachfront residential development in Jardim Oceania, João Pessoa. 130 residences from 132 to 281 m², garden units and penthouses. Eligible for Brazilian residency by real-estate investment (RN 36). Pricing in BRL, EUR and USD.",
    },
    hero: {
      kicker: "CSQ Engenharia · João Pessoa, Brazil",
      title: "Beachfront residences in Brazil's Northeast",
      lead: "130 residences on a site of nearly one hectare with 100 metres of frontage on Jardim Oceania beach. Completion scheduled for July 2031, with a direct developer payment plan.",
      cta: "View availability",
      cta2: "Book a presentation",
    },
    explorer: {
      title: "Availability",
      lead: "Inventory maintained by the developer. Select a residence on the model or in the list for floor plan, price and terms.",
    },
    project: {
      title: "Design and partners",
      lead: "A U-shaped volume oriented to the ocean, with terraced floors stepping down to the shoreline. Timeless architecture, premium materials and amenities conceived as a private club.",
      amenitiesTitle: "Amenities and services",
      techTitle: "Technology and security",
    },
    location: {
      title: "Location",
      lead: "On the beachfront avenue of Jardim Oceania, João Pessoa's most sought-after residential district, next to Manaíra and MAG Shopping.",
      points: [
        ["Market", "The Northeast led growth in Brazil's luxury residential sales in 2025, up 64.5%."],
        ["Access", "João Pessoa International Airport is about 25 minutes away. International connections via Recife, about 2 hours."],
        ["Investment in the city", "Aston Martin, Pininfarina and Vila Galé have announced projects in João Pessoa."],
      ],
    },
    residency: {
      title: "Eligible for residency by investment",
      lead: "Normative Resolution CNIg 36/2018 grants residency to foreign nationals investing from R$700,000 in urban real estate in the Northeast. Every available residence meets the threshold, including off-plan.",
    },
    contact: {
      title: "Investor relations",
      lead: "Request the full price list, floor plans and a payment schedule in EUR or USD. We respond within one business day, in your language.",
    },
    chat: {
      open: "Concierge",
      hello: "Welcome to CSQ Vila do Mar. I can help with availability, pricing in EUR or USD, payment terms and the residency-by-investment process. How may I assist you?",
    },
  },
  es: {
    meta: {
      title: "CSQ Vila do Mar | Residencias frente al mar en João Pessoa, Brasil",
      description:
        "Desarrollo residencial frente al mar en Jardim Oceania, João Pessoa. 130 unidades de 132 a 281 m², gardens y penthouses. Elegible para la residencia por inversión inmobiliaria en Brasil (RN 36). Precios en BRL, EUR y USD.",
    },
    hero: {
      kicker: "CSQ Engenharia · João Pessoa, Brasil",
      title: "Residencias frente al mar en el Nordeste de Brasil",
      lead: "130 unidades en un terreno de casi una hectárea, con 100 metros de frente a la playa de Jardim Oceania. Entrega prevista para julio de 2031, con plan de pago directo con el desarrollador.",
      cta: "Ver disponibilidad",
      cta2: "Agendar una presentación",
    },
    explorer: {
      title: "Disponibilidad",
      lead: "Inventario actualizado por el desarrollador. Seleccione la unidad en la maqueta o en la lista para ver plano, precio y condiciones.",
    },
    project: {
      title: "Proyecto y firmas",
      lead: "Volumen en U orientado al mar, con plantas escalonadas hacia la costa. Arquitectura atemporal, materiales de alta gama y amenities concebidos como un club privado.",
      amenitiesTitle: "Amenities y servicios",
      techTitle: "Tecnología y seguridad",
    },
    location: {
      title: "Ubicación",
      lead: "Sobre la avenida costera de Jardim Oceania, el barrio residencial más valorizado de João Pessoa, junto a Manaíra y MAG Shopping.",
      points: [
        ["Mercado", "El Nordeste lideró el crecimiento de las ventas residenciales de lujo en Brasil en 2025, con un alza del 64,5%."],
        ["Accesos", "Aeropuerto Internacional de João Pessoa a unos 25 minutos. Conexiones internacionales vía Recife, a unas 2 horas."],
        ["Inversiones en la ciudad", "Aston Martin, Pininfarina y Vila Galé anunciaron proyectos en João Pessoa."],
      ],
    },
    residency: {
      title: "Elegible para la residencia por inversión",
      lead: "La Resolución Normativa CNIg 36/2018 otorga residencia al extranjero que invierte desde R$ 700.000 en inmuebles urbanos en el Nordeste. Todas las unidades disponibles cumplen el requisito, incluso en preventa.",
    },
    contact: {
      title: "Atención al inversor",
      lead: "Solicite la lista de precios, planos y una simulación de pago en EUR o USD. Respondemos en un día hábil, en su idioma.",
    },
    chat: {
      open: "Concierge",
      hello: "Bienvenido a CSQ Vila do Mar. Puedo informarle sobre disponibilidad, precios en EUR o USD, condiciones de pago y el proceso de residencia por inversión. ¿En qué puedo ayudarle?",
    },
  },
  de: {
    meta: {
      title: "CSQ Vila do Mar | Residenzen in erster Strandlinie in João Pessoa, Brasilien",
      description:
        "Wohnprojekt in erster Strandlinie in Jardim Oceania, João Pessoa. 130 Einheiten von 132 bis 281 m², Gartenwohnungen und Penthäuser. Qualifiziert für die brasilianische Aufenthaltsgenehmigung durch Immobilieninvestition (RN 36). Preise in BRL, EUR und USD.",
    },
    hero: {
      kicker: "CSQ Engenharia · João Pessoa, Brasilien",
      title: "Residenzen in erster Strandlinie im Nordosten Brasiliens",
      lead: "130 Einheiten auf einem fast einen Hektar großen Grundstück mit 100 Metern Strandfront in Jardim Oceania. Fertigstellung geplant für Juli 2031, Zahlungsplan direkt mit dem Bauträger.",
      cta: "Verfügbarkeit ansehen",
      cta2: "Präsentation vereinbaren",
    },
    explorer: {
      title: "Verfügbarkeit",
      lead: "Vom Bauträger gepflegter Bestand. Wählen Sie eine Einheit im Modell oder in der Liste für Grundriss, Preis und Konditionen.",
    },
    project: {
      title: "Architektur und Partner",
      lead: "Ein U-förmiger, zum Meer ausgerichteter Baukörper mit terrassierten Geschossen bis zur Uferlinie. Zeitlose Architektur, hochwertige Materialien und Gemeinschaftsflächen nach dem Konzept eines privaten Clubs.",
      amenitiesTitle: "Ausstattung und Services",
      techTitle: "Technologie und Sicherheit",
    },
    location: {
      title: "Lage",
      lead: "An der Strandpromenade von Jardim Oceania, dem gefragtesten Wohnviertel João Pessoas, neben Manaíra und dem MAG Shopping.",
      points: [
        ["Markt", "Der Nordosten führte 2025 das Wachstum der Luxus-Wohnimmobilienverkäufe in Brasilien an, mit einem Plus von 64,5 %."],
        ["Anbindung", "Internationaler Flughafen João Pessoa in rund 25 Minuten. Internationale Verbindungen über Recife, rund 2 Stunden."],
        ["Investitionen in der Stadt", "Aston Martin, Pininfarina und Vila Galé haben Projekte in João Pessoa angekündigt."],
      ],
    },
    residency: {
      title: "Qualifiziert für die Investorenresidenz",
      lead: "Die Normative Resolution CNIg 36/2018 gewährt Ausländern, die ab 700.000 R$ in städtische Immobilien im Nordosten investieren, eine Aufenthaltsgenehmigung. Alle verfügbaren Einheiten erfüllen diese Schwelle, auch in der Bauphase.",
    },
    contact: {
      title: "Investorenbetreuung",
      lead: "Fordern Sie Preisliste, Grundrisse und einen Zahlungsplan in EUR oder USD an. Antwort innerhalb eines Werktags, in Ihrer Sprache.",
    },
    chat: {
      open: "Concierge",
      hello: "Willkommen bei CSQ Vila do Mar. Ich informiere Sie gern über Verfügbarkeit, Preise in EUR oder USD, Zahlungskonditionen und die Aufenthaltsgenehmigung durch Investition. Wie kann ich Ihnen helfen?",
    },
  },
  fr: {
    meta: {
      title: "CSQ Vila do Mar | Résidences en front de mer à João Pessoa, Brésil",
      description:
        "Programme résidentiel en front de mer à Jardim Oceania, João Pessoa. 130 lots de 132 à 281 m², rez-de-jardin et penthouses. Éligible au titre de séjour par investissement immobilier au Brésil (RN 36). Prix en BRL, EUR et USD.",
    },
    hero: {
      kicker: "CSQ Engenharia · João Pessoa, Brésil",
      title: "Résidences en front de mer dans le Nordeste brésilien",
      lead: "130 lots sur un terrain de près d'un hectare, avec 100 mètres de façade sur la plage de Jardim Oceania. Livraison prévue en juillet 2031, avec échéancier direct auprès du promoteur.",
      cta: "Voir les disponibilités",
      cta2: "Planifier une présentation",
    },
    explorer: {
      title: "Disponibilités",
      lead: "Stock tenu à jour par le promoteur. Sélectionnez un lot sur la maquette ou dans la liste pour consulter plan, prix et conditions.",
    },
    project: {
      title: "Architecture et signatures",
      lead: "Un volume en U orienté vers l'océan, aux niveaux en terrasses jusqu'au rivage. Architecture intemporelle, matériaux haut de gamme et espaces communs pensés comme un club privé.",
      amenitiesTitle: "Prestations et services",
      techTitle: "Technologie et sécurité",
    },
    location: {
      title: "Emplacement",
      lead: "Sur l'avenue du front de mer de Jardim Oceania, le quartier résidentiel le plus recherché de João Pessoa, à proximité de Manaíra et du MAG Shopping.",
      points: [
        ["Marché", "Le Nordeste a mené la croissance des ventes résidentielles haut de gamme au Brésil en 2025, en hausse de 64,5 %."],
        ["Accès", "Aéroport international de João Pessoa à environ 25 minutes. Correspondances internationales via Recife, à environ 2 heures."],
        ["Investissements dans la ville", "Aston Martin, Pininfarina et Vila Galé ont annoncé des projets à João Pessoa."],
      ],
    },
    residency: {
      title: "Éligible à la résidence par investissement",
      lead: "La Résolution normative CNIg 36/2018 accorde un titre de séjour aux étrangers investissant à partir de 700 000 R$ dans l'immobilier urbain du Nordeste. Tous les lots disponibles atteignent ce seuil, y compris en VEFA.",
    },
    contact: {
      title: "Relations investisseurs",
      lead: "Demandez la grille de prix, les plans et un échéancier en EUR ou USD. Réponse sous un jour ouvré, dans votre langue.",
    },
    chat: {
      open: "Concierge",
      hello: "Bienvenue chez CSQ Vila do Mar. Je peux vous renseigner sur les disponibilités, les prix en EUR ou USD, les conditions de paiement et la résidence par investissement. Comment puis-je vous aider ?",
    },
  },
  it: {
    meta: {
      title: "CSQ Vila do Mar | Residenze fronte mare a João Pessoa, Brasile",
      description:
        "Sviluppo residenziale fronte mare a Jardim Oceania, João Pessoa. 130 unità da 132 a 281 m², garden e attici. Idoneo alla residenza per investimento immobiliare in Brasile (RN 36). Prezzi in BRL, EUR e USD.",
    },
    hero: {
      kicker: "CSQ Engenharia · João Pessoa, Brasile",
      title: "Residenze fronte mare nel Nordest del Brasile",
      lead: "130 unità su un lotto di quasi un ettaro, con 100 metri di fronte sulla spiaggia di Jardim Oceania. Consegna prevista a luglio 2031, con piano di pagamento diretto con lo sviluppatore.",
      cta: "Vedi disponibilità",
      cta2: "Fissa una presentazione",
    },
    explorer: {
      title: "Disponibilità",
      lead: "Inventario aggiornato dallo sviluppatore. Selezioni l'unità sul plastico o nell'elenco per planimetria, prezzo e condizioni.",
    },
    project: {
      title: "Progetto e firme",
      lead: "Un volume a U orientato verso l'oceano, con piani a terrazze fino alla linea di costa. Architettura senza tempo, materiali di pregio e spazi comuni concepiti come un club privato.",
      amenitiesTitle: "Servizi e dotazioni",
      techTitle: "Tecnologia e sicurezza",
    },
    location: {
      title: "Posizione",
      lead: "Sul lungomare di Jardim Oceania, il quartiere residenziale più richiesto di João Pessoa, accanto a Manaíra e al MAG Shopping.",
      points: [
        ["Mercato", "Il Nordest ha guidato la crescita delle vendite residenziali di lusso in Brasile nel 2025, con un aumento del 64,5%."],
        ["Accessibilità", "Aeroporto internazionale di João Pessoa a circa 25 minuti. Collegamenti internazionali via Recife, a circa 2 ore."],
        ["Investimenti in città", "Aston Martin, Pininfarina e Vila Galé hanno annunciato progetti a João Pessoa."],
      ],
    },
    residency: {
      title: "Idoneo alla residenza per investimento",
      lead: "La Risoluzione normativa CNIg 36/2018 concede la residenza agli stranieri che investono almeno 700.000 R$ in immobili urbani nel Nordest. Tutte le unità disponibili superano la soglia, anche in fase di costruzione.",
    },
    contact: {
      title: "Relazioni con gli investitori",
      lead: "Richieda listino completo, planimetrie e piano di pagamento in EUR o USD. Risposta entro un giorno lavorativo, nella sua lingua.",
    },
    chat: {
      open: "Concierge",
      hello: "Benvenuto in CSQ Vila do Mar. Posso informarla su disponibilità, prezzi in EUR o USD, condizioni di pagamento e residenza per investimento. Come posso aiutarla?",
    },
  },
};
