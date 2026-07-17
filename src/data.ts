export interface DrinkItem {
  id: string;
  name: string;
  brand: string;
  category: 'wasser' | 'bier' | 'softdrinks' | 'saft' | 'wein';
  price: number;
  pfand: number;
  size: string; // e.g. "24 x 0.33l" or "12 x 1.0l"
  description: string;
  regional: boolean;
  image: string;
}

export interface PlzArea {
  code: string;
  city: string;
  minOrder: number;
  deliveryFee: number;
  days: string[];
}

export const DELIVERY_AREAS: PlzArea[] = [
  { code: '79288', city: 'Gottenheim (Heimatort)', minOrder: 15, deliveryFee: 0, days: ['Montag', 'Mittwoch', 'Freitag'] },
  { code: '79224', city: 'Umkirch', minOrder: 15, deliveryFee: 0, days: ['Dienstag', 'Donnerstag', 'Samstag'] },
  { code: '79232', city: 'March (Hugstetten, Buchheim)', minOrder: 15, deliveryFee: 0, days: ['Montag', 'Mittwoch', 'Freitag'] },
  { code: '79268', city: 'Bötzingen', minOrder: 20, deliveryFee: 0, days: ['Dienstag', 'Donnerstag'] },
  { code: '79282', city: 'Eichstetten am Kaiserstuhl', minOrder: 20, deliveryFee: 0, days: ['Dienstag', 'Donnerstag'] },
  { code: '79100', city: 'Freiburg im Breisgau (Süd/Mitte)', minOrder: 25, deliveryFee: 2.50, days: ['Dienstag', 'Donnerstag', 'Samstag'] },
  { code: '79104', city: 'Freiburg (Herdern/Nord)', minOrder: 25, deliveryFee: 2.50, days: ['Dienstag', 'Donnerstag', 'Samstag'] },
  { code: '79110', city: 'Freiburg (West/Betzenhausen)', minOrder: 25, deliveryFee: 2.50, days: ['Dienstag', 'Donnerstag', 'Samstag'] },
  { code: '79194', city: 'Gundelfingen', minOrder: 25, deliveryFee: 2.50, days: ['Mittwoch', 'Samstag'] },
  { code: '79241', city: 'Ihringen am Kaiserstuhl', minOrder: 20, deliveryFee: 0, days: ['Montag', 'Freitag'] },
  { code: '79291', city: 'Merdingen', minOrder: 15, deliveryFee: 0, days: ['Montag', 'Mittwoch', 'Freitag'] },
];

