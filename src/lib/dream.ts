/** Immersive "pé na areia" opening and signed interiors, in every locale. */
import type { Locale } from "./i18n";

type Slide = [string, string];
export interface Dream {
  kicker: string;
  title: string;
  lead: string;
  slides: Slide[]; // mar-fachada, piscina-borda, jardim-praia, cabanas-piscina, fachada-noite
  interiorsTitle: string;
  interiorsLead: string;
  rooms: string[]; // lobby, lounge, salao-festas, bar, academia, pergola
}

export const dream: Record<Locale, Dream> = {
  pt: {
    kicker: "Pé na areia",
    title: "Onde a cidade termina e o Atlântico começa",
    lead: "100 metros de frente para uma das praias mais bonitas do Nordeste, em quase um hectare de terreno. Escala, localização e luxo numa combinação que se tornou rara em João Pessoa.",
    slides: [
      ["O mar como vista permanente", "Água morna e transparente o ano inteiro, logo à frente de casa."],
      ["Piscina de borda com o oceano ao fundo", "Deck, raia e espreguiçadeiras voltados para o mar."],
      ["Um jardim que se abre para a praia", "Paisagismo do Estúdio Lago entre os blocos, conduzindo o olhar até a areia."],
      ["Um resort só para moradores", "Cabanas, spa e lounges à sombra dos coqueiros."],
      ["Ao entardecer, outra paisagem", "Iluminação cênica na fachada e no calçadão da orla."],
    ],
    interiorsTitle: "Interiores assinados",
    interiorsLead: "Áreas comuns com projeto de interiores de Priscilla Matos: madeira, pedra natural e luz quente.",
    rooms: ["Lobby", "Lounge", "Salão de festas", "Bar", "Academia", "Pérgola"],
  },
  en: {
    kicker: "On the sand",
    title: "Where the city ends and the Atlantic begins",
    lead: "100 metres of frontage on one of the most beautiful beaches in Brazil's Northeast, on a site of nearly one hectare. Scale, location and luxury in a combination that has become rare in João Pessoa.",
    slides: [
      ["The ocean as a permanent view", "Warm, clear water all year round, right in front of home."],
      ["An edge pool with the ocean beyond", "Deck, lap lane and loungers facing the sea."],
      ["A garden that opens onto the beach", "Landscaping by Estúdio Lago between the wings, drawing the eye to the sand."],
      ["A resort for residents only", "Cabanas, spa and lounges in the shade of coconut palms."],
      ["At dusk, another landscape", "Scenic lighting on the façade and the beachfront promenade."],
    ],
    interiorsTitle: "Signature interiors",
    interiorsLead: "Common areas designed by interior architect Priscilla Matos: wood, natural stone and warm light.",
    rooms: ["Lobby", "Lounge", "Event hall", "Bar", "Fitness centre", "Pergola"],
  },
  es: {
    kicker: "Pie en la arena",
    title: "Donde termina la ciudad y empieza el Atlántico",
    lead: "100 metros de frente a una de las playas más bellas del Nordeste brasileño, en casi una hectárea de terreno. Escala, ubicación y lujo en una combinación que se ha vuelto escasa en João Pessoa.",
    slides: [
      ["El mar como vista permanente", "Agua cálida y transparente todo el año, justo frente a casa."],
      ["Piscina de borde con el océano al fondo", "Deck, carril de nado y camastros frente al mar."],
      ["Un jardín que se abre a la playa", "Paisajismo de Estúdio Lago entre los bloques, que guía la mirada hasta la arena."],
      ["Un resort solo para residentes", "Cabañas, spa y lounges a la sombra de los cocoteros."],
      ["Al atardecer, otro paisaje", "Iluminación escénica en la fachada y en el paseo costero."],
    ],
    interiorsTitle: "Interiores de autor",
    interiorsLead: "Áreas comunes con interiorismo de Priscilla Matos: madera, piedra natural y luz cálida.",
    rooms: ["Lobby", "Lounge", "Salón de eventos", "Bar", "Gimnasio", "Pérgola"],
  },
  de: {
    kicker: "Füße im Sand",
    title: "Wo die Stadt endet und der Atlantik beginnt",
    lead: "100 Meter Front an einem der schönsten Strände im Nordosten Brasiliens, auf fast einem Hektar Grundstück. Größe, Lage und Luxus in einer Kombination, die in João Pessoa selten geworden ist.",
    slides: [
      ["Das Meer als ständiger Ausblick", "Warmes, klares Wasser das ganze Jahr, direkt vor der Haustür."],
      ["Randloser Pool mit Blick auf den Ozean", "Deck, Schwimmbahn und Liegen mit Blick aufs Meer."],
      ["Ein Garten, der sich zum Strand öffnet", "Landschaftsarchitektur von Estúdio Lago zwischen den Flügeln, die den Blick zum Sand führt."],
      ["Ein Resort nur für Bewohner", "Cabanas, Spa und Lounges im Schatten der Kokospalmen."],
      ["In der Dämmerung eine andere Landschaft", "Szenische Beleuchtung an Fassade und Strandpromenade."],
    ],
    interiorsTitle: "Signierte Interieurs",
    interiorsLead: "Gemeinschaftsflächen im Interior Design von Priscilla Matos: Holz, Naturstein und warmes Licht.",
    rooms: ["Lobby", "Lounge", "Festsaal", "Bar", "Fitnessbereich", "Pergola"],
  },
  fr: {
    kicker: "Pieds dans le sable",
    title: "Là où la ville s'arrête et où l'Atlantique commence",
    lead: "100 mètres de façade sur l'une des plus belles plages du Nordeste brésilien, sur un terrain de près d'un hectare. Échelle, emplacement et luxe, une combinaison devenue rare à João Pessoa.",
    slides: [
      ["L'océan pour horizon permanent", "Une eau chaude et transparente toute l'année, juste devant chez vous."],
      ["Une piscine à débordement face à l'océan", "Deck, couloir de nage et transats tournés vers la mer."],
      ["Un jardin qui s'ouvre sur la plage", "Paysagisme signé Estúdio Lago entre les ailes, qui guide le regard jusqu'au sable."],
      ["Un resort réservé aux résidents", "Cabanes, spa et salons à l'ombre des cocotiers."],
      ["Au crépuscule, un autre paysage", "Éclairage scénographique de la façade et de la promenade du bord de mer."],
    ],
    interiorsTitle: "Intérieurs signés",
    interiorsLead: "Espaces communs conçus par l'architecte d'intérieur Priscilla Matos : bois, pierre naturelle et lumière chaude.",
    rooms: ["Lobby", "Salon", "Salle de réception", "Bar", "Salle de sport", "Pergola"],
  },
  it: {
    kicker: "Piedi nella sabbia",
    title: "Dove finisce la città e comincia l'Atlantico",
    lead: "100 metri di fronte su una delle spiagge più belle del Nordest brasiliano, su un lotto di quasi un ettaro. Dimensione, posizione e lusso in una combinazione diventata rara a João Pessoa.",
    slides: [
      ["Il mare come vista permanente", "Acqua calda e trasparente tutto l'anno, proprio davanti a casa."],
      ["Piscina a sfioro con l'oceano sullo sfondo", "Deck, corsia di nuoto e lettini rivolti al mare."],
      ["Un giardino che si apre sulla spiaggia", "Paesaggismo di Estúdio Lago tra i blocchi, che accompagna lo sguardo fino alla sabbia."],
      ["Un resort riservato ai residenti", "Cabanas, spa e lounge all'ombra delle palme da cocco."],
      ["Al tramonto, un altro paesaggio", "Illuminazione scenografica sulla facciata e sul lungomare."],
    ],
    interiorsTitle: "Interni d'autore",
    interiorsLead: "Spazi comuni con progetto d'interni di Priscilla Matos: legno, pietra naturale e luce calda.",
    rooms: ["Lobby", "Lounge", "Sala eventi", "Bar", "Palestra", "Pergolato"],
  },
};
