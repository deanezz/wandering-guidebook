export type CityResearchItem = {
  name: string;
  category: 'stay' | 'restaurant' | 'activity' | 'nightlife' | 'gem' | 'trap' | 'transport';
  group: string;
  area?: string;
  summary: string;
  source: string;
};
export type CityResearch = {
  country: string;
  city: string;
  slug: string;
  overview: string;
  items: CityResearchItem[];
  sources: { label: string; url: string }[];
};

// City-by-city editorial research. Every named venue links to its research source;
// prices, ratings and opening hours are deliberately omitted because they change.
export const CITY_RESEARCH: CityResearch[] = [
  {
    country: 'Portugal', city: 'Lisbon', slug: 'lisbon',
    overview: 'Lisbon works best when planned by neighbourhood: Baixa and Chiado for central sightseeing, Alfama for historic lanes and fado, Bairro Alto and Cais do Sodré for evenings, and Belém for major monuments. The hills make footwear and transit planning matter.',
    sources: [
      { label: 'Visit Lisboa – city and neighbourhood guide', url: 'https://www.visitlisboa.com/en/regions/lisboa-centro' },
      { label: 'Visit Portugal – Lisbon nightlife', url: 'https://www.visitportugal.com/en/content/nightlife-lisbon-and-porto' },
      { label: 'Time Out – Lisbon restaurants (2026)', url: 'https://www.timeout.com/lisbon/restaurants/the-best-lisbon-restaurants' },
    ],
    items: [
      { name: 'Lux Frágil', category: 'nightlife', group: 'Best clubs', area: 'Santa Apolónia', summary: 'Long-running electronic music club highlighted by Portugal’s tourism board. Check the current programme and door policy before going.', source: 'https://www.visitportugal.com/en/content/nightlife-lisbon-and-porto' },
      { name: 'MAIN', category: 'nightlife', group: 'Best clubs', area: 'Avenida 24 de Julho', summary: 'Large multi-room nightlife venue noted in the official tourism board’s Lisbon nightlife guide; verify current events.', source: 'https://www.visitportugal.com/en/content/nightlife-lisbon-and-porto' },
      { name: 'Clube da Esquina', category: 'nightlife', group: 'Bars & live music', area: 'Bairro Alto', summary: 'Small, well-known Bairro Alto bar mentioned in the official nightlife guide.', source: 'https://www.visitportugal.com/en/content/nightlife-lisbon-and-porto' },
      { name: 'Belcanto', category: 'restaurant', group: 'Fine dining', area: 'Chiado', summary: 'José Avillez’s celebrated tasting-menu restaurant; book ahead and consult the current menu.', source: 'https://www.timeout.com/lisbon/restaurants/the-best-lisbon-restaurants' },
      { name: 'O Velho Eurico', category: 'restaurant', group: 'Traditional Portuguese', area: 'Mouraria / São Cristóvão', summary: 'Lively tavern serving traditional Portuguese cooking and shareable plates.', source: 'https://www.timeout.com/lisbon/restaurants/the-best-lisbon-restaurants' },
      { name: 'Cervejaria Ramiro', category: 'restaurant', group: 'Seafood', area: 'Intendente', summary: 'Iconic seafood house; expect demand at busy times and check current reservation arrangements.', source: 'https://www.timeout.com/lisbon/restaurants/the-best-lisbon-restaurants' },
      { name: 'Arkhe', category: 'restaurant', group: 'Vegetarian & vegan', area: 'Príncipe Real', summary: 'Vegetarian fine-dining restaurant with seasonal tasting menus.', source: 'https://www.timeout.com/lisbon/restaurants/the-best-lisbon-restaurants' },
      { name: 'Belém riverside and monument quarter', category: 'activity', group: 'Museums & cultural experiences', area: 'Belém', summary: 'Plan the riverside monuments and museums as a separate half-day from the historic centre; check official ticket and access information.', source: 'https://www.visitportugal.com/en/destinos/lisboa/73775' },
      { name: 'Alfama and Castelo viewpoints', category: 'gem', group: 'Viewpoints & neighbourhoods', area: 'Alfama', summary: 'Explore the historic lanes and public viewpoints on foot; allow extra time for steep streets.', source: 'https://www.visitportugal.com/en/destinos/lisboa/73775' },
      { name: 'Cais do Sodré and Bairro Alto', category: 'gem', group: 'Neighbourhoods', area: 'Central Lisbon', summary: 'Useful evening districts with different atmospheres; choose the one that fits your music and bar preferences.', source: 'https://www.visitportugal.com/en/content/nightlife-lisbon-and-porto' },
      { name: 'Hill and pavement planning', category: 'trap', group: 'Common travel mistakes', area: 'Across the city', summary: 'Do not underestimate steep streets and polished calçada pavements. Group sights by area and wear shoes with grip.', source: 'https://www.visitlisboa.com/en/regions/lisboa-centro' },
      { name: 'Metro, tram and urban rail', category: 'transport', group: 'Public transport', area: 'City-wide', summary: 'Use the official transit network for cross-city journeys and check service changes and ticket rules before travel.', source: 'https://www.metrolisboa.pt/en/' },
    ],
  },
  {
    country: 'Portugal', city: 'Porto', slug: 'porto',
    overview: 'Porto is compact in its historic core but steep, with the Douro dividing the city from Vila Nova de Gaia. Baixa is the main nightlife zone; Ribeira is scenic; Foz and Matosinhos suit coastal outings. Keep Gaia and Matosinhos in mind when comparing venues.',
    sources: [
      { label: 'Visit Portugal – Porto nightlife', url: 'https://www.visitportugal.com/en/content/nightlife-lisbon-and-porto' },
      { label: 'Time Out – Porto restaurants (2026)', url: 'https://www.timeout.com/porto/restaurants/the-best-porto-restaurants' },
      { label: 'Metro do Porto', url: 'https://www.metrodoporto.pt/' },
    ],
    items: [
      { name: 'Plano B', category: 'nightlife', group: 'Best clubs', area: 'Baixa / Rua Cândido dos Reis', summary: 'Multi-room club and nightlife institution featured in current city nightlife coverage.', source: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { name: 'Maus Hábitos', category: 'nightlife', group: 'Clubs & culture', area: 'Rua de Passos Manuel', summary: 'Cultural venue and clubbing institution with an eclectic programme; check event listings.', source: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { name: 'Indústria', category: 'nightlife', group: 'Best clubs', area: 'Foz do Douro', summary: 'Long-running dance club by the Atlantic waterfront, listed in Portugal’s tourism nightlife guide.', source: 'https://www.visitportugal.com/en/content/nightlife-lisbon-and-porto' },
      { name: 'Cibû', category: 'restaurant', group: 'Traditional Portuguese', area: 'Porto', summary: 'Traditional Portuguese cooking highlighted in Time Out’s 2026 Porto restaurant guide.', source: 'https://www.timeout.com/porto/restaurants/the-best-porto-restaurants' },
      { name: 'O Gaveto', category: 'restaurant', group: 'Seafood', area: 'Matosinhos', summary: 'Seafood restaurant identified in Time Out’s Porto dining guide; it is outside central Porto.', source: 'https://www.timeout.com/porto/restaurants/the-best-porto-restaurants' },
      { name: 'Francesinha Café', category: 'restaurant', group: 'Local specialities', area: 'Porto', summary: 'Named by Time Out as a leading francesinha option; check current menu and location.', source: 'https://www.timeout.com/porto/restaurants/the-best-porto-restaurants' },
      { name: 'Apego', category: 'restaurant', group: 'Tasting menus', area: 'Rua de Santa Catarina', summary: 'Seasonal Portuguese-French tasting-menu restaurant highlighted by local editors.', source: 'https://www.timeout.com/porto/restaurants/the-best-porto-restaurants' },
      { name: 'Casa de Chá da Boa Nova', category: 'restaurant', group: 'Fine dining & sea views', area: 'Leça da Palmeira', summary: 'Michelin-starred restaurant on the rocks by the sea; outside central Porto, plan the transfer.', source: 'https://www.timeout.com/porto/restaurants/the-best-porto-restaurants' },
      { name: 'Ribeira waterfront', category: 'gem', group: 'Neighbourhoods & views', area: 'Douro riverfront', summary: 'Scenic riverfront area for a walk and views across to Gaia; busy at peak visitor times.', source: 'https://www.visitportugal.com/en/content/nightlife-lisbon-and-porto' },
      { name: 'Foz do Douro', category: 'activity', group: 'Coastal walks', area: 'Atlantic waterfront', summary: 'Walk the seafront where the Douro meets the Atlantic and combine it with nearby cafés.', source: 'https://www.visitportugal.com/en/content/nightlife-lisbon-and-porto' },
      { name: 'Plan Gaia and Matosinhos transfers', category: 'trap', group: 'Transport mistakes', area: 'Greater Porto', summary: 'Some well-known restaurants and clubs are outside the historic centre. Check the municipality and return transport before booking.', source: 'https://www.timeout.com/porto/restaurants/the-best-porto-restaurants' },
      { name: 'Metro do Porto', category: 'transport', group: 'Metro & bus', area: 'Porto metropolitan area', summary: 'Check the official network map, zones, fares and service notices before setting out.', source: 'https://www.metrodoporto.pt/' },
    ],
  },
  {
    country: 'Brazil', city: 'São Paulo', slug: 'sao-paulo',
    overview: 'São Paulo is a huge, neighbourhood-led city. Build days around one or two districts rather than crossing town repeatedly. Pinheiros and Vila Madalena are strong for food and bars; Avenida Paulista and Centro concentrate major cultural stops.',
    sources: [
      { label: 'Time Out – São Paulo nightlife 2026', url: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { label: 'Lonely Planet – São Paulo food, culture and nightlife', url: 'https://www.lonelyplanet.com/articles/top-things-to-do-in-sao-paulo' },
      { label: 'São Paulo State tourism – city guide', url: 'https://plataforma.turismo.sp.gov.br/publico/include/download.php?file=1703' },
    ],
    items: [
      { name: 'Matiz', category: 'nightlife', group: 'Listening bars & rooftops', area: 'Central São Paulo', summary: 'Vinyl listening bar and rooftop venue noted in Time Out’s 2026 nightlife city guide.', source: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { name: 'Ephigenia', category: 'nightlife', group: 'Clubs & rooftops', area: 'São Paulo', summary: 'Two-floor rooftop venue with dance floors and vinyl sessions, highlighted by Time Out.', source: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { name: 'Tokyo', category: 'nightlife', group: 'Rooftop & karaoke', area: 'Centro', summary: 'Japanese-inspired rooftop bar with private karaoke rooms, featured by Lonely Planet and Time Out.', source: 'https://www.lonelyplanet.com/articles/top-things-to-do-in-sao-paulo' },
      { name: 'Balsa Bar', category: 'nightlife', group: 'Rooftop bars', area: 'Centro', summary: 'Rooftop bar with city views, recommended by Lonely Planet for drinks and late-night atmosphere.', source: 'https://www.lonelyplanet.com/articles/top-things-to-do-in-sao-paulo' },
      { name: 'DOM', category: 'restaurant', group: 'Fine dining', area: 'Jardins', summary: 'One of São Paulo’s internationally recognised fine-dining restaurants; check current reservations and menus.', source: 'https://www.timeout.com/travel/best-cities-2026' },
      { name: 'Tuju', category: 'restaurant', group: 'Fine dining', area: 'Jardins', summary: 'Contemporary Brazilian fine dining highlighted in Time Out’s 2026 city coverage.', source: 'https://www.timeout.com/travel/best-cities-2026' },
      { name: 'Liberdade food district', category: 'restaurant', group: 'Japanese food', area: 'Liberdade', summary: 'Explore the city’s Japanese food district for restaurants, bakeries and casual food stops.', source: 'https://www.timeout.com/travel/best-cities-2026' },
      { name: 'MASP', category: 'activity', group: 'Museums & culture', area: 'Avenida Paulista', summary: 'Major art museum and an anchor for a cultural day along Avenida Paulista.', source: 'https://plataforma.turismo.sp.gov.br/publico/include/download.php?file=1703' },
      { name: 'Pinacoteca', category: 'activity', group: 'Museums & culture', area: 'Luz', summary: 'Major art museum in the historic centre; verify exhibitions and opening arrangements.', source: 'https://plataforma.turismo.sp.gov.br/publico/include/download.php?file=1703' },
      { name: 'Vila Madalena', category: 'gem', group: 'Neighbourhoods', area: 'West zone', summary: 'Creative district known for bars, galleries and street culture; explore on foot during the day and plan evening transport.', source: 'https://www.timeout.com/travel/best-cities-2026' },
      { name: 'Plan journeys by district', category: 'trap', group: 'Common travel mistakes', area: 'City-wide', summary: 'São Paulo is sprawling and traffic can make short map distances slow. Cluster stops and check travel time at the actual departure hour.', source: 'https://plataforma.turismo.sp.gov.br/publico/include/download.php?file=1703' },
      { name: 'Metro and CPTM rail', category: 'transport', group: 'Public transport', area: 'City-wide', summary: 'Use the official metropolitan rail network information and confirm the route to your destination.', source: 'https://www.metro.sp.gov.br/' },
    ],
  },
  {
    country: 'Colombia', city: 'Medellín', slug: 'medellin',
    overview: 'Medellín’s main visitor bases include El Poblado, Provenza, Manila and Laureles. Nightlife has shifted towards Provenza and Manila as well as established areas. Use neighbourhood-based planning and check late-night transport before heading out.',
    sources: [
      { label: 'Time Out – Medellín nightlife 2026', url: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { label: 'Official Medellín tourism', url: 'https://www.medellin.travel/' },
    ],
    items: [
      { name: 'Dulcinea', category: 'nightlife', group: 'Best clubs', area: 'Medellín', summary: 'Reggaeton-focused club named in Time Out’s 2026 Medellín nightlife coverage.', source: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { name: 'Tutaina', category: 'nightlife', group: 'Best clubs', area: 'Medellín', summary: 'Club highlighted for the city’s reggaeton-led nightlife; verify current programme and location.', source: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { name: 'Medallo Club', category: 'nightlife', group: 'Best clubs', area: 'Medellín', summary: 'Newer nightlife venue cited in current city coverage; check current events before travelling.', source: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { name: 'Medussa', category: 'nightlife', group: 'Best clubs', area: 'Medellín', summary: 'Club named in Time Out’s 2026 Medellín nightlife guide.', source: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { name: 'Mad Radio', category: 'nightlife', group: 'Listening bars', area: 'El Poblado area', summary: 'Listening-bar concept mentioned in Time Out’s coverage of Medellín’s newer nightlife.', source: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { name: 'Provenza and Manila', category: 'gem', group: 'Neighbourhoods', area: 'El Poblado', summary: 'Useful districts to explore for restaurants, bars and nightlife; compare the exact street and accommodation location.', source: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { name: 'Laureles', category: 'gem', group: 'Neighbourhoods', area: 'West Medellín', summary: 'Alternative base to El Poblado with its own dining and nightlife scene.', source: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { name: 'Comuna 13 guided visit', category: 'activity', group: 'Unique local experiences', area: 'San Javier', summary: 'Choose a community-respectful local guide and avoid treating residential spaces as photo sets.', source: 'https://www.medellin.travel/' },
      { name: 'Night-time transport planning', category: 'trap', group: 'Common travel mistakes', area: 'City-wide', summary: 'Do not assume every nightlife venue is walkable from your accommodation. Arrange a reputable ride for late returns and confirm the pickup point.', source: 'https://www.medellin.travel/' },
      { name: 'Metro, cable cars and integrated transit', category: 'transport', group: 'Public transport', area: 'City-wide', summary: 'Use the official Metro system information to plan routes, transfers and service hours.', source: 'https://www.metrodemedellin.gov.co/' },
    ],
  },
  {
    country: 'Japan', city: 'Tokyo', slug: 'tokyo',
    overview: 'Tokyo is a collection of distinct districts. Choose a base near a useful rail connection, then group each day geographically. Shinjuku, Shibuya, Ueno, Ginza and Tokyo Station each offer different trade-offs for transport, dining and nightlife.',
    sources: [
      { label: 'GO TOKYO – official city guide', url: 'https://www.gotokyo.org/en/' },
      { label: 'Lonely Planet – Tokyo nightlife', url: 'https://www.lonelyplanet.com/articles/best-nightlife-cities' },
    ],
    items: [
      { name: 'Bar Benfiddich', category: 'nightlife', group: 'Cocktail bars', area: 'Shinjuku', summary: 'Intimate cocktail bar highlighted by Lonely Planet; check booking requirements and current opening information.', source: 'https://www.lonelyplanet.com/articles/best-nightlife-cities' },
      { name: 'Shinjuku live houses', category: 'nightlife', group: 'Live music', area: 'Shinjuku', summary: 'Explore the district’s basement live-music venues; line-ups and ticketing are event-specific.', source: 'https://www.lonelyplanet.com/articles/best-nightlife-cities' },
      { name: 'Kōenji live music venues', category: 'nightlife', group: 'Live music', area: 'Kōenji', summary: 'Neighbourhood known for intimate live-music venues; check individual venue schedules.', source: 'https://www.lonelyplanet.com/articles/best-nightlife-cities' },
      { name: 'Shimokitazawa live houses', category: 'nightlife', group: 'Live music', area: 'Shimokitazawa', summary: 'Alternative district with small music venues and an independent scene.', source: 'https://www.lonelyplanet.com/articles/best-nightlife-cities' },
      { name: 'Shinjuku and Shibuya food streets', category: 'restaurant', group: 'Local food & casual dining', area: 'Shinjuku / Shibuya', summary: 'Explore compact dining streets and small restaurants; check menus and queue policies at individual venues.', source: 'https://www.gotokyo.org/en/' },
      { name: 'Tsukiji Outer Market', category: 'restaurant', group: 'Markets & street food', area: 'Tsukiji', summary: 'Market area for seafood and casual food; go earlier and respect working-market etiquette.', source: 'https://www.gotokyo.org/en/' },
      { name: 'Asakusa and Sensō-ji', category: 'activity', group: 'Historic attractions', area: 'Asakusa', summary: 'Historic district and temple area; visit early for a calmer experience and check current visitor guidance.', source: 'https://www.gotokyo.org/en/' },
      { name: 'Ueno Park and museum quarter', category: 'activity', group: 'Museums & culture', area: 'Ueno', summary: 'Cluster museums and park time together; check each museum’s closure day and ticket details.', source: 'https://www.gotokyo.org/en/' },
      { name: 'Yanaka', category: 'gem', group: 'Neighbourhoods', area: 'Taitō', summary: 'A slower-paced historic neighbourhood for a walk away from the busiest commercial districts.', source: 'https://www.gotokyo.org/en/' },
      { name: 'Last-train planning', category: 'trap', group: 'Common travel mistakes', area: 'City-wide', summary: 'Do not assume trains run all night. Check the last service before a late evening and plan the return in advance.', source: 'https://www.gotokyo.org/en/' },
      { name: 'JR and Tokyo Metro', category: 'transport', group: 'Rail & metro', area: 'City-wide', summary: 'Use official route and service information; compare the exact journeys before buying a regional pass.', source: 'https://www.gotokyo.org/en/' },
    ],
  },
  {
    country: 'Thailand', city: 'Bangkok', slug: 'bangkok',
    overview: 'Plan Bangkok by district: the Old City and riverside for temples and heritage, Chinatown for evening food, and Sukhumvit and RCA for nightlife. Heat and traffic make rail-based routing and midday breaks useful.',
    sources: [
      { label: 'Time Out Bangkok – nightlife', url: 'https://www.timeout.com/bangkok/nightlife' },
      { label: 'Tourism Authority of Thailand', url: 'https://www.tourismthailand.org/' },
      { label: 'BTS Skytrain – official network', url: 'https://www.bts.co.th/eng/' },
    ],
    items: [
      { name: 'Truth or Dare', category: 'nightlife', group: 'Best clubs', area: 'Langsuan', summary: 'Bangkok club recognised in Time Out nightlife coverage. Check current events, entry requirements and operating status before going.', source: 'https://www.timeout.com/bangkok/nightlife' },
      { name: 'Bar.Yard', category: 'nightlife', group: 'Rooftop bars', area: 'Kimpton Maa-Lai Bangkok', summary: 'Rooftop bar and event venue. Confirm current programme and reservation details.', source: 'https://www.timeout.com/bangkok/nightlife' },
      { name: 'CAVO', category: 'nightlife', group: 'Dinner and DJs', area: 'Sukhumvit 49', summary: 'Dining and late-night DJ venue. Verify current schedule before planning a night around it.', source: 'https://www.timeout.com/bangkok/nightlife' },
      { name: 'Chinatown (Yaowarat)', category: 'restaurant', group: 'Street food', area: 'Samphanthawong', summary: 'A major evening food district with street stalls and casual restaurants. Check current pedestrian access and choose busy vendors.', source: 'https://www.tourismthailand.org/' },
      { name: 'Old City temple district', category: 'activity', group: 'Temples & culture', area: 'Rattanakosin', summary: 'Group major temple visits together and check official visitor rules, clothing requirements and ticket information.', source: 'https://www.tourismthailand.org/' },
      { name: 'Chinatown after dark', category: 'gem', group: 'Food neighbourhoods', area: 'Yaowarat', summary: 'Explore the lively lanes for local food and atmosphere; go with a flexible plan and check transport back.', source: 'https://www.tourismthailand.org/' },
      { name: 'Avoid cross-city backtracking', category: 'trap', group: 'Common travel mistakes', area: 'City-wide', summary: 'Traffic can make short distances slow. Group stops by district and compare rail routes before booking car transfers.', source: 'https://www.tourismthailand.org/' },
      { name: 'BTS Skytrain', category: 'transport', group: 'Metro & rail', area: 'City-wide', summary: 'Use the official network map and fare information to plan journeys between sightseeing and nightlife districts.', source: 'https://www.bts.co.th/eng/' },
    ],
  },
  {
    country: 'Vietnam', city: 'Hanoi', slug: 'hanoi',
    overview: 'Hanoi is ideal for slow exploration around Hoàn Kiếm, the Old Quarter, Trúc Bạch and West Lake. Food, coffee and intimate bars are central to the city experience. The core is walkable in parts, but traffic crossings require care.',
    sources: [
      { label: 'Vietnam Tourism – Hanoi bar scene', url: 'https://vietnam.travel/things-to-do/an-inside-guide-ha-nois-bar-scene/' },
      { label: 'Visit Hanoi – restaurant directory', url: 'https://visithanoi.hanoi.gov.vn/kham-pha/nha-hang' },
      { label: 'Vietnam Tourism – official guide', url: 'https://vietnam.travel/' },
    ],
    items: [
      { name: 'Kumquat Tree', category: 'nightlife', group: 'Cocktail bars', area: 'Hoàn Kiếm', summary: 'Hidden cocktail bar with visiting DJs featured by Vietnam Tourism. Check current entry and opening details.', source: 'https://vietnam.travel/things-to-do/an-inside-guide-ha-nois-bar-scene/' },
      { name: 'The Mad Botanist', category: 'nightlife', group: 'Rooftop bars', area: 'Old Quarter', summary: 'Gin-focused bar with rooftop views towards St Joseph’s Cathedral, recommended by Vietnam Tourism.', source: 'https://vietnam.travel/things-to-do/an-inside-guide-ha-nois-bar-scene/' },
      { name: 'Binh Minh Jazz Club', category: 'nightlife', group: 'Live music', area: 'Hoàn Kiếm', summary: 'Established jazz venue. Confirm the current performance schedule before visiting.', source: 'https://vietnam.travel/things-to-do/an-inside-guide-ha-nois-bar-scene/' },
      { name: 'The Hanoi Social Club', category: 'nightlife', group: 'Live music & social', area: 'Old Quarter', summary: 'Live-music venue in a historic townhouse with food and drinks; check its current programme.', source: 'https://vietnam.travel/things-to-do/an-inside-guide-ha-nois-bar-scene/' },
      { name: 'Tầm Vị', category: 'restaurant', group: 'Northern Vietnamese', area: 'Ba Đình', summary: 'Restaurant serving northern Vietnamese cooking, listed in Visit Hanoi’s restaurant directory.', source: 'https://visithanoi.hanoi.gov.vn/kham-pha/nha-hang' },
      { name: 'Gia', category: 'restaurant', group: 'Vietnamese tasting menu', area: 'Near Temple of Literature', summary: 'Seasonal Vietnamese tasting-menu restaurant listed by Visit Hanoi; check reservation availability and menu.', source: 'https://visithanoi.hanoi.gov.vn/kham-pha/nha-hang' },
      { name: 'Hoàn Kiếm Lake and Old Quarter', category: 'activity', group: 'Walks & culture', area: 'Central Hanoi', summary: 'Explore the lake and surrounding historic streets on foot; check local pedestrian-zone schedules.', source: 'https://vietnam.travel/' },
      { name: 'Trúc Bạch and West Lake', category: 'gem', group: 'Neighbourhoods', area: 'West Lake', summary: 'A calmer area for lakeside walks and cafés beyond the busiest Old Quarter streets.', source: 'https://vietnam.travel/things-to-do/an-inside-guide-ha-nois-bar-scene/' },
      { name: 'Take care crossing busy roads', category: 'trap', group: 'Common travel mistakes', area: 'City-wide', summary: 'Traffic is continuous in central districts. Cross predictably at suitable points and follow pedestrian signals where available.', source: 'https://vietnam.travel/' },
      { name: 'City buses and airport transfer', category: 'transport', group: 'Public transport', area: 'City-wide', summary: 'Check current airport bus routes and transit details before arrival; use reputable transport providers for late arrivals.', source: 'https://vietnam.travel/' },
    ],
  },
];

export const cityResearchFor = (country: string, city: string) =>
  CITY_RESEARCH.find((entry) => entry.country.toLowerCase() === country.toLowerCase()
    && entry.city.toLowerCase() === city.toLowerCase());