export const BEVERAGE_ITEMS: DrinkItem[] = [
  // Wasser
  {
    id: 'w1',
    name: 'Lieler Schlossbrunnen Classic',
    brand: 'Lieler Schlossbrunnen',
    category: 'wasser',
    price: 7.49,
    pfand: 3.30,
    size: '12 x 0.7l Glas',
    description: 'Spritziges Mineralwasser aus dem Markgräflerland, reich an wertvollen Mineralien.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1608885898957-a599fb18ec3f?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'w2',
    name: 'Lieler Schlossbrunnen Medium',
    brand: 'Lieler Schlossbrunnen',
    category: 'wasser',
    price: 7.49,
    pfand: 3.30,
    size: '12 x 0.7l Glas',
    description: 'Feinperliges, sanftes Mineralwasser von der staatlich anerkannten Heilquelle Liel.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'w3',
    name: 'Bad Dürrheimer Classic',
    brand: 'Bad Dürrheimer',
    category: 'wasser',
    price: 8.29,
    pfand: 3.30,
    size: '12 x 0.75l Glas',
    description: 'Erstklassiges Mineralwasser aus dem Schwarzwald, streng kontrolliert und natriumarm.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1560023907-5f339617ea30?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'w4',
    name: 'Bad Dürrheimer Naturell (Still)',
    brand: 'Bad Dürrheimer',
    category: 'wasser',
    price: 8.29,
    pfand: 3.30,
    size: '12 x 0.75l Glas',
    description: 'Stilles Premium-Mineralwasser aus den geschützten Tiefen des Südschwarzwaldes.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1550507992-eb63ffee0847?auto=format&fit=crop&q=80&w=400',
  },

  // Bier
  {
    id: 'b1',
    name: 'Rothaus Tannenzäpfle',
    brand: 'Rothaus',
    category: 'bier',
    price: 18.49,
    pfand: 3.10,
    size: '24 x 0.33l Glas',
    description: 'Das legendäre Pils aus der Badischen Staatsbrauerei Rothaus im Schwarzwald. Feinherb und aromatisch.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'b2',
    name: 'Freiburger Pilsner',
    brand: 'Ganter',
    category: 'bier',
    price: 16.99,
    pfand: 3.10,
    size: '20 x 0.5l Glas',
    description: 'Frisch gehopftes, süffiges Pilsener aus der Freiburger Traditionsbrauerei Ganter.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1566633806327-68e152aaf26d?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'b3',
    name: 'Ganter Badisch Hell',
    brand: 'Ganter',
    category: 'bier',
    price: 16.49,
    pfand: 3.10,
    size: '20 x 0.5l Glas',
    description: 'Mild-malziges, wunderbar süffiges helles Exportbier nach traditioneller badischer Brauweise.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1532634922-8fe0b757fb13?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'b4',
    name: 'Waldhaus Diplom-Pils',
    brand: 'Waldhaus',
    category: 'bier',
    price: 19.99,
    pfand: 3.10,
    size: '24 x 0.33l Glas',
    description: 'Ausgezeichnetes Premium-Pils aus der Privatbrauerei Waldhaus im Südschwarzwald. Besonders hopfenaromatisch.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1600788886242-5c96aabe3757?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'b5',
    name: 'Waldhaus Ohne Filter (Naturtrüb)',
    brand: 'Waldhaus',
    category: 'bier',
    price: 19.49,
    pfand: 3.10,
    size: '24 x 0.33l Glas',
    description: 'Naturtrübes Kellerbier mit vollmundigem, weichem Geschmack und feiner Hefe.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1571613316887-6f8d5cbf7ef7?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'b6',
    name: 'Rothaus Alkoholfrei Tannenzäpfle',
    brand: 'Rothaus',
    category: 'bier',
    price: 18.49,
    pfand: 3.10,
    size: '24 x 0.33l Glas',
    description: 'Das alkoholfreie Pilsner mit dem vollen Geschmack des echten Tannenzäpfles.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=400',
  },

  // Softdrinks
  {
    id: 's1',
    name: 'Lieler Apfelschorle',
    brand: 'Lieler Schlossbrunnen',
    category: 'softdrinks',
    price: 9.49,
    pfand: 3.30,
    size: '12 x 0.7l Glas',
    description: 'Fruchtige Schorle aus direkt gepresstem badischen Apfelsaft und Lieler Schlossbrunnen Mineralwasser.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 's2',
    name: 'Fritz-Kola Original',
    brand: 'Fritz-Kola',
    category: 'softdrinks',
    price: 21.49,
    pfand: 3.42,
    size: '24 x 0.33l Glas',
    description: 'Viel Koffein, wenig Süße, mit einem Hauch Zitrone. Der Klassiker unter den Premium-Kolas.',
    regional: false,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 's3',
    name: 'Fritz-Limo Zitronenlimonade',
    brand: 'Fritz-Kola',
    category: 'softdrinks',
    price: 20.99,
    pfand: 3.42,
    size: '24 x 0.33l Glas',
    description: 'Super erfrischende Zitronenlimo mit echtem Fruchtsaft und wenig Zucker.',
    regional: false,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 's4',
    name: 'Schwarzwald Sprudel Zitrone',
    brand: 'Schwarzwald Sprudel',
    category: 'softdrinks',
    price: 7.99,
    pfand: 3.30,
    size: '12 x 0.7l Glas',
    description: 'Spritzig-fruchtige Zitronenlimonade auf Basis von reinem Schwarzwaldwasser.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 's5',
    name: 'Coca-Cola Classic',
    brand: 'Coca-Cola',
    category: 'softdrinks',
    price: 19.99,
    pfand: 3.42,
    size: '24 x 0.33l Glas',
    description: 'Das weltbekannte Original für den eisgekühlten Erfrischungsmoment.',
    regional: false,
    image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&q=80&w=400',
  },

  // Säfte
  {
    id: 'j1',
    name: 'Burkhardt Apfelsaft (Naturtrüb)',
    brand: 'Burkhardt Säfte',
    category: 'saft',
    price: 11.99,
    pfand: 2.40,
    size: '6 x 1.0l Glas',
    description: '100% Direktsaft aus erntefrischen regionalen Äpfeln. Fruchtig, naturbelassen und voll im Geschmack.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'j2',
    name: 'Burkhardt Orangensaft',
    brand: 'Burkhardt Säfte',
    category: 'saft',
    price: 13.99,
    pfand: 2.40,
    size: '6 x 1.0l Glas',
    description: '100% Fruchtgehalt aus sonnengereiften Orangen für den perfekten Frühstücksgenuss.',
    regional: false,
    image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'j3',
    name: 'Burkhardt Johannisbeernektar',
    brand: 'Burkhardt Säfte',
    category: 'saft',
    price: 12.99,
    pfand: 2.40,
    size: '6 x 1.0l Glas',
    description: 'Intensiv-fruchtiger Nektar aus tiefschwarzen Johannisbeeren, ideal für spritzige Saftschorlen.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1589733901241-5e53429e14a2?auto=format&fit=crop&q=80&w=400',
  },

  // Wein
  {
    id: 'v1',
    name: 'Ihringer Grauburgunder Kabinett',
    brand: 'Kaiserstuhl Weine',
    category: 'wein',
    price: 8.99,
    pfand: 0.00,
    size: '1 x 0.75l Flasche',
    description: 'Ein fruchtig-eleganter Weißwein vom Kaiserstuhl mit feinen Aromen von reifer Birne und Mandeln.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'v2',
    name: 'Bötzinger Spätburgunder Rotwein',
    brand: 'Kaiserstuhl Weine',
    category: 'wein',
    price: 9.49,
    pfand: 0.00,
    size: '1 x 0.75l Flasche',
    description: 'Rubinroter, samtiger Spätburgunder mit dem typischen Duft nach reifen Kirschen und dunklen Waldbeeren.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'v3',
    name: 'Ihringer Gutedel Trocken',
    brand: 'Kaiserstuhl Weine',
    category: 'wein',
    price: 5.99,
    pfand: 0.00,
    size: '1 x 1.0l Flasche',
    description: 'Der badische Klassiker schlechthin: Leicht, unkompliziert, süffig und spritzig - der perfekte Zechwein.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1569919650476-f54121004d37?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'v4',
    name: 'Geldermann Brut (Badischer Sekt)',
    brand: 'Geldermann',
    category: 'wein',
    price: 12.99,
    pfand: 0.00,
    size: '1 x 0.75l Flasche',
    description: 'Premium-Sekt aus der Traditionskellerei Breisach am Rhein, im klassischen Flaschengärverfahren gereift.',
    regional: true,
    image: 'https://images.unsplash.com/photo-1594460754707-a4b904d1d73c?auto=format&fit=crop&q=80&w=400',
  },
];

