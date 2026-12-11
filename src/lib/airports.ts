// Major airports offered as suggestions in the flight search. Any other airport can be typed as its 3-letter code.
const TABLE = `LIS|Lisbon|Portugal
OPO|Porto|Portugal
FAO|Faro|Portugal
FNC|Funchal, Madeira|Portugal
PDL|Ponta Delgada, Azores|Portugal
MAD|Madrid|Spain
BCN|Barcelona|Spain
AGP|Málaga|Spain
PMI|Palma de Mallorca|Spain
IBZ|Ibiza|Spain
ALC|Alicante|Spain
VLC|Valencia|Spain
SVQ|Seville|Spain
BIO|Bilbao|Spain
TFS|Tenerife South|Spain
LPA|Gran Canaria|Spain
ACE|Lanzarote|Spain
FUE|Fuerteventura|Spain
MAH|Menorca|Spain
SCQ|Santiago de Compostela|Spain
CDG|Paris Charles de Gaulle|France
ORY|Paris Orly|France
NCE|Nice|France
LYS|Lyon|France
MRS|Marseille|France
TLS|Toulouse|France
BOD|Bordeaux|France
NTE|Nantes|France
LHR|London Heathrow|United Kingdom
LGW|London Gatwick|United Kingdom
STN|London Stansted|United Kingdom
LTN|London Luton|United Kingdom
LCY|London City|United Kingdom
MAN|Manchester|United Kingdom
EDI|Edinburgh|United Kingdom
GLA|Glasgow|United Kingdom
BHX|Birmingham|United Kingdom
BRS|Bristol|United Kingdom
NCL|Newcastle|United Kingdom
LPL|Liverpool|United Kingdom
BFS|Belfast|United Kingdom
DUB|Dublin|Ireland
ORK|Cork|Ireland
SNN|Shannon|Ireland
FCO|Rome Fiumicino|Italy
CIA|Rome Ciampino|Italy
MXP|Milan Malpensa|Italy
LIN|Milan Linate|Italy
BGY|Milan Bergamo|Italy
VCE|Venice|Italy
NAP|Naples|Italy
BLQ|Bologna|Italy
FLR|Florence|Italy
PSA|Pisa|Italy
CTA|Catania|Italy
PMO|Palermo|Italy
BRI|Bari|Italy
CAG|Cagliari|Italy
OLB|Olbia|Italy
TRN|Turin|Italy
FRA|Frankfurt|Germany
MUC|Munich|Germany
BER|Berlin|Germany
HAM|Hamburg|Germany
DUS|Düsseldorf|Germany
CGN|Cologne|Germany
STU|Stuttgart|Germany
AMS|Amsterdam|Netherlands
EIN|Eindhoven|Netherlands
BRU|Brussels|Belgium
CRL|Brussels Charleroi|Belgium
LUX|Luxembourg|Luxembourg
ZRH|Zurich|Switzerland
GVA|Geneva|Switzerland
BSL|Basel|Switzerland
VIE|Vienna|Austria
SZG|Salzburg|Austria
INN|Innsbruck|Austria
CPH|Copenhagen|Denmark
ARN|Stockholm|Sweden
GOT|Gothenburg|Sweden
OSL|Oslo|Norway
BGO|Bergen|Norway
HEL|Helsinki|Finland
KEF|Reykjavik|Iceland
PRG|Prague|Czechia
BUD|Budapest|Hungary
WAW|Warsaw|Poland
KRK|Kraków|Poland
GDN|Gdańsk|Poland
OTP|Bucharest|Romania
SOF|Sofia|Bulgaria
BEG|Belgrade|Serbia
ZAG|Zagreb|Croatia
SPU|Split|Croatia
DBV|Dubrovnik|Croatia
LJU|Ljubljana|Slovenia
TIA|Tirana|Albania
TIV|Tivat|Montenegro
SKP|Skopje|North Macedonia
RIX|Riga|Latvia
TLL|Tallinn|Estonia
VNO|Vilnius|Lithuania
BTS|Bratislava|Slovakia
ATH|Athens|Greece
SKG|Thessaloniki|Greece
JTR|Santorini|Greece
JMK|Mykonos|Greece
HER|Heraklion, Crete|Greece
CHQ|Chania, Crete|Greece
RHO|Rhodes|Greece
CFU|Corfu|Greece
KGS|Kos|Greece
ZTH|Zakynthos|Greece
LCA|Larnaca|Cyprus
PFO|Paphos|Cyprus
MLA|Malta|Malta
IST|Istanbul|Türkiye
SAW|Istanbul Sabiha Gökçen|Türkiye
AYT|Antalya|Türkiye
DLM|Dalaman|Türkiye
BJV|Bodrum|Türkiye
ADB|Izmir|Türkiye
DXB|Dubai|United Arab Emirates
AUH|Abu Dhabi|United Arab Emirates
DOH|Doha|Qatar
TLV|Tel Aviv|Israel
AMM|Amman|Jordan
CAI|Cairo|Egypt
HRG|Hurghada|Egypt
SSH|Sharm El Sheikh|Egypt
RAK|Marrakech|Morocco
CMN|Casablanca|Morocco
AGA|Agadir|Morocco
FEZ|Fez|Morocco
TNG|Tangier|Morocco
TUN|Tunis|Tunisia
CPT|Cape Town|South Africa
JNB|Johannesburg|South Africa
NBO|Nairobi|Kenya
ZNZ|Zanzibar|Tanzania
MRU|Mauritius|Mauritius
SEZ|Mahé|Seychelles
SID|Sal|Cape Verde
DSS|Dakar|Senegal
BKK|Bangkok Suvarnabhumi|Thailand
DMK|Bangkok Don Mueang|Thailand
HKT|Phuket|Thailand
CNX|Chiang Mai|Thailand
KBV|Krabi|Thailand
USM|Koh Samui|Thailand
SIN|Singapore|Singapore
KUL|Kuala Lumpur|Malaysia
DPS|Bali Denpasar|Indonesia
CGK|Jakarta|Indonesia
HAN|Hanoi|Vietnam
SGN|Ho Chi Minh City|Vietnam
DAD|Da Nang|Vietnam
MNL|Manila|Philippines
CEB|Cebu|Philippines
PNH|Phnom Penh|Cambodia
HKG|Hong Kong|Hong Kong
NRT|Tokyo Narita|Japan
HND|Tokyo Haneda|Japan
KIX|Osaka Kansai|Japan
ICN|Seoul Incheon|South Korea
PEK|Beijing|China
PVG|Shanghai Pudong|China
TPE|Taipei|Taiwan
DEL|Delhi|India
BOM|Mumbai|India
GOI|Goa|India
CMB|Colombo|Sri Lanka
MLE|Malé|Maldives
KTM|Kathmandu|Nepal
JFK|New York JFK|United States
EWR|New York Newark|United States
LAX|Los Angeles|United States
SFO|San Francisco|United States
MIA|Miami|United States
MCO|Orlando|United States
ORD|Chicago O'Hare|United States
BOS|Boston|United States
IAD|Washington Dulles|United States
LAS|Las Vegas|United States
SEA|Seattle|United States
YYZ|Toronto|Canada
YVR|Vancouver|Canada
YUL|Montreal|Canada
MEX|Mexico City|Mexico
CUN|Cancún|Mexico
HAV|Havana|Cuba
PUJ|Punta Cana|Dominican Republic
SJO|San José|Costa Rica
PTY|Panama City|Panama
BOG|Bogotá|Colombia
CTG|Cartagena|Colombia
MDE|Medellín|Colombia
LIM|Lima|Peru
CUZ|Cusco|Peru
GRU|São Paulo|Brazil
GIG|Rio de Janeiro|Brazil
EZE|Buenos Aires|Argentina
SCL|Santiago|Chile
SYD|Sydney|Australia
MEL|Melbourne|Australia
BNE|Brisbane|Australia
PER|Perth|Australia
AKL|Auckland|New Zealand
ZQN|Queenstown|New Zealand
NAN|Nadi|Fiji`;

export type Airport = { code: string; city: string; country: string };
export const AIRPORTS: Airport[] = TABLE.split('\n').flatMap((line) => { const [code, city, country] = line.split('|'); return code && city && country ? [{ code, city, country }] : []; });

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

// "Lisbon (LIS)" for a known airport, or just the code for any other.
export function airportLabel(code: string): string {
  const found = AIRPORTS.find((a) => a.code === code);
  return found ? `${found.city} (${found.code})` : code;
}

// Turns what was typed into an airport code: a suggestion, a bare 3-letter code, or the exact name of a listed city. '' when it is none of those.
export function resolveAirport(text: string): string {
  const inBrackets = /\(([A-Za-z]{3})\)/.exec(text);
  if (inBrackets?.[1]) return inBrackets[1].toUpperCase();
  const typed = text.trim();
  if (/^[A-Za-z]{3}$/.test(typed)) return typed.toUpperCase();
  const name = plain(typed);
  if (!name) return '';
  const matches = AIRPORTS.filter((a) => plain(a.city) === name || plain(a.city).startsWith(`${name} `) || plain(a.city).startsWith(`${name},`));
  return matches.length === 1 ? (matches[0]?.code ?? '') : '';
}
