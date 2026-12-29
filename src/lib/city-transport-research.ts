export type TransportFact = {
  label: string;
  detail: string;
  sourceLabel: string;
  sourceUrl: string;
  amount?: string;
};
export type TransportPrice = {
  label: string;
  amount: string;
  detail: string;
  sourceLabel: string;
  sourceUrl: string;
};
export type CityTransportResearch = {
  country: string;
  city: string;
  verifiedAt: string;
  summary: string;
  modes: TransportFact[];
  fares: TransportPrice[];
  passes: TransportPrice[];
  taxis: TransportFact[];
  rideHailing: TransportFact[];
  caveat: string;
};

const official = {
  lisbonMetro: 'https://www.metrolisboa.pt/en/buy/',
  lisbonTaxi: 'https://www.lisboa.pt/cidade-informa/noticias/detalhe/taxis-do-aeroporto-de-lisboa-terao-tarifas-fixas',
  carris: 'https://www.carris.pt/en/buy/occasional-journeys-2/',
  lisboaCard: 'https://shop.visitlisboa.com/products/lisboa-card',
  portoAndante: 'https://andante.pt/comprar/andante-azul/',
  portoTour: 'https://stcp.pt/en/tourist-titles',
  portoCard: 'https://backoffice.visitporto.travel/en-GB/porto-card-faqs',
  portoAirport: 'https://backoffice.visitporto.travel/en-GB/faq',
  spTrans: 'https://www.sptrans.com.br/tarifas',
  spMetro: 'https://www.metro.sp.gov.br/wp-content/uploads/2026/01/Painel-tarifario.pdf',
  spGru: 'https://www.gru.com.br/en/passenger/to-from-gru-airport/train',
  spCongonhas: 'https://www.aenabrasil.com.br/en/airports/congonhas-airport/getting-there.html',
  medellinMetro: 'https://www.metrodemedellin.gov.co/usuarios',
  medellinTaxi: 'https://www.medellin.gov.co/es/sala-de-prensa/noticias/desde-este-lunes-2-de-febrero-regiran-las-nuevas-tarifas-de-taxi-en-medellin/',
  medellinAirportBus: 'https://www.combusessa.com/como-llegar-aeropuerto-medellin?locale=en',
  civica: 'https://metrodemedellin.gov.co/en/users/how-to-travel-in-the-medellin-metro',
  tokyoSubway: 'https://www.tokyometro.jp/en/ticket/travel/index.html',
  tokyoTaxi: 'https://www.taxi-tokyo.or.jp/english/call/pricelist.html',
  bangkokBts: 'https://www.bts.co.th/eng/tickets/ticket-daypass.html',
  bangkokTransport: 'https://invest.bangkok.go.th/transportation/',
  bangkokTaxi: 'https://thailand.go.th/public/issue-focus-detail/001_08_001',
  grabThailand: 'https://www.grab.com/th/blog/pha-pi-du-withi-kar-reiyk-grab/',
  grabTaxiThailand: 'https://www.grab.com/th/en/transport/taxi/',
  hanoiMetro: 'https://metrohanoi.vn/en/metro-network/thong-tin-nha-ga/',
  hanoiFare: 'https://metrohanoi.vn/en/afc-tickets/gia-ve-cac-tuyen-metro-1/',
  hanoiTicketTypes: 'https://metrohanoi.vn/en/afc-tickets/cac-loai-the-ve/',
  hanoiAirportBus: 'https://hanoibus.com/route/86-noi-bai-airport-city-center',
  hanoiIntegrated: 'https://dtinews.dantri.com.vn/vietnam-today/hanoi-launches-integrated-ticket-for-buses-metro-20261002094341975.htm',
  grabVietnam: 'https://www.grab.com/vn/en/transport/car/',
  uberMedellin: 'https://www.uber.com/global/en/r/cities/medellin-antioquia-co/',
};

