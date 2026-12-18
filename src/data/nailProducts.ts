export const nailSalonUrl = "https://www.amazon.com/shop/profile/amzn1.account.AE2OHCTPJ2UF3PZJXZERPDTGRJJQ";

export type NailCollectionId = "beginner" | "art" | "gel" | "supplies";

interface NailProduct {
  readonly brand: string;
  readonly title: string;
  readonly asin: string;
}

interface NailCollection {
  readonly id: NailCollectionId;
  readonly title: string;
  readonly description: string;
  readonly products: readonly NailProduct[];
}

export const nailCollections: readonly NailCollection[] = [
  {
    id: "beginner",
    title: "Getting started",
    description: "Files, base coats, and everyday nail care.",
    products: [
      { brand: "Gold Bond", title: "Healing Hand Cream with Aloe (3 oz)", asin: "B00A8S6HM4" },
      { brand: "Bliss Kiss", title: "Simply Pure Cuticle Oil Pen – Vanilla (2 ml)", asin: "B01J6J9D9O" },
      { brand: "BEAUTY SECRETS", title: "Nail Polish Thinner (4 fl oz)", asin: "B004F82HB8" },
      { brand: "Sally Hansen", title: "Instant Cuticle Remover", asin: "B0046MK34G" },
      { brand: "FERYES", title: "2-in-1 Stainless Steel Cuticle Pusher & Fork", asin: "B0C7GSFXGR" },
      { brand: "IVON", title: "Rubber-Tip Cuticle Pushers (3-pack)", asin: "B08CZ4QRYW" },
      { brand: "JASSINS", title: "Nail Art Clean-Up Brushes (3 pcs)", asin: "B0CDC4TZ92" },
      { brand: "GELLEN", title: "Non-Acetone Polish Remover & Wipes – Jasmine", asin: "B0GC34765Q" },
      { brand: "Pronto", title: "100% Acetone Polish Remover (8 fl oz)", asin: "B07TLZDSWR" },
      { brand: "Diodiva", title: "Glass Nail Files with Cases (3-pack)", asin: "B08P213B32" },
      { brand: "Seche", title: "Seche Clear Base Coat (0.5 fl oz)", asin: "B001FZ1ASU" },
      { brand: "Seche", title: "Seche Vite Dry Fast Top Coat (0.5 fl oz)", asin: "B00150LT40" },
    ],
  },
  {
    id: "art",
    title: "Nail art",
    description: "Seasonal stickers and finishing touches.",
    products: [
      { brand: "SOFTSOUL", title: "Snowflake Nail Stickers – White & Silver", asin: "B0DJQGC34H" },
      { brand: "SOFTSOUL", title: "Pink Christmas Nail Stickers", asin: "B0DJQDV5FY" },
      { brand: "SOFTSOUL", title: "Autumn Maple Leaf Nail Stickers", asin: "B0FK432VSG" },
      { brand: "SOFTSOUL", title: "Glow-in-the-Dark Halloween Nail Stickers", asin: "B0FK44Z42F" },
      { brand: "WBRRFJJ", title: "Valentine’s Rose Gold & Pink Nail Stickers", asin: "B0DQ1H9SLQ" },
      { brand: "SOFTSOUL", title: "Retro Rose Nail Stickers", asin: "B0DJQDPSG8" },
    ],
  },
  {
    id: "gel",
    title: "Gel & builder gel",
    description: "Builder gels, coats, lamps, and prep tools.",
    products: [
      { brand: "AHIER", title: "Self-Adhesive Nail Extension Forms (200 pcs)", asin: "B07Q7ZV766" },
      { brand: "BRAVIKERLY", title: "Brush Washing Cup with Mesh & Lid", asin: "B0DSWCZNBD" },
      { brand: "ANGNYA", title: "Fluffy Nail Dust Brush with Case", asin: "B0C9C245NH" },
      { brand: "JelloJello", title: "Peel-Off Base Gel & OneKill Remover Set", asin: "B0BJP9KWRR" },
      { brand: "beetles Gel Polish", title: "8-in-1 Builder Gel – Starlit Nude", asin: "B0CKQHWBJV" },
      { brand: "beetles Gel Polish", title: "8-in-1 Pink Builder Gel (15 ml)", asin: "B09VP2LJVD" },
      { brand: "Gelish", title: "MINI pH Bond Dehydrator & Prep Primer", asin: "B0861RZJLB" },
      { brand: "MelodySusie", title: "SC330G 30,000 RPM Nail Drill", asin: "B0DR8877KZ" },
      { brand: "MelodySusie", title: "SPro Classic Nail Dust Collector", asin: "B08G4MKC2G" },
      { brand: "MelodySusie", title: "SC300F Drill & HProA Dust Collector Kit", asin: "B0HJ8NMPH7" },
      { brand: "MelodySusie", title: "P-Plus30F 36W UV/LED Nail Lamp", asin: "B0DHRYH55P" },
      { brand: "Born Pretty", title: "Gloss Base & No-Wipe Top Gel Coat Set", asin: "B09CTHHT8F" },
      { brand: "CANVALITE", title: "100/180 Grit Nail Files (10 pcs)", asin: "B07R8XRPBT" },
      { brand: "IBD", title: "Hard Gel LED/UV Builder – Pink II (0.5 oz)", asin: "B00FO8Y4VY" },
      { brand: "Amazon Basics", title: "70% Ethyl Rubbing Alcohol (16 fl oz)", asin: "B07RB7XYQ1" },
    ],
  },
  {
    id: "supplies",
    title: "Tools & supplies",
    description: "Tips, forms, brushes, and workbench extras.",
    products: [
      { brand: "Blulu", title: "Clear Nail Display Stands (100 pcs)", asin: "B08CDPZR1V" },
      { brand: "GUXACU", title: "Press-On Nail Organizer (10 pcs)", asin: "B0BG6B6KWR" },
      { brand: "FSpronail", title: "Cat-Shaped Polish Swatch Dots (120 pcs)", asin: "B0F8H9111G" },
      { brand: "Vaseline", title: "Healthy Hands Stronger Nails Hand Cream (2-pack)", asin: "B013NCJQPG" },
      { brand: "O'Keeffe's", title: "Working Hands Hand Cream (3 oz)", asin: "B011KMZ2WW" },
      { brand: "Karroy", title: "Ombré Nail Sponges & Grabber (200 pcs)", asin: "B0F23J4HHV" },
      { brand: "MAQIHAN", title: "Pink Lint-Free Nail Wipes (600 pcs)", asin: "B0CGXF3DY3" },
      { brand: "Patelai", title: "Pastel Cleaning Brushes (12 pcs)", asin: "B0GT56CCZT" },
      { brand: "Makartt", title: "Fine Ball-Shaped Cuticle Drill Bit", asin: "B0FVXKDRZV" },
      { brand: "COKSDUPID", title: "Square Sandwich Dual Forms (280 pcs)", asin: "B0HHJ6Y7KQ" },
      { brand: "COKSDUPID", title: "Almond Sandwich Dual Forms (280 pcs)", asin: "B0HHHX52YQ" },
      { brand: "YOKE FELLOW", title: "Sandwich Dual Forms – Medium Stiletto (240 pcs)", asin: "B0H9RHPNS3" },
      { brand: "YOKE FELLOW", title: "Pureform Poly Nail Gel – PF13 Rosy Mist (50 g)", asin: "B0GX14YZPC" },
      { brand: "Makartt", title: "Poly Nail Gel – Light Nude Pink (50 ml)", asin: "B0C9CMY45Y" },
      { brand: "JEONEKID", title: "Dual-Ended Brush & Spatula Set (2 pcs)", asin: "B0F63Q376J" },
      { brand: "Orly", title: "Gel FX Primer (0.3 fl oz)", asin: "B005P3D6U8" },
      { brand: "UNA GELLA", title: "Solid Gel Nail Glue (25 g)", asin: "B0GVCRB9YX" },
      { brand: "beetles Gel Polish", title: "Glitter Gel Top Coat – Starry Night", asin: "B0GQYXVM41" },
      { brand: "beetles Gel Polish", title: "Reflective Silver Glitter Gel Top Coat", asin: "B0C5W4GRP4" },
      { brand: "MelodySusie", title: "Nail Drill Bit Set (7 pcs)", asin: "B07SNTBX9Q" },
      { brand: "RIYUEXING", title: "Flat & Angled Clean-Up Brushes (2 pcs)", asin: "B0DGQB4R1R" },
      { brand: "cgllwnmix", title: "Double-Pointed Cotton Swabs (300 pcs)", asin: "B0GZ4YY5QM" },
      { brand: "Makartt", title: "Magnetic Nail Stand with Tape", asin: "B0C1YYBYHS" },
      { brand: "Quaferen", title: "Clear Short Stiletto Half-Cover Tips (600 pcs)", asin: "B0BWQLV7DG" },
      { brand: "MelodySusie", title: "P-ART01R Handheld UV Lamp & Stand", asin: "B0DNJV2Y1M" },
      { brand: "UNA GELLA", title: "Short Coffin Full-Cover Tips (504 pcs)", asin: "B0B856TJR6" },
      { brand: "UNA GELLA", title: "Short Almond Full-Cover Tips (504 pcs)", asin: "B0B6CLFY48" },
      { brand: "UNA GELLA", title: "Short Oval Almond Full-Cover Tips (504 pcs)", asin: "B0B6CK5H92" },
      { brand: "UNA GELLA", title: "Extra-Short Coffin Full-Cover Tips (504 pcs)", asin: "B0B853PJWG" },
      { brand: "UNA GELLA", title: "Extra-Short Almond Half-Cover Tips (504 pcs)", asin: "B0CGDSHKLY" },
      { brand: "UNA GELLA", title: "Short Coffin Half-Cover Tips (504 pcs)", asin: "B0CGDTBWV2" },
    ],
  },
];