export interface Milestone {
  year: string;
  title: string;
  description: string;
}

export const TIMELINE_MILESTONES: Milestone[] = [
  {
    year: '1994',
    title: 'Die Gründung',
    description: 'Tina Strecker gründet Tina\'s Getränkeservice in Gottenheim mit einem einzigen Lieferwagen und der klaren Vision, Familien und Betriebe komfortabel und verlässlich zu beliefern.',
  },
  {
    year: '2002',
    title: 'Partnerschaft mit Lieler & Rothaus',
    description: 'Aufnahme von exklusiven regionalen Mineralwässern und den weltbekannten Bierspezialitäten aus dem Schwarzwald. Die regionale Verankerung wird zum festen Kern.',
  },
  {
    year: '2011',
    title: 'Der Familienbetrieb wächst',
    description: 'Die nächste Generation steigt in den Betrieb ein. Neue, digitalisierte Tourenplanung und die Vergrößerung der Transporter-Flotte sorgen für noch schnellere Lieferungen.',
  },
  {
    year: '2018',
    title: 'Kaiserstühler Wein-Spezial',
    description: 'Einführung einer handverlesenen Auswahl an Spitzenweinen direkt vom Kaiserstuhl. Frisch vom Winzer in den Keller unserer Kunden geliefert.',
  },
  {
    year: 'Heute',
    title: 'Ihr verlässlicher Partner',
    description: 'Mit über 30 Jahren Erfahrung beliefern wir hunderte Privathaushalte, Kanzleien, Büros und Events in Gottenheim, Freiburg und der gesamten Region.',
  },
];