export const CITY_TRANSPORT_RESEARCH: CityTransportResearch[] = [
  {
    country: 'Portugal', city: 'Lisbon', verifiedAt: '2026-12-29',
    summary: 'Lisbon combines Metro, Carris buses and trams, suburban CP trains, Transtejo ferries and steep-hill funiculars. The best ticket depends on whether you are staying inside the city or making rail/ferry day trips.',
    modes: [
      { label: 'Metro', detail: 'Four-line urban metro; useful for airport access and longer cross-city trips. Occasional tickets are loaded to a Navegante occasional card or paid by supported contactless methods.', sourceLabel: 'Metropolitano de Lisboa – tickets', sourceUrl: official.lisbonMetro },
      { label: 'Buses and trams', detail: 'Carris operates the city bus and tram network. On-board tickets cost more than pre-purchased Carris/Metro tickets; historic trams can be crowded and are not a substitute for the whole network.', sourceLabel: 'Carris – occasional journeys', sourceUrl: official.carris },
      { label: 'Suburban rail', detail: 'CP urban trains connect central Lisbon with places including Sintra and Cascais. Use the correct rail-inclusive pass; a basic Carris/Metro ticket does not cover these suburban journeys.', sourceLabel: 'CP – 24-hour Carris/Metro/CP ticket', sourceUrl: 'https://www.cp.pt/info/en/w/24-hours-ticket' },
      { label: 'Ferries', detail: 'Transtejo links Cais do Sodré with Cacilhas; a ferry-inclusive 24-hour ticket exists for this connection. Other ferry routes and terminals require checking separately.', sourceLabel: 'Metropolitano de Lisboa – 24-hour options', sourceUrl: official.lisbonMetro },
      { label: 'Funiculars and lifts', detail: 'The city has historic funiculars and the Santa Justa Lift. These have separate fares unless covered by a qualifying pass; check the current operator terms.', sourceLabel: 'Carris – on-board tickets', sourceUrl: official.carris },
      { label: 'Walking and cycling', detail: 'Walking is practical in central districts but the hills and polished calçada paving are significant. GIRA public bike share and private e-scooters can help on flatter routes; check live availability in their apps.', sourceLabel: 'Visit Lisboa – city guide', sourceUrl: 'https://www.visitlisboa.com/en/regions/lisboa-centro' },
      { label: 'Night transport', detail: "Carris runs a 24-hour urban service with a separate night/early-morning network. Its 2026 operating plan lists seven madrugada routes; exact routes and seasonal changes must be checked on the current line timetable. Metro and suburban rail do not run all night.", sourceLabel: "Carris – 2026 operating plan", sourceUrl: "https://carris.pt/media/uyzptivb/carris_pao_2026-2029.pdf" },
    ],
    fares: [
      { label: 'Carris/Metro occasional ticket', amount: '€1.90', detail: 'One journey with 60-minute validity on Carris and Metro; not valid for consecutive Metro journeys.', sourceLabel: 'Metropolitano de Lisboa – buy', sourceUrl: official.lisbonMetro },
      { label: 'Carris bus / tram bought on board', amount: 'Bus €2.30 · Tram €3.30', detail: 'On-board ticket; valid only on the vehicle where purchased. Pre-purchase is cheaper.', sourceLabel: 'Carris – occasional journeys', sourceUrl: official.carris },
      { label: 'Zapping stored-value journey', amount: 'Metro €1.72', detail: 'Prepaid balance on a Navegante occasional card. Each operator change deducts that operator’s fare; it is not the same as a 60-minute Carris/Metro ticket.', sourceLabel: 'Metropolitano de Lisboa – buy', sourceUrl: official.lisbonMetro },
    ],
    passes: [
      { label: 'Carris/Metro 24-hour ticket', amount: '€7.25', detail: 'Unlimited Carris and Metro journeys for 24 hours after first validation.', sourceLabel: 'Carris – occasional journeys', sourceUrl: official.carris },
      { label: 'Carris/Metro/Transtejo 24-hour ticket', amount: '€10.35', detail: 'Adds the Cacilhas ferry connection.', sourceLabel: 'Metropolitano de Lisboa – buy', sourceUrl: official.lisbonMetro },
      { label: 'Carris/Metro/CP 24-hour ticket', amount: '€11.40', detail: 'Adds CP urban trains on the listed lines, including Sintra and Cascais. Navegante occasional card may cost an additional €0.50.', sourceLabel: 'Metropolitano de Lisboa – buy', sourceUrl: official.lisbonMetro },
      { label: 'Navegante monthly pass', amount: 'Municipal €30 · Metropolitan Area €40', detail: 'Resident-oriented monthly pass, not usually the best choice for a short visit. Municipal covers the municipality; Metropolitan covers the wider Lisbon Metropolitan Area.', sourceLabel: 'Metropolitano de Lisboa – buy', sourceUrl: official.lisbonMetro },
      { label: 'Lisboa Card city pass', amount: '24h €31 · 48h €51 · 72h €62', detail: 'Adult prices valid until 31 March 2027; includes unlimited public transport and free entry to 50+ museums/attractions. Some attractions require timed reservations. Compare the attractions you will actually visit before buying.', sourceLabel: 'Visit Lisboa – official Lisboa Card shop', sourceUrl: official.lisboaCard },
    ],
    taxis: [
      { label: 'Lisbon Airport fixed-fare taxi voucher', amount: '€16 Zone 1 · €19 Zone 2', detail: 'For participating taxis leaving the official Humberto Delgado Airport rank: Zone 1 €16 for the nearer parishes and Zone 2 €19 for the farther parishes. The scheme began 15 October 2026 and applies to journeys from the airport to points within Lisbon city; it is not a universal fare for every taxi trip.', sourceLabel: 'Lisbon City Council – airport taxi fixed fares', sourceUrl: official.lisbonTaxi },
    ],
    rideHailing: [
      { label: 'UberX from Lisbon Airport', amount: 'Average €15 for a 25-minute ride', detail: 'Uber’s airport page gives an average UberX rate for a 25-minute journey from Humberto Delgado Airport. This is a recent route-duration average, not a guaranteed fare; use the app for the live pickup/destination quote.', sourceLabel: 'Uber – Lisbon Airport rates', sourceUrl: 'https://www.uber.com/global/en/r/airports/lis/taxi/' },
      { label: 'Bolt', detail: 'Bolt ride-hailing is available in Lisbon. Check the app for the live quote and vehicle class.', sourceLabel: 'Bolt – Lisbon', sourceUrl: 'https://bolt.eu/en/cities/lisbon/' },
    ],
    caveat: 'Prices checked 29 December 2026. Tickets, card media costs, airport rules and service disruptions can change; confirm the exact zone and route before travel.',
  },
  {
    country: 'Portugal', city: 'Porto', verifiedAt: '2026-12-29',
    summary: 'Porto uses the integrated Andante network across Metro do Porto, STCP buses, CP urban trains and participating UNIR services. Fares depend on zones, not the vehicle type. The historic tram and Guindais funicular have separate tourist-oriented tickets.',
    modes: [
      { label: 'Metro do Porto', detail: 'The six-line light-rail/metro network serves the airport, central Porto and several neighbouring municipalities. Airport Line E (Violet) runs from Aeroporto to Estádio do Dragão; Trindade/Bolhão take about 30 minutes. Validate the correct Andante zone before boarding.', sourceLabel: 'Andante – tickets and fares', sourceUrl: official.portoAndante },
      { label: 'Airport buses', detail: 'STCP lines 601 and 602 also connect Francisco Sá Carneiro Airport with the city. Check the operator timetable and current fare before departure.', sourceLabel: 'Visit Porto – airport transport FAQ', sourceUrl: official.portoAirport },
      { label: 'STCP buses', detail: 'City buses cover districts outside the Metro network and provide useful late-evening connections. Integrated Andante tickets are valid on participating services.', sourceLabel: 'STCP – tariff', sourceUrl: 'https://stcp.pt/en/travel/tariff' },
      { label: 'CP urban rail', detail: 'Useful for suburban trips such as the coastal line. Andante coverage depends on the route and zone; check the route planner before assuming a ticket is valid.', sourceLabel: 'Andante – network', sourceUrl: 'https://andante.pt/' },
      { label: 'Historic tram and funicular', detail: 'The historic tram routes and Guindais funicular are not included in the Andante Tour tourist ticket; buy the operator’s separate ticket.', sourceLabel: 'STCP – tourist titles', sourceUrl: official.portoTour },
      { label: 'Walking, cycling and taxi', detail: 'The historic centre is walkable but steep. Shared bikes and e-scooters are available in parts of the city; availability is app-based. Use a licensed taxi rank or app for longer or uphill journeys.', sourceLabel: 'Visit Porto', sourceUrl: 'https://visitporto.travel/en-GB' },
      { label: 'Night transport', detail: "STCP’s Rede da Madrugada runs 11 night routes from 00:30 to 06:00 every day, linking Aliados with the wider metropolitan area. The night network differs from daytime routes; check the line map and timetable before leaving.", sourceLabel: "Porto City Mobility – night bus network", sourceUrl: "https://mobilidade.cm-porto.pt/transportes-publicos/autocarro" },
    ],
    fares: [
      { label: 'Andante occasional Z2', amount: '€1.40', detail: 'Single journey for two zones; the required zone count depends on the origin and destination.', sourceLabel: 'Andante – Blue card tariff', sourceUrl: official.portoAndante },
      { label: 'Andante occasional Z3', amount: '€1.85', detail: 'Single journey for three zones.', sourceLabel: 'Andante – Blue card tariff', sourceUrl: official.portoAndante },
      { label: 'Andante occasional Z4', amount: '€2.30', detail: 'Single journey for four zones; the airport-to-central Porto route requires the correct zone count. The Andante Azul support card itself costs €0.60.', sourceLabel: 'Andante – Blue card tariff', sourceUrl: official.portoAndante },
    ],
    passes: [
      { label: 'Andante 24-hour Z2', amount: '€5.35', detail: 'Unlimited journeys within the selected two-zone area for 24 hours; higher zones cost more.', sourceLabel: 'Andante – Blue card tariff', sourceUrl: official.portoAndante },
      { label: 'Andante Tour 1 / Tour 3', amount: '€7.50 / €16.00', detail: 'Unlimited travel across the Andante intermodal network for 24 or 72 consecutive hours. Not valid on the Guindais Funicular or historic trams.', sourceLabel: 'STCP – tourist titles', sourceUrl: official.portoTour },
      { label: 'Porto Card with transport', amount: '1 day €13 · 2 days €20 · 3 days €25 · 4 days €33', detail: 'Official visitor-card FAQ lists these transport-inclusive options. It includes unlimited travel on participating Andante metro/bus/train operators and a 25% discount on one funicular trip; it does not include historic trams. Check the exact card option and included attractions before purchase.', sourceLabel: 'Visit Porto – Port.CARD FAQ', sourceUrl: official.portoCard },
    ],
    taxis: [
      { label: 'Licensed taxis', detail: 'Use a licensed taxi rank or dispatch service and check that the meter is running. A current official Porto airport-to-centre fare estimate was not confirmed in this research batch, so no fixed amount is published; request a live quote or ask the driver for the applicable tariff before departure.', sourceLabel: 'IMT – taxi information', sourceUrl: 'https://www.imt-ip.pt/' },
    ],
    rideHailing: [
      { label: 'Uber', detail: 'Uber confirms 24/7 service in Porto. Fares are dynamic; enter the exact route in the app for a current quote.', sourceLabel: 'Uber – Porto', sourceUrl: 'https://www.uber.com/global/en/r/cities/porto-norte-pt/' },
      { label: 'Bolt', detail: 'Bolt ride-hailing is available in Porto. Check the app for the live route quote and vehicle class.', sourceLabel: 'Bolt – Porto', sourceUrl: 'https://bolt.eu/en/cities/porto/' },
    ],
    caveat: 'Prices checked 29 December 2026. Andante fares are zone-dependent. Confirm the zone sequence and the current tourist-ticket exclusions before boarding.',
  },
  {
    country: 'Brazil', city: 'São Paulo', verifiedAt: '2026-12-29',
    summary: 'São Paulo is a large metropolitan network: Metro and CPTM commuter rail connect with SPTrans municipal buses. Bilhete Único integrates eligible bus and rail journeys; plan around the exact station and district because road traffic can make taxis slow.',
    modes: [
      { label: 'Metro and CPTM commuter rail', detail: 'The rail network is the fastest way across many central and longer-distance corridors. Metro and CPTM have a standard single fare; integration with municipal buses uses Bilhete Único.', sourceLabel: 'Metrô – 2026 fare panel', sourceUrl: official.spMetro },
      { label: 'Airport transfers – Guarulhos (GRU)', detail: 'CPTM Line 13-Jade serves the airport station and connects at Engenheiro Goulart to Line 12; the Airport Express runs from Luz hourly from 05:00 to midnight. A free airport shuttle links the train station with the other terminals.', sourceLabel: 'GRU Airport – train access', sourceUrl: official.spGru },
      { label: 'Airport transfers – Congonhas (CGH)', detail: 'The nearest Metro station is São Judas on Line 1-Blue, about 3 km away; airport buses 609J-10 and 875A-10 connect from the station. Confirm the current bus route before travel.', sourceLabel: 'Aena – Congonhas airport access', sourceUrl: official.spCongonhas },
      { label: 'SPTrans municipal buses', detail: 'Extensive city bus network. A standard bus fare is separate from rail unless using an eligible integrated fare/product.', sourceLabel: 'SPTrans – current fares', sourceUrl: official.spTrans },
      { label: 'Bicycle share and walking', detail: 'Bike Itaú and cycle routes can be useful for selected districts; check dock/app availability and route safety. Walking is practical within neighbourhood clusters, but avoid assuming short map distances mean quick cross-city trips.', sourceLabel: 'Prefeitura de São Paulo – mobility', sourceUrl: 'https://www.prefeitura.sp.gov.br/cidade/secretarias/mobilidade/' },
      { label: 'Night transport', detail: "SPTrans’s Noturno network operates from 00:00 to 04:00, with 151 routes covering all city regions and connections at bus terminals. It is the main municipal public-transport option during the overnight period.", sourceLabel: "SPTrans – Noturno network", sourceUrl: "https://www.sptrans.com.br/noturno" },
    ],
    fares: [
      { label: 'Municipal bus', amount: 'R$5.30', detail: 'Standard adult fare shown by SPTrans; Sunday free-bus programme applies to eligible municipal bus journeys, not all rail services.', sourceLabel: 'SPTrans – fares updated 6 Jan 2026', sourceUrl: official.spTrans },
      { label: 'Metro / CPTM single journey', amount: 'R$5.40', detail: 'Standard adult rail fare shown on the 2026 official fare panel.', sourceLabel: 'Metrô – 2026 fare panel', sourceUrl: official.spMetro },
      { label: 'Bus + Metro/CPTM integration', amount: 'R$9.38', detail: 'Standard integrated fare; eligibility and transfer rules depend on Bilhete Único and the product used.', sourceLabel: 'SPTrans – current fares', sourceUrl: official.spTrans },
    ],
    passes: [
      { label: '24-hour rail pass', amount: 'R$20.50', detail: 'Bilhete Único 24-hour product for the metro/rail system.', sourceLabel: 'Metrô – 2026 fare panel', sourceUrl: official.spMetro },
      { label: '24-hour integrated bus + rail', amount: 'R$27.28', detail: 'Integrated 24-hour product for municipal buses and metro/rail, subject to Bilhete Único conditions.', sourceLabel: 'Metrô – 2026 fare panel', sourceUrl: official.spMetro },
      { label: 'Tourist city pass', amount: 'No official citywide sightseeing pass verified', detail: 'The transport products above are not an attraction pass. Do not market a city pass unless a current official product is found.', sourceLabel: 'SPTrans – current fares', sourceUrl: official.spTrans },
    ],
    taxis: [
      { label: 'Licensed taxis', detail: 'São Paulo has regulated taxi services and official taxi stands. Fares depend on the meter, tariff band and any applicable supplements; this research batch does not have a current municipal fare table to support a sample amount.', sourceLabel: 'Prefeitura de São Paulo – mobility', sourceUrl: 'https://www.prefeitura.sp.gov.br/cidade/secretarias/mobilidade/' },
    ],
    rideHailing: [
      { label: 'Uber / 99', detail: 'Both are used in São Paulo. Uber publishes sample route estimates on its city page, but those examples are route-specific and fluctuate; use the app’s live quote for your exact trip.', sourceLabel: 'Uber – São Paulo city page', sourceUrl: 'https://www.uber.com/global/en/r/cities/sao-paulo-sp-br/' },
    ],
    caveat: 'Prices checked 29 December 2026. Sunday free-bus eligibility and Bilhete Único integration rules must be checked against the current operator conditions.',
  },
  {
    country: 'Colombia', city: 'Medellín', verifiedAt: '2026-12-29',
    summary: 'Medellín’s integrated system includes Metro trains, Metrocable cable cars, the Ayacucho tram, Metroplús BRT and integrated feeder buses. Cívica is the key payment card; a tourist/occasional Cívica card is available, with journey balance purchased separately.',
    modes: [
      { label: 'Metro trains', detail: 'The backbone of the network, connecting central corridors and interchange stations.', sourceLabel: 'Metro de Medellín – users and fares', sourceUrl: official.medellinMetro },
      { label: 'Metrocable', detail: 'Cable-car lines connect hillside neighbourhoods and provide access to some outer districts and Parque Arví. Some tourist excursions have separate entry or card conditions.', sourceLabel: 'Metro de Medellín – how to travel', sourceUrl: 'https://www.metrodemedellin.gov.co/en/users/how-to-travel-in-the-medellin-metro' },
      { label: 'Tram, Metroplús and integrated buses', detail: 'The Ayacucho tram, Metroplús BRT and participating feeder buses connect to the Metro system. Integrated-fare benefits depend on the route and use of Cívica.', sourceLabel: 'Cívica – integrated fares', sourceUrl: 'https://civica.metrodemedellin.gov.co/tarjeta-civica' },
      { label: 'EnCicla bike share', detail: 'Public bicycle-share stations operate in selected corridors. Registration and eligibility rules can apply; check the official system before relying on it as a visitor.', sourceLabel: 'EnCicla – official system', sourceUrl: 'https://encicla.metropol.gov.co/' },
      { label: 'Night transport', detail: "Metro operating hours are 04:30–23:00 Monday–Saturday and 05:00–22:00 Sundays/public holidays; last trains leave Niquía and La Estrella at 22:40 on weekdays/Saturdays and 22:00 on Sundays/holidays. Metrocable Line L has shorter hours. Do not assume the rail/cable network runs overnight.", sourceLabel: "Metro de Medellín – user hours", sourceUrl: "https://www.metrodemedellin.gov.co/usuarios" },
    ],
    fares: [
      { label: 'Cívica eventual / occasional fare', amount: 'From COP 4,400', detail: 'The Metro operator lists COP 4,400 for “al portador y eventual” on integration types 1–4; higher integration types cost more (for example, COP 5,150 for types 5–7 and COP 5,900 for type 8). Check the fare type for the route.', sourceLabel: 'Metro de Medellín – fares', sourceUrl: official.medellinMetro },
      { label: 'Cívica eventual card issue fee', amount: 'COP 12,100', detail: 'One-time issue fee for an occasional Cívica card; trip balance is additional.', sourceLabel: 'Metro de Medellín – how to travel', sourceUrl: official.civica },
    ],
    passes: [
      { label: 'Tourist unlimited day pass', amount: 'No citywide unlimited tourist day pass verified', detail: 'Cívica is a stored-value/integrated fare card, not an unlimited attraction or transport pass. Compare the actual number of trips before loading balance.', sourceLabel: 'Cívica – card information', sourceUrl: 'https://civica.metrodemedellin.gov.co/tarjeta-civica' },
    ],
    taxis: [
      { label: 'Licensed taxis', amount: 'Basic flagfall COP 5,900 · minimum COP 8,300 · airport COP 132,000', detail: 'Medellín’s 2026 official basic-taxi tariff: COP 5,900 initial flagfall, COP 200 per 82 m, COP 300 per 60 seconds waiting and COP 8,300 minimum fare. The basic taxi city–José María Córdova Airport fare is COP 132,000; electric and luxury taxi fares differ.', sourceLabel: 'Medellín Mayor’s Office – 2026 taxi tariff', sourceUrl: official.medellinTaxi },
      { label: 'Airport bus – José María Córdova (MDE)', amount: 'COP 20,000 per adult, one way', detail: 'COMBUSES links the airport with San Diego and other city stops, with services reported 24 hours a day. The bus is usually the lower-cost airport option; check the current stop and schedule before boarding.', sourceLabel: 'COMBUSES – airport bus', sourceUrl: official.medellinAirportBus },
    ],
    rideHailing: [
      { label: 'UberX', amount: 'Sample routes: about COP 15,753–26,936', detail: 'Uber’s Medellín page displays average prices for selected popular destinations (including San Fernando Plaza and Parques de San Carlos). These are not a general 5 km tariff; prices change by route, time, traffic and demand. Enter your exact pickup and destination for a live estimate.', sourceLabel: 'Uber – Medellín city page', sourceUrl: official.uberMedellin },
      { label: 'Uber Taxi (TaxExpress)', amount: 'Average COP 22,348 for a 19-minute ride', detail: 'Uber’s Medellín taxi page gives an average for rides lasting 19 minutes through its TaxExpress taxi partnership. It is a citywide duration average, not a fixed airport or 5 km fare; check the in-app quote.', sourceLabel: 'Uber – Medellín Taxi rates', sourceUrl: 'https://www.uber.com/co/en/r/cities/taxi/medellin-antioquia-co/' },
    ],
    caveat: 'Prices checked 29 December 2026. Colombian peso values are COP. Integrated fare category depends on the full journey; a tourist card issue fee is separate from travel credit.',
  },
  {
    country: 'Japan', city: 'Tokyo', verifiedAt: '2026-12-29',
    summary: 'Tokyo has several separate operators: Tokyo Metro, Toei Subway, JR East, private railways, buses and the Tokyo Monorail. The 24/48/72-hour visitor subway ticket covers Tokyo Metro and Toei Subway only, not JR or every private railway.',
    modes: [
      { label: 'Tokyo Metro and Toei Subway', detail: 'The visitor subway pass covers all lines of these two operators for its chosen duration.', sourceLabel: 'Tokyo Metro – visitor tickets', sourceUrl: official.tokyoSubway },
      { label: 'JR East and private rail', detail: 'JR Yamanote and other JR/private lines are not included in the Tokyo Subway Ticket. Use an IC card or operator ticket for those journeys.', sourceLabel: 'JR East – tickets', sourceUrl: 'https://www.jreast.co.jp/e/' },
      { label: 'Buses and streetcar', detail: 'Toei buses and the Toden Arakawa streetcar are useful in areas not served directly by the subway; subway passes do not automatically cover all bus or JR journeys.', sourceLabel: 'Toei Transportation', sourceUrl: 'https://www.kotsu.metro.tokyo.jp/eng/' },
      { label: 'Airport rail and water transport', detail: 'Tokyo Monorail links Haneda Airport with Hamamatsucho; Narita Airport is served by JR Narita Express and Keisei Skyliner. River and bay boats are mainly sightseeing/limited-route services; check the specific operator timetable.', sourceLabel: 'Tokyo Monorail', sourceUrl: 'https://www.tokyo-monorail.co.jp/english/' },
      { label: 'Bike share and walking', detail: 'Bike-share systems operate in selected wards; check the local app and return-zone rules. Walking is often the easiest way to connect nearby station exits and neighbourhoods.', sourceLabel: 'GO TOKYO – getting around', sourceUrl: 'https://www.gotokyo.org/en/plan/getting-around/' },
      { label: 'Night transport', detail: "There is no general all-night Metro service. Last trains vary by operator, line, station and direction; use the official station timetable/last-train search rather than a citywide cutoff. Tokyo Metro’s published Ueno Ginza Line weekday timetable shows a 00:14 departure toward Asakusa; JR and private rail have separate timetables.", sourceLabel: "Tokyo Metro – station timetable", sourceUrl: "https://www.tokyometro.jp/lang_en/station/timetable.html?dr=b&dt=h&h=0&ln=ginza&m=14&st=ueno" },
    ],
    fares: [
      { label: 'Tokyo Subway Ticket – 24 hours', amount: '¥1,000', detail: 'Adult price; all Tokyo Metro and Toei Subway lines.', sourceLabel: 'Tokyo Metro – visitor tickets', sourceUrl: official.tokyoSubway },
      { label: 'Tokyo Subway Ticket – 48 hours', amount: '¥1,500', detail: 'Adult price; all Tokyo Metro and Toei Subway lines.', sourceLabel: 'Tokyo Metro – visitor tickets', sourceUrl: official.tokyoSubway },
      { label: 'Tokyo Subway Ticket – 72 hours', amount: '¥2,000', detail: 'Adult price; all Tokyo Metro and Toei Subway lines.', sourceLabel: 'Tokyo Metro – visitor tickets', sourceUrl: official.tokyoSubway },
    ],
    passes: [
      { label: 'Tokyo Subway Ticket', amount: '24h ¥1,000 · 48h ¥1,500 · 72h ¥2,000', detail: 'A visitor pass for Tokyo Metro + Toei Subway. Not valid on JR East, most private railways, buses or the Monorail. Check your itinerary before buying.', sourceLabel: 'Tokyo Metro – visitor tickets', sourceUrl: official.tokyoSubway },
    ],
    taxis: [
      { label: 'Standard taxi – Tokyo 23 wards', detail: 'Meter starts at ¥500 for the first 1.0 km, then ¥100 per additional 232 m; when moving below 10 km/h, ¥100 per 1 min 25 sec. A 5 km distance-only illustration is about ¥2,200 before traffic time, pickup fee or tolls. A 20% late-night surcharge applies 22:00–05:00.', sourceLabel: 'Tokyo Hire-Taxi Association – rates', sourceUrl: official.tokyoTaxi },
    ],
    rideHailing: [
      { label: 'Uber Taxi / GO', detail: 'Ride-hailing apps can dispatch licensed taxis. Fares are generally metered or app-quoted according to the product; use the exact pickup and destination for a live estimate. Dispatch/pickup fees can vary by operator.', sourceLabel: 'GO TOKYO – taxis', sourceUrl: 'https://www.gotokyo.org/en/plan/getting-around/taxis/index.html' },
    ],
    caveat: 'Prices checked 29 December 2026. The ¥2,200 taxi example is a distance-only calculation for 5 km in the 23 wards, not a guaranteed quote; congestion, waiting, pickup charges and tolls change the final fare.',
  },
  {
    country: 'Thailand', city: 'Bangkok', verifiedAt: '2026-12-29',
    summary: 'Bangkok’s rail systems are operated separately: BTS Skytrain, MRT, Airport Rail Link and SRT Red Line do not share one universal tourist pass. River express boats and canal boats can bypass road traffic. Check which operator a pass covers before purchasing.',
    modes: [
      { label: 'BTS Skytrain', detail: 'Green Line and extensions serve major shopping and business corridors. Single fares are distance-based; the One-Day Pass is only for the Green Line.', sourceLabel: 'BTS – routes and fares', sourceUrl: 'https://www.bts.co.th/eng/routemap.html' },
      { label: 'MRT Subway', detail: 'Blue and Purple lines provide separate rail coverage and ticketing from BTS. Contactless bank-card acceptance and line rules can vary; check the operator before travel.', sourceLabel: 'Bangkok – transportation overview', sourceUrl: official.bangkokTransport },
      { label: 'Airport Rail Link and SRT Red Line', detail: 'Airport Rail Link serves Suvarnabhumi Airport; SRT Red Line serves Don Mueang and northern corridors. They use separate fares from BTS/MRT.', sourceLabel: 'Bangkok – transportation overview', sourceUrl: official.bangkokTransport },
      { label: 'Buses and BRT', detail: 'BMTA and other bus operators serve routes not covered by rail. The BRT Sathorn–Ratchaphruek route runs on dedicated lanes. Bangkok Metropolitan Administration also operates free BMA Feeder electric buses and boats on selected links to BTS/MRT/ARL and piers; check the active routes.', sourceLabel: 'Invest Bangkok – transport', sourceUrl: official.bangkokTransport },
      { label: 'River and canal boats', detail: 'Chao Phraya river boats and canal boat services can be faster than road transport on suitable corridors. Routes, flags and fares differ by operator.', sourceLabel: 'Bangkok – transportation overview', sourceUrl: official.bangkokTransport },
      { label: 'Motorcycle taxis and tuk-tuks', detail: 'Useful for short last-mile trips, but agree a price before starting if it is not metered/app-quoted. Helmets and road-safety conditions matter.', sourceLabel: 'Thailand – public transportation in Bangkok', sourceUrl: 'https://thailand.go.th/public/guide-book-detail/002_011' },
      { label: 'Night transport', detail: "BTS Skytrain’s published service hours are 06:00–24:00; the last train varies by station and direction. There is no regular all-night BTS service, so plan a taxi/ride-hailing alternative after the last train. Other rail operators have their own timetables.", sourceLabel: "BTS – official service hours", sourceUrl: "https://www.bts.co.th/btsroutes/btsroutes.pdf" },
    ],
    fares: [
      { label: 'BTS One-Day Pass', amount: '฿150', detail: 'Unlimited rides on the BTS Green Line only, on the day of issue/registration. Not valid on MRT, Airport Rail Link or other rail operators.', sourceLabel: 'BTS – One-Day Pass', sourceUrl: official.bangkokBts },
      { label: 'BTS single journey', amount: 'About ฿15–฿62', detail: 'Distance-based fare range shown by Bangkok’s official transport information; extension lines can affect the total. Check the exact station-to-station fare at the operator.', sourceLabel: 'Bangkok – transportation overview', sourceUrl: official.bangkokTransport },
      { label: 'MRT Purple Line', amount: '฿14–฿20', detail: 'Fare range shown by Bangkok’s official transport information; check the exact station pair at the operator.', sourceLabel: 'Bangkok – transportation overview', sourceUrl: official.bangkokTransport },
      { label: 'City bus', amount: 'Starts around ฿8; up to ฿60', detail: 'Bangkok’s official transport guide lists a broad fare range because vehicle type and route vary.', sourceLabel: 'Bangkok – transportation overview', sourceUrl: official.bangkokTransport },
      { label: 'BRT', amount: 'Starts around ฿15', detail: 'BRT fare reference from the official Bangkok transport guide; check the operator for the full route fare.', sourceLabel: 'Bangkok – transportation overview', sourceUrl: official.bangkokTransport },
      { label: 'Motorcycle taxi / tuk-tuk', amount: 'Starts around ฿20 / ฿40', detail: 'Indicative starting figures from the official Bangkok transport guide. Tuk-tuk fares are usually agreed before departure; confirm the price and route first.', sourceLabel: 'Bangkok – transportation overview', sourceUrl: official.bangkokTransport },
      { label: 'MRT fare reference', amount: 'Blue Line ฿16–42', detail: 'Fare band shown by Bangkok’s official investment/tourism information; verify the exact station-to-station fare at the operator.', sourceLabel: 'Bangkok – transportation overview', sourceUrl: official.bangkokTransport },
    ],
    passes: [
      { label: 'BTS One-Day Pass', amount: '฿150', detail: 'Green Line only; not an integrated Bangkok transport pass. Add separate MRT, Airport Rail Link, bus or boat fares as needed.', sourceLabel: 'BTS – One-Day Pass', sourceUrl: official.bangkokBts },
      { label: 'Unified city sightseeing/transport pass', amount: 'No integrated all-network pass verified', detail: 'Do not assume one day pass covers BTS, MRT, airport rail and boats together.', sourceLabel: 'Bangkok – transportation overview', sourceUrl: official.bangkokTransport },
    ],
    taxis: [
      { label: 'Metered taxi', amount: 'About ฿66 for 5 km before traffic time', detail: 'Government tariff: ฿40 first kilometre; ฿6.50/km from 1–10 km; ฿7/km from 10–20 km; ฿8/km from 20–40 km; ฿3/min when stopped or moving at 6 km/h or less. A 5 km free-flow distance calculation is about ฿66. App/phone booking adds ฿20; official airport queue adds ฿50.', sourceLabel: 'Thailand government – Bangkok taxi rates', sourceUrl: official.bangkokTaxi },
    ],
    rideHailing: [
      { label: 'GrabCar / JustGrab', amount: 'About ฿69 for 5 km (distance component)', detail: 'Grab’s published Bangkok base structure: ฿45 for the first 0–2 km, then ฿8/km for km 2–6, ฿7/km for km 6–40 and ฿10/km beyond 40 km. A 5 km distance component is about ฿69; the app’s upfront quote may differ and expressway tolls are extra.', sourceLabel: 'Grab Thailand – 2026 fare calculation', sourceUrl: official.grabThailand },
      { label: 'GrabTaxi', detail: 'Metered taxi dispatched through Grab; the official Grab Thailand 2026 fare guide says the meter fare is charged plus an app booking fee of about ฿20.', sourceLabel: 'Grab Thailand – 2026 fare calculation', sourceUrl: official.grabThailand },
    ],
    caveat: 'Prices checked 29 December 2026. BTS and MRT are separate operators. Traffic, tolls, time-based charges and booking fees can materially change taxi/ride-hailing totals.',
  },
  {
    country: 'Vietnam', city: 'Hanoi', verifiedAt: '2026-12-29',
    summary: 'Hanoi has two urban metro lines, an extensive bus network and a growing integrated ticket system. GrabCar and GrabBike are practical for door-to-door trips; motorbike traffic and crossing conditions require extra care.',
    modes: [
      { label: 'Hanoi Metro', detail: 'The Cat Linh–Ha Dong and Nhon–Hanoi Station routes are operating; check the live route map and service notices because the lines do not reach every tourist district.', sourceLabel: 'Hanoi Metro – station and fare information', sourceUrl: official.hanoiMetro },
      { label: 'Public buses and BRT', detail: 'Subsidised city buses and the BRT corridor cover many districts not directly served by metro. Integrated electronic tickets can be used across eligible bus and metro services.', sourceLabel: 'DTiNews – integrated ticket rollout', sourceUrl: official.hanoiIntegrated },
      { label: 'Airport express bus 86', detail: 'Hanoibus route 86 links Noi Bai Airport with Hanoi Railway Station via the Old Quarter area. The operator publishes the route and fare; check the latest timetable and terminal stop before travel.', sourceLabel: 'Hanoibus – route 86', sourceUrl: official.hanoiAirportBus },
      { label: 'Taxis and motorcycle taxis', detail: 'Use a reputable app or a clearly marked licensed taxi. Confirm the vehicle and fare method in the app; do not accept unsolicited rides from touts.', sourceLabel: 'Grab Vietnam – transport services', sourceUrl: 'https://www.grab.com/vn/en/transport/' },
      { label: 'Walking and cycling', detail: 'Walking is practical in the Old Quarter and around Hoan Kiem Lake, but pavements are often obstructed. Shared cycling is less comprehensive than in many European cities; check local availability rather than assuming docked bike share.', sourceLabel: 'Visit Hanoi – getting around', sourceUrl: 'https://visithanoi.hanoi.gov.vn/' },
      { label: 'Night transport', detail: "No reliable all-night city public-transport service was verified in this research pass. Metro and bus last departures are route-specific; check the operator timetable before travelling late. Treat app-based car/motorbike rides as a separate, live-priced option rather than assuming a night bus runs.", sourceLabel: "Hanoi Metro – official service information", sourceUrl: "https://metrohanoi.vn/" },
    ],
    fares: [
      { label: 'Metro single journey', amount: 'VND 9,000–19,000', detail: 'Distance-based fare range shown by Hanoi Metro.', sourceLabel: 'Hanoi Metro – fare table', sourceUrl: official.hanoiFare },
      { label: 'Metro day / week pass', amount: 'VND 40,000 / 160,000', detail: 'Unlimited journeys for one operating day or seven operating days on the metro line covered by the ticket; this is not the same as the integrated bus + metro pass.', sourceLabel: 'Hanoi Metro – ticket types', sourceUrl: official.hanoiTicketTypes },
      { label: 'Airport express bus 86', amount: 'VND 45,000 one way', detail: 'Hanoibus route 86 between Noi Bai Airport and Hanoi Railway Station via the central area. Check the operator timetable and terminal stop before travel.', sourceLabel: 'Hanoibus – route 86', sourceUrl: official.hanoiAirportBus },
    ],
    passes: [
      { label: 'Integrated bus + metro day pass', amount: 'VND 50,000', detail: 'Reported by the Public Transport Management and Operation Centre as valid on subsidised buses and both metro lines from 1 October 2026.', sourceLabel: 'DTiNews / TTXVN – integrated ticket', sourceUrl: official.hanoiIntegrated },
      { label: 'Integrated bus + metro 7-day pass', amount: 'VND 200,000', detail: 'Reported as valid across subsidised buses and both metro lines; confirm current availability in the official ticket app before purchase.', sourceLabel: 'DTiNews / TTXVN – integrated ticket', sourceUrl: official.hanoiIntegrated },
    ],
    taxis: [
      { label: 'Metered taxi', detail: 'Use a licensed taxi or book through GrabTaxi. A single current official Hanoi taxi meter tariff was not confirmed in this research batch, so no fixed citywide 5 km estimate is shown.', sourceLabel: 'Grab Vietnam – GrabTaxi', sourceUrl: 'https://www.grab.com/vn/en/transport/taxi/' },
    ],
    rideHailing: [
      { label: 'GrabCar 4-seat', amount: '5 km distance component ≈ VND 50,500 + VND 400/min', detail: 'Published Hanoi tariff table: VND 25,000 for the first 2 km, then VND 8,500/km plus VND 400/min. This illustration excludes time component and any dynamic pricing; check the exact upfront app quote.', sourceLabel: 'Grab Vietnam – GrabCar fares', sourceUrl: official.grabVietnam },
      { label: 'GrabCar 7-seat', amount: '5 km distance component ≈ VND 60,000 + VND 1,000/min', detail: 'Published Hanoi tariff table: VND 30,000 for the first 2 km, then VND 10,000/km plus VND 1,000/min. This illustration excludes time component and any dynamic pricing; check the exact upfront app quote.', sourceLabel: 'Grab Vietnam – GrabCar fares', sourceUrl: official.grabVietnam },
      { label: 'GrabBike', detail: 'Motorbike ride-hailing is available in Hanoi. Fare is route- and demand-dependent; check the live app quote and wear the supplied helmet.', sourceLabel: 'Grab Vietnam – transport services', sourceUrl: 'https://www.grab.com/vn/en/transport/' },
    ],
    caveat: 'Prices checked 29 December 2026. VND fares can change and ride-hailing is demand-priced. The integrated pass rollout is sourced to a news report quoting the city transport authority; confirm in the official ticket app before relying on it.',
  },

  {
    country: 'Italy', city: 'Rome', verifiedAt: '2026-12-29',
    summary: 'Rome’s integrated Metrebus urban network combines Metro, buses, trams, trolleybuses and selected urban regional rail. The standard BIT ticket is valid for 100 minutes; time-based tickets cover unlimited eligible urban journeys. Fiumicino airport express rail is excluded from these city tickets.',
    modes: [
      { label: 'Metro', detail: 'Three Metro lines (A, B/B1 and C) form the backbone of longer cross-city trips. A BIT allows one Metro journey, including line changes under the stated turnstile rules.', sourceLabel: 'ATAC – tickets and conditions', sourceUrl: 'https://atac.roma.it/customer-experience/condizioni-generali-di-trasporto/biglietti-e-abbonamenti' },
      { label: 'Buses, trams and trolleybuses', detail: 'ATAC operates the city surface network. Tickets must be validated; use official live service notices for diversions and night routes.', sourceLabel: 'ATAC – tickets and passes', sourceUrl: 'https://atac.roma.it/en/tickets-and-passes' },
      { label: 'Urban regional rail', detail: 'Eligible Metrebus tickets cover urban sections of specified Trenitalia regional trains and Rome urban rail lines. The standard ticket does not cover the Fiumicino Leonardo Express or dedicated Fiumicino airport coach links.', sourceLabel: 'ATAC – tickets and conditions', sourceUrl: 'https://atac.roma.it/customer-experience/condizioni-generali-di-trasporto/biglietti-e-abbonamenti' },
      { label: 'Airport connections', detail: 'Ciampino bus routes 520 and 720 are included in eligible Metrebus tickets. Fiumicino airport rail/coach connections require separate tickets.', sourceLabel: 'ATAC – BIT ticket rules', sourceUrl: 'https://atac.roma.it/en/tickets-and-passes' },
      { label: 'Night buses', detail: 'Night bus routes replace Metro A, B/B1 and C after the last trains. The Piano Roma Notte strengthens NMA, NMB, NMB1 and NMC on Saturday nights; frequencies and routes vary by day, so check the live ATAC timetable.', sourceLabel: 'Roma Servizi per la Mobilità – Piano Roma Notte', sourceUrl: 'https://romamobilita.it/primo-piano/piano-roma-notte-potenziati-i-bus-notturni-e-a-bordo-salgono-gli-assistenti-atac/' },
      { label: 'Shared e-bikes and e-scooters', detail: 'Roma Servizi per la Mobilità lists Dott and Lime as authorised operators for shared e-bikes and e-scooters in its December 2026 update. Vehicle availability and prices are app-based and change by operator and trip.', sourceLabel: 'Roma Servizi per la Mobilità – sharing mobility', sourceUrl: 'https://romamobilita.it/muoversi-a-roma/mobilita-sharing/' },
      { label: 'Car and scooter sharing', detail: 'The municipal mobility page lists Free2move for free-floating car sharing and Cooltra for authorised scooter sharing. Check each operator app for live vehicle availability, licence requirements and prices.', sourceLabel: 'Roma Servizi per la Mobilità – sharing mobility', sourceUrl: 'https://romamobilita.it/muoversi-a-roma/mobilita-sharing/' },
      { label: 'Cycling and walking', detail: 'The city reports a cycle network of about 426 km; cycling is practical on suitable routes but traffic and road conditions vary. Folding-bike and conventional-bike rules apply on public transport.', sourceLabel: 'Roma Servizi per la Mobilità – cycling', sourceUrl: 'https://romamobilita.it/muoversi-a-roma/bicicletta/' },
    ],
    fares: [
      { label: 'BIT integrated time ticket', amount: '€1.50', detail: 'Valid 100 minutes from first validation; one Metro journey and eligible urban bus/tram/rail use within the stated rules.', sourceLabel: 'ATAC – BIT', sourceUrl: 'https://atac.roma.it/en/tickets-and-passes' },
    ],
    passes: [
      { label: 'ROMA 24H', amount: '€8.50', detail: 'Unlimited eligible journeys for 24 hours from first validation within Rome’s urban territory.', sourceLabel: 'ATAC – tickets and passes', sourceUrl: 'https://atac.roma.it/en/tickets-and-passes' },
      { label: 'ROMA 48H', amount: '€15.00', detail: 'Unlimited eligible journeys for 48 hours from first validation. Fiumicino airport express services are excluded.', sourceLabel: 'ATAC – ROMA 48H', sourceUrl: 'https://www.atac.roma.it/en/tickets-and-passes/roma48h' },
      { label: 'ROMA 72H', amount: '€22.00', detail: 'Unlimited eligible journeys for 72 hours from first validation within Rome’s urban territory.', sourceLabel: 'ATAC – tickets and passes', sourceUrl: 'https://atac.roma.it/en/tickets-and-passes' },
      { label: 'CIS weekly integrated card', amount: '€29.00', detail: 'Unlimited eligible journeys for seven days, through midnight of the seventh day including the validation date.', sourceLabel: 'ATAC – tickets and passes', sourceUrl: 'https://atac.roma.it/en/tickets-and-passes' },
      { label: 'Roma Pass 48 Hours', amount: '€38.00', detail: 'Includes 48 hours of unlimited eligible urban public transport, one free museum/archaeological site/experience and reduced admission to other participating sites. Fiumicino airport transfers are excluded.', sourceLabel: 'Roma Pass – official tourist card', sourceUrl: 'https://www.turismoroma.it/en/page/roma-pass' },
      { label: 'Roma Pass 72 Hours', amount: '€62.90', detail: 'Includes 72 hours of unlimited eligible urban public transport, two free museums/archaeological sites/experiences and reduced admission to other participating sites. Fiumicino airport transfers are excluded.', sourceLabel: 'Roma Pass – official tourist card', sourceUrl: 'https://www.turismoroma.it/en/page/roma-pass' },
    ],
    taxis: [
      { label: 'Licensed metered taxi – standard journey reference', amount: '€13.10 for a standard 5 km trip', detail: 'The Municipality’s published standard-ride reference is 5 km with five minutes of non-consecutive waiting on a weekday, daytime, one passenger without luggage. It is a tariff reference, not a guaranteed quote for every route.', sourceLabel: 'Comune di Roma – taxi tariff 2026', sourceUrl: 'https://www.comune.roma.it/web-resources/cms/documents/TariffarioTaxi_giugno2026.pdf' },
    ],
    rideHailing: [
      { label: 'Uber / app-based rides', detail: 'A fixed citywide 5 km or 10 km fare is not published as a stable tariff. Prices vary by pickup, destination, traffic and demand; use the live in-app quote and compare it with a licensed metered taxi.', sourceLabel: 'Uber – Rome', sourceUrl: 'https://www.uber.com/global/en/r/cities/rome-lazio-it/' },
    ],
    caveat: 'Prices checked 29 December 2026. Tickets cover only the stated Rome urban territory; airport express services to Fiumicino are separate. Taxi standard-ride value is an official reference scenario, not a guaranteed fare.',
  },
  {
    country: 'Italy', city: 'Milan', verifiedAt: '2026-12-29',
    summary: 'Milan’s integrated Mi1–Mi3 ticketing covers the metro, buses, trams, trolleybuses and eligible urban S-line rail services. M4 connects the city with Linate Airport. Malpensa and Bergamo airports are outside the city ticket zone.',
    modes: [
      { label: 'Metro', detail: 'Five metro lines serve the city and suburbs; M4 connects central Milan with Linate Airport. Check ATM service notices for works and late-night changes.', sourceLabel: 'ATM – tickets and travel', sourceUrl: 'https://www.atm.it/EN/VIAGGIACONNOI/BIGLIETTI/Pages/tickets_milan.aspx' },
      { label: 'Trams and buses', detail: 'ATM operates an extensive tram and bus network. The Mi1–Mi3 ticket permits multiple surface journeys within its validity period.', sourceLabel: 'ATM – how to get around', sourceUrl: 'https://www.atm.it/EN/VIAGGIACONNOI/BIGLIETTI/Pages/HowtogetaroundMilanbypublictransport.aspx' },
      { label: 'Trolleybuses', detail: 'Trolleybus services are included in the integrated Mi1–Mi3 urban ticket system.', sourceLabel: 'ATM – how to get around', sourceUrl: 'https://www.atm.it/EN/VIAGGIACONNOI/BIGLIETTI/Pages/HowtogetaroundMilanbypublictransport.aspx' },
      { label: 'Suburban S lines and urban rail', detail: 'Eligible S-line and Trenord urban sections are included in Mi1–Mi3 tickets. Check the fare zones before travelling beyond the city area.', sourceLabel: 'ATM – how to get around', sourceUrl: 'https://www.atm.it/EN/VIAGGIACONNOI/BIGLIETTI/Pages/HowtogetaroundMilanbypublictransport.aspx' },
      { label: 'Airport links', detail: 'M4 serves Linate Airport. Malpensa and Orio al Serio require separate rail, coach or fixed-fare taxi connections.', sourceLabel: 'YesMilano – public transport', sourceUrl: 'https://www.yesmilano.it/en/subway-trams-and-buses' },
      { label: 'Bike sharing – BikeMi', detail: 'Station-based standard and electric bike sharing. Daily, weekly and annual subscriptions are available; usage fees depend on bike type and trip duration.', sourceLabel: 'BikeMi – how it works and prices', sourceUrl: 'https://bikemi.com/en/how-it-works' },
      { label: 'Night network', detail: 'Every night, NM1–NM4 buses replace metro lines after closing; trolleybus 90/91 also runs overnight. Additional N lines serve weekend nights and Radiobus neighbourhood services run nightly 22:00–02:00. Mi1–Mi3 tickets are accepted.', sourceLabel: 'ATM – night network', sourceUrl: 'https://www.atm.it/EN/ALTRISERVIZI/TRASPORTO/Pages/rete_notturna.aspx' },
    ],
    fares: [
      { label: 'Mi1–Mi3 single ticket', amount: '€2.20', detail: 'Valid 90 minutes from first validation; allows multiple surface journeys and metro entry/exit/re-entry within the stated fare zone.', sourceLabel: 'ATM – tickets for Milan', sourceUrl: 'https://www.atm.it/EN/VIAGGIACONNOI/BIGLIETTI/Pages/tickets_milan.aspx' },
    ],
    passes: [
      { label: 'Mi1–Mi3 24-hour ticket', amount: '€7.60', detail: 'Unlimited journeys for 24 hours from first validation.', sourceLabel: 'ATM – tickets for Milan', sourceUrl: 'https://www.atm.it/EN/VIAGGIACONNOI/BIGLIETTI/Pages/tickets_milan.aspx' },
      { label: 'Mi1–Mi3 3-day ticket', amount: '€15.50', detail: 'Unlimited journeys for three consecutive days from first validation, until the end of service on the third day (around 03:45 the following morning).', sourceLabel: 'ATM – tickets for Milan', sourceUrl: 'https://www.atm.it/EN/VIAGGIACONNOI/BIGLIETTI/Pages/tickets_milan.aspx' },
      { label: 'Mi1–Mi3 10-trip carnet', amount: '€19.50', detail: 'Ten 90-minute tickets; one ticket cannot be used by multiple people at the same time.', sourceLabel: 'ATM – tickets for Milan', sourceUrl: 'https://www.atm.it/EN/VIAGGIACONNOI/BIGLIETTI/Pages/tickets_milan.aspx' },
      { label: 'BikeMi daily subscription', amount: '€4.50 plus usage fees', detail: 'Valid 24 hours from first pick-up, unlimited trips up to two hours each. Standard bike use is free for 3–30 minutes per trip; longer and electric-bike use incur additional charges.', sourceLabel: 'BikeMi – how it works and prices', sourceUrl: 'https://bikemi.com/en/how-it-works' },
      { label: 'BikeMi weekly subscription', amount: '€9 plus usage fees', detail: 'Valid seven days from first use, unlimited trips up to two hours each. Usage fees depend on bike type and duration.', sourceLabel: 'BikeMi – subscriptions', sourceUrl: 'https://bikemi.com/en/buy' },
      { label: 'YesMilano City Pass Flash', amount: '€39.90', detail: '24-hour pass with 24-hour public transport, one Duomo activity of choice, one additional activity of choice and participating free museums/discounts.', sourceLabel: 'YesMilano City Pass – official', sourceUrl: 'https://citypass.yesmilano.it/en' },
      { label: 'YesMilano City Pass Standard', amount: '€60.00', detail: 'Three consecutive days of public transport, Duomo with stairs, Sforza Castle and a set of civic museums, plus one premium activity of choice.', sourceLabel: 'YesMilano City Pass – official', sourceUrl: 'https://citypass.yesmilano.it/en' },
      { label: 'YesMilano City Pass All Inclusive', amount: '€90.00', detail: 'Three consecutive days of public transport and access to the full listed attraction bundle, including Duomo with lift and a wider museum collection.', sourceLabel: 'YesMilano City Pass – official', sourceUrl: 'https://citypass.yesmilano.it/en' },
    ],
    taxis: [
      { label: 'Licensed taxi – weekday daytime estimate', amount: 'About €10.70 for 5 km / €17.30 for 10 km', detail: 'Calculated from the municipal tariff’s €4.10 weekday daytime start plus €1.32/km in the initial tariff band. These are distance-only illustrations before traffic time, waiting, extras or later tariff progressions; the taximeter is authoritative.', sourceLabel: 'Comune di Milano – taxi tariff', sourceUrl: 'https://www.comune.milano.it/documents/20118/68224/Tariffario%2BTaxi%2B%28agg.%2Bluglio%2B2024%29.pdf/a0372f46-b96d-11f6-3e03-9420e4f0cfd7?download=true&version=1.0' },
      { label: 'Airport fixed fares', amount: 'Malpensa–Milan €114; Bergamo–Milan €128', detail: 'Published fixed tariffs for direct airport-to-city journeys; confirm the destination boundary and conditions before boarding.', sourceLabel: 'Regione Lombardia – taxi fares', sourceUrl: 'https://www.regione.lombardia.it/infrastrutture-trasporti-e-mobilita/taxi-collegamenti-aeroportuali-e-noleggio/servizio-e-tariffe-taxi-nel-bacino-aeroportuale' },
    ],
    rideHailing: [
      { label: 'Uber / app-based rides', detail: 'A fixed citywide fare is not published. Use the live app quote for the exact route and time; compare it with the regulated taxi meter or published airport fixed fare.', sourceLabel: 'Uber – Milan', sourceUrl: 'https://www.uber.com/global/en/r/cities/milan-lombardia-it/' },
    ],
    caveat: 'Prices checked 29 December 2026. The 24-hour and 3-day tickets are integrated public-transport tickets, not attraction passes. Taxi estimates are derived from the published meter parameters and exclude traffic time; airport fixed fares have their own route conditions.',
  },
  {
    country: 'Italy', city: 'Florence', verifiedAt: '2026-12-29',
    summary: 'Florence is compact enough to walk around the historic centre. The main public transport options are Autolinee Toscane urban buses and GEST tram lines T1/T2; the T2 tram serves the airport. There is no verified all-network multi-day tourist pass in this research pass.',
    modes: [
      { label: 'Tramway T1 and T2', detail: 'GEST operates the tram network. T2 connects Amerigo Vespucci Airport with the city centre; use the shared Florence urban ticket.', sourceLabel: 'GEST – tickets', sourceUrl: 'https://www.gestramvia.it/biglietti/' },
      { label: 'Urban buses', detail: 'Autolinee Toscane operates urban buses. The Florence urban ticket is valid for 90 minutes and is shared with the tram network.', sourceLabel: 'Autolinee Toscane – service charter 2026', sourceUrl: 'https://files.at-bus.it/s3fs-public/documents/AT_Carta_Servizi_2026.pdf' },
      { label: 'Regional rail within the urban area', detail: 'The Florence urban ticket also covers specified urban sections of regional trains and listed city stations, subject to the operator’s fare rules. Do not assume it covers every regional journey.', sourceLabel: 'Autolinee Toscane – service charter 2026', sourceUrl: 'https://files.at-bus.it/s3fs-public/documents/AT_Carta_Servizi_2026.pdf' },
      { label: 'Bike sharing – RideMovi', detail: 'The Municipality reported that 500 new conventional RideMovi bikes entered service in June 2026, replacing the older fleet. Availability and prices are shown in the operator app.', sourceLabel: 'Comune di Firenze – bike sharing update', sourceUrl: 'https://www.comune.firenze.it/istruzione/istruzione/novita/area-stampa/comunicati-stampa/bike-sharing-arrivano-le-nuove-500-bici-muscolari' },
      { label: 'Night buses', detail: 'The winter 2026 night network runs daily from 22:00 to 02:00, with final departures from termini at 01:00. The city describes 24 lines in total, including newly redesigned routes and existing late services. Seasonal routes and timetables should be checked before relying on them.', sourceLabel: 'Comune di Firenze – night bus network', sourceUrl: 'https://www.comune.firenze.it/novita/notizie/bus-anche-di-notte' },
      { label: 'Walking', detail: 'The historic centre is walkable; account for pedestrian-only streets, cobbles, crowds and restricted vehicle-access zones.', sourceLabel: 'Destination Florence', sourceUrl: 'https://www.destinationflorence.com/' },
    ],
    fares: [
      { label: 'Urbano capoluogo Firenze', amount: '€2.00', detail: 'One urban ticket valid for 90 minutes on the eligible city bus and tram network. Contactless payment is available on eligible vehicles.', sourceLabel: 'GEST – tickets', sourceUrl: 'https://www.gestramvia.it/biglietti/' },
      { label: '10-journey carnet', amount: '€18.20', detail: 'Ten separate 90-minute urban tickets. Check the operator rules for use by groups travelling together.', sourceLabel: 'GEST – tickets', sourceUrl: 'https://www.gestramvia.it/biglietti/' },
    ],
    passes: [
      { label: 'Multi-day city transport pass', amount: 'No 24-hour or multi-day tourist pass verified', detail: 'The official GEST fare list shows single, 10-journey and longer-term commuter products; no 24-hour or multi-day visitor pass was verified in this research pass.', sourceLabel: 'GEST – tickets', sourceUrl: 'https://www.gestramvia.it/biglietti/' },
    ],
    taxis: [
      { label: 'Licensed taxi – tariff reference', amount: 'Daytime start €3.80; minimum fare €5.80', detail: 'The municipal tariff PDF lists weekday start €3.80, Sunday/holiday €6.10 and night €7.70; minimum fares are €5.80, €8.10 and €9.70 respectively. Metered distance/time charges and supplements apply; no fixed 5 km citywide quote is asserted.', sourceLabel: 'Comune di Firenze – taxi tariff', sourceUrl: 'https://www.destinationflorence.com/sites/default/files/2026-11/TARIFFARIO_TAXI_2026_1.pdf' },
    ],
    rideHailing: [
      { label: 'App-based taxi booking', detail: 'Florence taxi services list local booking channels such as appTaxi and RadioTaxi. No stable citywide app fare is published; request a quote or use the meter.', sourceLabel: 'Comune di Firenze – taxi tariff and contacts', sourceUrl: 'https://www.destinationflorence.com/sites/default/files/2026-11/TARIFFARIO_TAXI_2026_1.pdf' },
    ],
    caveat: 'Prices checked 29 December 2026. Florence’s urban ticket is shared by eligible buses and trams; regional train use is limited to the specified urban sections. Taxi figures are tariff parameters, not a fixed 5 km fare.',
  },
]; 

const cityKey = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ');

export const cityTransportResearchFor = (country: string, city: string) =>
  CITY_TRANSPORT_RESEARCH.find((entry) =>
    cityKey(entry.country) === cityKey(country)
    && cityKey(entry.city) === cityKey(city)
  );
