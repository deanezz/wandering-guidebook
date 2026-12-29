export type CityResearchItem = {
  name: string;
  category: 'stay' | 'restaurant' | 'activity' | 'nightlife' | 'gem' | 'trap' | 'transport' | 'city_pass' | 'taxi' | 'shopping' | 'practical';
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
      { label: 'Community discussion – Lisbon transport tips (anecdotal)', url: 'https://www.reddit.com/r/LisbonPortugalTravel/comments/1vrk1gc' },
    ],
    items: [
      { name: 'Baixa and Chiado', category: 'stay', group: 'Best first-time base', area: 'Baixa / Chiado', summary: 'Central for first visits, major sights, restaurants and several transit connections. Expect high visitor footfall and accommodation prices; check street noise and exact walking distance to a Metro entrance.', source: 'https://www.visitlisboa.com/en/regions/lisboa-centro' },
      { name: 'Alfama and Graça', category: 'stay', group: 'Historic atmosphere', area: 'Alfama / Graça', summary: 'Good for historic lanes, viewpoints and fado atmosphere. The trade-offs are steep streets, steps, luggage access and fewer direct Metro options inside the lanes.', source: 'https://www.visitlisboa.com/en/regions/lisboa-centro' },
      { name: 'Bairro Alto and Cais do Sodré', category: 'stay', group: 'Nightlife access', area: 'Bairro Alto / Cais do Sodré', summary: 'Convenient for bars and late evenings, but check noise exposure carefully before booking, especially on streets with active nightlife.', source: 'https://www.visitportugal.com/en/content/nightlife-lisbon-and-porto' },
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
      { name: "Jerónimos Monastery", category: 'activity', group: "UNESCO heritage", area: "Belém", summary: "A major 16th-century Manueline monument and UNESCO World Heritage Site. Check the official calendar and timed-entry requirements; it is closed on Mondays.", source: "https://www.visitlisboa.com/en/places/jeronimos-monastery" },
      { name: "Belém Tower", category: 'activity', group: "UNESCO heritage", area: "Belém waterfront", summary: "A fortified riverside landmark associated with Portugal’s maritime history. Check current access and ticket availability before travelling; the tower and monastery can be combined as a half-day.", source: "https://www.visitlisboa.com/en/places/torre-de-belem/" },
      { name: "Oceanário de Lisboa", category: 'activity', group: "Museums and family visits", area: "Parque das Nações", summary: "A large public aquarium in the modern eastern waterfront district. It is geographically separate from Belém and the historic centre, so plan it as its own area.", source: "https://www.oceanario.pt/en/" },
    ],
  },
  {
    country: 'Portugal', city: 'Porto', slug: 'porto',
    overview: 'Porto is compact in its historic core but steep, with the Douro dividing the city from Vila Nova de Gaia. Baixa is the main nightlife zone; Ribeira is scenic; Foz and Matosinhos suit coastal outings. Keep Gaia and Matosinhos in mind when comparing venues.',
    sources: [
      { label: 'Visit Portugal – Porto nightlife', url: 'https://www.visitportugal.com/en/content/nightlife-lisbon-and-porto' },
      { label: 'Time Out – Porto restaurants (2026)', url: 'https://www.timeout.com/porto/restaurants/the-best-porto-restaurants' },
      { label: 'Metro do Porto', url: 'https://www.metrodoporto.pt/' },
      { label: 'Community discussion – Andante zones and bus validation (anecdotal)', url: 'https://www.reddit.com/r/porto/comments/1w5v6og' },
    ],
    items: [
      { name: 'Baixa and Aliados', category: 'stay', group: 'Best first-time base', area: 'Baixa / Aliados', summary: 'A practical central base for major sights, restaurants and Metro connections. Expect hills, busy streets and variable noise by block; check the walk from the nearest station with luggage.', source: 'https://visitporto.travel/en-GB/city' },
      { name: 'Ribeira and Gaia waterfront', category: 'stay', group: 'River views', area: 'Ribeira / Vila Nova de Gaia', summary: 'Best for Douro views and atmospheric waterfront walks. The trade-offs are crowds, steep access routes and crossing the river for some central sights.', source: 'https://visitporto.travel/en-GB/city' },
      { name: 'Boavista and Foz', category: 'stay', group: 'Quieter coastal base', area: 'Boavista / Foz do Douro', summary: 'More residential and useful for the coast, but less convenient for walking to the historic centre; budget for Metro, bus or taxi journeys.', source: 'https://visitporto.travel/en-GB/city' },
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
      { name: "Livraria Lello", category: 'activity', group: "Architecture and culture", area: "Clérigos / Baixa", summary: "Historic bookshop known for its neo-Gothic interior and cultural programme. Check the official ticket voucher and visitor conditions before arrival.", source: "https://visitporto.travel/en-GB/poi/621629fd8e037700019c3258" },
      { name: "Clérigos Tower", category: 'activity', group: "Viewpoints and heritage", area: "Historic centre", summary: "Baroque tower with a panoramic city view; the climb involves more than 200 steps, so consider mobility and queue conditions.", source: "https://visitporto.travel/en-GB/poi/5cd04b4bf979e00001939091" },
      { name: "Serralves Park and Museum", category: 'activity', group: "Art and gardens", area: "Boavista", summary: "A large landscaped park with the Serralves Museum of Contemporary Art and Art Deco villa. Allow extra travel time from the historic centre.", source: "https://visitporto.travel/en-GB/poi/603fb2bc9296f5000170ea9c" },
    ],
  },
  {
    country: 'Brazil', city: 'São Paulo', slug: 'sao-paulo',
    overview: 'São Paulo is a huge, neighbourhood-led city. Build days around one or two districts rather than crossing town repeatedly. Pinheiros and Vila Madalena are strong for food and bars; Avenida Paulista and Centro concentrate major cultural stops.',
    sources: [
      { label: 'Time Out – São Paulo nightlife 2026', url: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { label: 'Lonely Planet – São Paulo food, culture and nightlife', url: 'https://www.lonelyplanet.com/articles/top-things-to-do-in-sao-paulo' },
      { label: 'São Paulo State tourism – city guide', url: 'https://plataforma.turismo.sp.gov.br/publico/include/download.php?file=1703' },
      { label: 'Community discussion – neighbourhood choice and Metro/Uber trade-offs (anecdotal)', url: 'https://www.reddit.com/r/Brazil/comments/1tfxmez' },
    ],
    items: [
      { name: 'Paulista and Jardins', category: 'stay', group: 'Central and connected', area: 'Avenida Paulista / Jardins', summary: 'A useful first-time base with strong Metro access, museums, dining and services. Accommodation can be expensive around the main avenue; compare the exact station and block.', source: 'https://plataforma.turismo.sp.gov.br/' },
      { name: 'Pinheiros and Vila Madalena', category: 'stay', group: 'Food and nightlife', area: 'Pinheiros / Vila Madalena', summary: 'Good for restaurants, bars and a neighbourhood feel, with Metro access in parts of the district. Hills and late-night noise vary by street.', source: 'https://plataforma.turismo.sp.gov.br/' },
      { name: 'Itaim Bibi and Vila Olímpia', category: 'stay', group: 'Business and modern hotels', area: 'Itaim Bibi / Vila Olímpia', summary: 'Convenient for business, shopping and modern hotels, but less ideal if you want to rely on walking or Metro for every sightseeing trip.', source: 'https://plataforma.turismo.sp.gov.br/' },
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
      { name: "Parque Ibirapuera", category: 'activity', group: "Parks and museums", area: "Ibirapuera", summary: "A major urban park with cultural institutions, outdoor sculptures and lakes. The Brazilian government’s visitor itinerary recommends it as a core city visit.", source: "https://www.gov.br/g20/en/about-the-g20/host-cities/sao-paulo-sp" },
      { name: "Mercado Municipal", category: 'activity', group: "Markets and food culture", area: "Centro", summary: "Historic market known for its food stalls and local specialities. Visit during daytime and check current market opening hours before going.", source: "https://www.gov.br/g20/en/about-the-g20/host-cities/sao-paulo-sp" },
      { name: "Mirante do Sesc Avenida Paulista", category: 'activity', group: "City viewpoints", area: "Avenida Paulista", summary: "A public cultural-centre viewpoint with views across Avenida Paulista. Check the Sesc booking and access rules for the current visit date.", source: "https://www.gov.br/g20/en/about-the-g20/host-cities/sao-paulo-sp" },
    ],
  },
  {
    country: 'Colombia', city: 'Medellín', slug: 'medellin',
    overview: 'Medellín’s main visitor bases include El Poblado, Provenza, Manila and Laureles. Nightlife has shifted towards Provenza and Manila as well as established areas. Use neighbourhood-based planning and check late-night transport before heading out.',
    sources: [
      { label: 'Time Out – Medellín nightlife 2026', url: 'https://www.timeout.com/travel/best-cities-for-nightlife-2026' },
      { label: 'Official Medellín tourism', url: 'https://www.medellin.travel/' },
      { label: 'Community discussion – Laureles vs El Poblado (anecdotal)', url: 'https://www.reddit.com/r/SouthAmericaTravel/comments/1ub09cx/where_to_stay_in_medellin/' },
    ],
    items: [
      { name: 'Laureles and Estadio', category: 'stay', group: 'Relaxed neighbourhood base', area: 'Laureles / Estadio', summary: 'A popular alternative to the main nightlife zone, with cafés, restaurants and a generally flatter street grid. Community discussions often favour it for a calmer stay; still assess the exact block and late-night route.', source: 'https://www.reddit.com/r/SouthAmericaTravel/comments/1ub09cx/where_to_stay_in_medellin/' },
      { name: 'Manila and El Poblado', category: 'stay', group: 'Restaurants and transit', area: 'Manila / El Poblado', summary: 'Convenient for restaurants, hotels and access to the Metro at Poblado station. It is a popular visitor area and can be busy and more expensive; choose a street away from nightlife if you want quieter nights.', source: 'https://www.reddit.com/r/SouthAmericaTravel/comments/1ub09cx/where_to_stay_in_medellin/' },
      { name: 'Provenza and Parque Lleras', category: 'stay', group: 'Nightlife on the doorstep', area: 'Provenza / Parque Lleras', summary: 'Best only if nightlife is a priority. Expect noise, crowds and higher accommodation demand around peak evenings; check building soundproofing and the walk home.', source: 'https://www.medellin.travel/en/' },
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
      { name: "Carmen", category: 'restaurant', group: "Contemporary Colombian", area: "El Poblado", summary: "Contemporary cuisine inspired by Colombian biodiversity and regional ingredients. The restaurant publishes its own menu, location and booking details; check current service days before visiting.", source: "https://carmenmedellin.com/en/" },
      { name: "Elcielo Medellín", category: 'restaurant', group: "Tasting menu", area: "Astorga, El Poblado", summary: "A multi-course tasting-menu restaurant focused on Colombian ingredients and techniques. It publishes current menus and opening hours on its own site; advance booking is sensible.", source: "https://elcielo.com.co/medellin/" },
      { name: "Parque Arví", category: 'activity', group: "Nature and day trips", area: "Santa Elena", summary: "An ecotourism reserve with walking and cycling trails, reached from Medellín by Metrocable. Check cable service and park access before setting out.", source: "https://colombia.travel/en/medellin/arvi-park" },
      { name: "Plaza Botero and Museo de Antioquia", category: 'activity', group: "Art and city history", area: "Centro", summary: "The plaza displays Botero sculptures and sits beside the Museo de Antioquia, which holds a major collection of Colombian art. Plan this as a daytime central-city visit.", source: "https://colombia.travel/en/medellin" },
      { name: "Comuna 13 street-art district", category: 'activity', group: "Urban culture and guided walks", area: "San Javier", summary: "Known for murals, outdoor escalators and community-led cultural tours. Choose a locally led tour that explains the area’s history rather than treating it only as a photo stop.", source: "https://colombia.travel/en/medellin" },
      { name: "Parque Explora and Botanical Garden", category: 'activity', group: "Science and green space", area: "Zona Norte", summary: "Two major attractions close to Universidad Metro station. Check the official attraction websites for current admission, opening days and any aquarium or exhibition closures.", source: "https://www.medellin.travel/transporte-publico-2/?lang=en" },
    ],
  },
  {
    country: 'Japan', city: 'Tokyo', slug: 'tokyo',
    overview: 'Tokyo is a collection of distinct districts. Choose a base near a useful rail connection, then group each day geographically. Shinjuku, Shibuya, Ueno, Ginza and Tokyo Station each offer different trade-offs for transport, dining and nightlife.',
    sources: [
      { label: 'GO TOKYO – official city guide', url: 'https://www.gotokyo.org/en/' },
      { label: 'Lonely Planet – Tokyo nightlife', url: 'https://www.lonelyplanet.com/articles/best-nightlife-cities' },
      { label: 'Community discussion – Tokyo Subway Ticket coverage (anecdotal)', url: 'https://www.reddit.com/r/TokyoTravel/comments/1mt47z8' },
    ],
    items: [
      { name: 'Shinjuku', category: 'stay', group: 'Transport and nightlife', area: 'Shinjuku', summary: 'Excellent rail connectivity, dining and late-night options. The station is huge and the area is busy; check which station exit is nearest and whether nightlife noise suits you.', source: 'https://www.gotokyo.org/en/destinations/western-tokyo/shinjuku/index.html' },
      { name: 'Ueno and Asakusa', category: 'stay', group: 'Culture and value', area: 'Ueno / Asakusa', summary: 'Good for museums, traditional streets and access to several rail lines. Often calmer at night than the biggest entertainment districts, though exact hotel access varies.', source: 'https://www.gotokyo.org/en/destinations/eastern-tokyo/index.html' },
      { name: 'Shibuya', category: 'stay', group: 'Shopping and contemporary Tokyo', area: 'Shibuya', summary: 'A lively base for shopping, restaurants and nightlife with strong rail links. Expect crowds and higher prices close to the station.', source: 'https://www.gotokyo.org/en/destinations/western-tokyo/shibuya/index.html' },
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
      { name: "Meiji Jingu", category: 'activity', group: "Shrines and green space", area: "Harajuku / Shibuya", summary: "A major Shinto shrine set within a large forested precinct. Combine it with a walk through nearby Harajuku or Yoyogi Park.", source: "https://www.gotokyo.org/en/spot/ ವಿರ" },
      { name: "Senso-ji and Asakusa", category: 'activity', group: "Historic Tokyo", area: "Asakusa", summary: "A major Buddhist temple and surrounding traditional shopping streets. Visit early for a quieter approach and check local event or festival closures.", source: "https://www.gotokyo.org/en/see-and-do/attractions/" },
      { name: "Tokyo National Museum", category: 'activity', group: "Museums and art", area: "Ueno Park", summary: "A leading museum for Japanese art and cultural heritage. Check the museum’s current exhibition and ticket calendar before visiting.", source: "https://www.tnm.jp/?lang=en" },
    ],
  },
  {
    country: 'Thailand', city: 'Bangkok', slug: 'bangkok',
    overview: 'Plan Bangkok by district: the Old City and riverside for temples and heritage, Chinatown for evening food, and Sukhumvit and RCA for nightlife. Heat and traffic make rail-based routing and midday breaks useful.',
    sources: [
      { label: 'Time Out Bangkok – nightlife', url: 'https://www.timeout.com/bangkok/nightlife' },
      { label: 'Tourism Authority of Thailand', url: 'https://www.tourismthailand.org/' },
      { label: 'BTS Skytrain – official network', url: 'https://www.bts.co.th/eng/' },
      { label: 'Community discussion – BTS/MRT vs Grab trade-offs (anecdotal)', url: 'https://www.reddit.com/r/ThailandTourism/comments/1r08wma' },
    ],
    items: [
      { name: 'Sukhumvit (Asok to Phrom Phong)', category: 'stay', group: 'Transit and dining', area: 'Asok / Phrom Phong', summary: 'A practical base around BTS and MRT interchanges, shopping and restaurants. Sukhumvit is long; check the nearest station and actual walking distance rather than booking by district name alone.', source: 'https://www.tourismthailand.org/Destinations/Provinces/Bangkok/219' },
      { name: 'Siam and Chidlom', category: 'stay', group: 'Central shopping base', area: 'Siam / Chidlom', summary: 'Central for major malls and BTS connections, useful for first-time visitors who prioritise easy rail access. Expect a commercial atmosphere and higher hotel rates.', source: 'https://www.tourismthailand.org/Destinations/Provinces/Bangkok/219' },
      { name: 'Rattanakosin and the Old City', category: 'stay', group: 'Heritage and temples', area: 'Rattanakosin / Old City', summary: 'Good for historic sights and early temple visits, but less directly served by BTS than Sukhumvit or Siam. Check bus, boat and taxi access for late returns.', source: 'https://www.tourismthailand.org/Destinations/Provinces/Bangkok/219' },
      { name: 'Truth or Dare', category: 'nightlife', group: 'Best clubs', area: 'Langsuan', summary: 'Bangkok club recognised in Time Out nightlife coverage. Check current events, entry requirements and operating status before going.', source: 'https://www.timeout.com/bangkok/nightlife' },
      { name: 'Bar.Yard', category: 'nightlife', group: 'Rooftop bars', area: 'Kimpton Maa-Lai Bangkok', summary: 'Rooftop bar and event venue. Confirm current programme and reservation details.', source: 'https://www.timeout.com/bangkok/nightlife' },
      { name: 'CAVO', category: 'nightlife', group: 'Dinner and DJs', area: 'Sukhumvit 49', summary: 'Dining and late-night DJ venue. Verify current schedule before planning a night around it.', source: 'https://www.timeout.com/bangkok/nightlife' },
      { name: 'Chinatown (Yaowarat)', category: 'restaurant', group: 'Street food', area: 'Samphanthawong', summary: 'A major evening food district with street stalls and casual restaurants. Check current pedestrian access and choose busy vendors.', source: 'https://www.tourismthailand.org/' },
      { name: 'Old City temple district', category: 'activity', group: 'Temples & culture', area: 'Rattanakosin', summary: 'Group major temple visits together and check official visitor rules, clothing requirements and ticket information.', source: 'https://www.tourismthailand.org/' },
      { name: 'Chinatown after dark', category: 'gem', group: 'Food neighbourhoods', area: 'Yaowarat', summary: 'Explore the lively lanes for local food and atmosphere; go with a flexible plan and check transport back.', source: 'https://www.tourismthailand.org/' },
      { name: 'Avoid cross-city backtracking', category: 'trap', group: 'Common travel mistakes', area: 'City-wide', summary: 'Traffic can make short distances slow. Group stops by district and compare rail routes before booking car transfers.', source: 'https://www.tourismthailand.org/' },
      { name: 'BTS Skytrain', category: 'transport', group: 'Metro & rail', area: 'City-wide', summary: 'Use the official network map and fare information to plan journeys between sightseeing and nightlife districts.', source: 'https://www.bts.co.th/eng/' },
      { name: "Mae Thum Padthai Kheng", category: 'restaurant', group: "Thai noodles", area: "Near Bangkok City Hall", summary: "A family-run phad thai restaurant included in the MICHELIN Guide Thailand 2026 Bib Gourmand selection. Confirm current service hours and whether queues are expected.", source: "https://guide.michelin.com/th/en/article/dining-out/5-thai-cities-5-iconic-street-food-dishes-worth-traveling-for" },
      { name: "Kolun.h", category: 'restaurant', group: "Noodles and local breakfast", area: "Bangkok", summary: "A MICHELIN Guide Thailand 2026 Bib Gourmand pick known for Hainanese-style rice noodles and goat soup. Check the current listing and opening schedule before travelling.", source: "https://guide.michelin.com/th/en/article/dining-out/must-try-bib-gourmand-restaurants-in-bangkok-from-the-michelin-guide-thailand-2026" },
      { name: "Jay Fai", category: 'restaurant', group: "Street food", area: "Phra Nakhon", summary: "A well-known street-food restaurant listed in the MICHELIN Guide Bangkok selection. Demand and waiting times can be substantial; check current booking and service arrangements.", source: "https://guide.michelin.com/en/gr/bangkok-region/bangkok/restaurants" },
      { name: "Grand Palace and Wat Phra Kaew", category: 'activity', group: "Royal heritage", area: "Rattanakosin", summary: "A major royal and religious complex. Check the official visitor dress code, ticketing and opening notices; dress modestly and allow time for security.", source: "https://www.royalgrandpalace.th/en/home" },
      { name: "Wat Pho", category: 'activity', group: "Temples and culture", area: "Rattanakosin", summary: "A major temple complex known for the Reclining Buddha and traditional Thai massage heritage. Verify current visitor hours and entry rules with the temple.", source: "https://www.watpho.com/en" },
      { name: "Chao Phraya river journey", category: 'activity', group: "River and city views", area: "Chao Phraya waterfront", summary: "Use the river as both a transport corridor and a way to see the city from the water. Check the specific boat operator, flag, pier and timetable; sightseeing cruises are not the same as commuter boats.", source: "https://www.chaophrayaexpressboat.com/chaophrayaexpressboat?lang=en-Scheduled" },
    ],
  },
  {
    country: 'Vietnam', city: 'Hanoi', slug: 'hanoi',
    overview: 'Hanoi is ideal for slow exploration around Hoàn Kiếm, the Old Quarter, Trúc Bạch and West Lake. Food, coffee and intimate bars are central to the city experience. The core is walkable in parts, but traffic crossings require care.',
    sources: [
      { label: 'Vietnam Tourism – Hanoi bar scene', url: 'https://vietnam.travel/things-to-do/an-inside-guide-ha-nois-bar-scene/' },
      { label: 'Visit Hanoi – restaurant directory', url: 'https://visithanoi.hanoi.gov.vn/kham-pha/nha-hang' },
      { label: 'Vietnam Tourism – official guide', url: 'https://vietnam.travel/' },
      { label: 'Community discussion – Hanoi public transport for visitors (anecdotal)', url: 'https://www.reddit.com/r/hanoi/comments/1y3ub82' },
    ],
    items: [
      { name: 'Hoan Kiem and the Old Quarter', category: 'stay', group: 'Best first-time base', area: 'Hoan Kiem / Old Quarter', summary: 'Best for walking to the lake, markets, food and historic streets. Expect busy traffic, narrow streets and possible late-night noise; confirm vehicle access for airport transfers.', source: 'https://vietnam.travel/places-to-go/northern-vietnam/ha-noi' },
      { name: 'West Lake and Tay Ho', category: 'stay', group: 'Quieter longer stay', area: 'West Lake / Tay Ho', summary: 'A calmer base with lakeside cafés and larger accommodation options. It is farther from the Old Quarter, so budget for Grab or bus journeys.', source: 'https://vietnam.travel/places-to-go/northern-vietnam/ha-noi' },
      { name: 'Ba Dinh', category: 'stay', group: 'Central but calmer', area: 'Ba Dinh', summary: 'Useful for museums, government-area landmarks and a less nightlife-focused stay. Check the exact address against Metro and bus access.', source: 'https://vietnam.travel/places-to-go/northern-vietnam/ha-noi' },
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
      { name: "Bánh Cuốn Gia Truyền Thanh Vân", category: 'restaurant', group: "Street food and breakfast", area: "Old Quarter, Hoan Kiem", summary: "A long-running family-run bánh cuốn specialist included in the MICHELIN Guide Vietnam 2026 Bib Gourmand selection. The MICHELIN listing gives the address and current service windows; it notes cash-only payment.", source: "https://guide.michelin.com/gb/en/ha-noi/ha-noi_2974158/restaurant/banh-cuon-gia-truyen-thanh-van-hang-ga-street" },
      { name: "Mammom", category: 'restaurant', group: "Vietnamese home-style cooking", area: "Hanoi", summary: "A MICHELIN Guide Vietnam 2026 Bib Gourmand selection focused on Vietnamese home-style dishes and regional cooking. Check the current MICHELIN listing for location and service details.", source: "https://guide.michelin.com/us/en/article/michelin-guide-ceremony/michelin-guide-vietnam-2026" },
      { name: "Thang Long Grilled Turmeric Fish Restaurant", category: 'restaurant', group: "Northern Vietnamese cuisine", area: "Old Quarter, Hoan Kiem", summary: "A heritage restaurant featured by Visit Hanoi and associated with Hanoi’s turmeric-grilled fish speciality. Check the current address, menu and opening hours before visiting.", source: "https://visithanoi.hanoi.gov.vn/kham-pha/nha-hang?slug=standard" },
      { name: "Temple of Literature", category: 'activity', group: "History and architecture", area: "Dong Da", summary: "A historic temple complex associated with Vietnam’s scholarly tradition. Check current entry hours and ticketing with the official visitor information.", source: "https://visithanoi.hanoi.gov.vn/" },
      { name: "Hoa Lo Prison Relic", category: 'activity', group: "History and museums", area: "Hoan Kiem", summary: "A museum site presenting the history of the former prison. Allow time for the exhibits and check the official visitor schedule before going.", source: "https://hoalo.vn/" },
      { name: "Hoan Kiem Lake and Ngoc Son Temple", category: 'activity', group: "Walking and heritage", area: "Hoan Kiem", summary: "A central lake and temple precinct that works well as a walking route through the Old Quarter. Check local pedestrian-street schedules and event closures.", source: "https://visithanoi.hanoi.gov.vn/" },
    ],
  },

  {
    country: 'Italy', city: 'Rome', slug: 'rome',
    overview: 'Rome transport guidance is sourced from ATAC and Roma Capitale. Community threads are included only as anecdotal visitor/local experience; verify fares, airport arrangements and service changes against the operator before travelling.',
    sources: [
      { label: 'ATAC – tickets and passes (official)', url: 'https://atac.roma.it/en/tickets-and-passes' },
      { label: 'Roma Pass – official tourist card', url: 'https://www.turismoroma.it/en/page/roma-pass' },
      { label: 'Community discussion – Rome transport and airport advice (anecdotal)', url: 'https://www.reddit.com/r/rome/comments/1sld0o3' },
      { label: 'Community discussion – official airport taxi queue advice (anecdotal)', url: 'https://www.reddit.com/r/rome/comments/1uz572v' },
    ],
    items: [],
  },
  {
    country: 'Italy', city: 'Milan', slug: 'milan',
    overview: 'Milan’s public transport and city-pass information is grounded in ATM, the Municipality and YesMilano. Reddit discussions are linked as community experience, not as official safety, pricing or service data.',
    sources: [
      { label: 'ATM – public transport tickets and passes (official)', url: 'https://www.atm.it/EN/VIAGGIACONNOI/BIGLIETTI/Pages/tickets_milan.aspx' },
      { label: 'YesMilano City Pass – official visitor pass', url: 'https://citypass.yesmilano.it/en' },
      { label: 'Comune di Milano – taxi service and tariffs (official)', url: 'https://www.comune.milano.it/servizi/mobilita/utilizzare-il-servizio-taxi' },
      { label: 'Community discussion – Milan transport, bikes and taxis (anecdotal)', url: 'https://www.reddit.com/r/milano/comments/1vtc180' },
    ],
    items: [],
  },
  {
    country: 'Italy', city: 'Florence', slug: 'florence',
    overview: 'Florence’s bus, tram and night network information is grounded in GEST, Autolinee Toscane and the Municipality. Community reports can help surface practical questions, but they do not replace current route schedules or taxi tariffs.',
    sources: [
      { label: 'GEST – tickets and fares (official)', url: 'https://www.gestramvia.it/biglietti/' },
      { label: 'Comune di Firenze – night bus network (official)', url: 'https://www.comune.firenze.it/novita/notizie/bus-anche-di-notte' },
      { label: 'Comune di Firenze – taxi tariff (official)', url: 'https://www.destinationflorence.com/sites/default/files/2026-11/TARIFFARIO_TAXI_2026_1.pdf' },
      { label: 'Community discussion – late-night transport in Florence (anecdotal)', url: 'https://www.reddit.com/r/florence/comments/1rptthn' },
    ],
    items: [],
  },
]; 

const cityKey = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ');

export const cityResearchFor = (country: string, city: string) =>
  CITY_RESEARCH.find((entry) => cityKey(entry.country) === cityKey(country)
    && cityKey(entry.city) === cityKey(city));
