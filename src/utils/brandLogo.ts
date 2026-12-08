import { BRAND_LOGO_FILES } from './brandLogoFiles'

// Brands are free text (a shop can add its own), so the logo is found by name, not by an id.
function normalize(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9а-яё]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const FILE_BY_SLUG = new Map(BRAND_LOGO_FILES.map((file) => [file.replace(/\.[^.]+$/, ''), file] as const))

// Spellings people actually type that differ from the file name: short forms and the Russian names of the common brands.
const ALIAS_SOURCES: Record<string, string[]> = {
  'mercedes-benz': ['mercedes', 'mercedes benz', 'mb', 'мерседес', 'мерседес бенц', 'мерседес-бенц'],
  volkswagen: ['vw', 'фольксваген'],
  chevrolet: ['chevy', 'шевроле'],
  lada: ['vaz', 'ваз', 'лада', 'жигули'],
  uaz: ['уаз'],
  gaz: ['газ'],
  kamaz: ['камаз'],
  maz: ['маз'],
  kraz: ['краз'],
  zaz: ['заз'],
  toyota: ['тойота'],
  lexus: ['лексус'],
  nissan: ['ниссан'],
  infiniti: ['инфинити'],
  honda: ['хонда'],
  acura: ['акура'],
  mazda: ['мазда'],
  subaru: ['субару'],
  suzuki: ['сузуки'],
  mitsubishi: ['митсубиси', 'мицубиси'],
  hyundai: ['хендай', 'хёндай', 'хундай'],
  genesis: ['дженесис', 'генезис'],
  kia: ['киа'],
  skoda: ['шкода'],
  renault: ['рено'],
  peugeot: ['пежо'],
  citroen: ['ситроен'],
  opel: ['опель'],
  ford: ['форд'],
  audi: ['ауди'],
  bmw: ['бмв'],
  volvo: ['вольво'],
  'land-rover': ['ленд ровер', 'лэнд ровер', 'ленд-ровер'],
  jaguar: ['ягуар'],
  porsche: ['порше'],
  tesla: ['тесла'],
  fiat: ['фиат'],
  jeep: ['джип'],
  dodge: ['додж'],
  chrysler: ['крайслер'],
  cadillac: ['кадиллак'],
  bentley: ['бентли'],
  ferrari: ['феррари'],
  lamborghini: ['ламборгини'],
  maserati: ['мазерати'],
  'rolls-royce': ['роллс ройс', 'роллс-ройс'],
  'alfa-romeo': ['альфа ромео', 'альфа-ромео'],
  mini: ['мини'],
  smart: ['смарт'],
  daewoo: ['дэу'],
  chery: ['чери'],
  geely: ['джили'],
  haval: ['хавал'],
  'great-wall': ['грейт волл', 'грейт-волл', 'great wall motors', 'gwm'],
  ssangyong: ['ссангйонг', 'санг йонг', 'ссанг йонг'],
  seat: ['сеат'],
  dacia: ['дачия'],
  datsun: ['датсун'],
  isuzu: ['исузу'],
  daihatsu: ['дайхатсу'],
  'aston-martin': ['астон мартин'],
  lincoln: ['линкольн'],
  buick: ['бьюик'],
  gmc: ['джиэмси'],
  saab: ['сааб'],
  lifan: ['лифан'],
  byd: ['бид'],
  zeekr: ['зикр'],
  exeed: ['эксид'],
  omoda: ['омода'],
  changan: ['чанган'],
  mg: ['мг'],
  'saic-motor': ['saic', 'saic motor'],
  'gac-group': ['gac', 'гак'],
  'baic-motor': ['baic', 'байк'],
  dongfeng: ['dfm', 'dongfeng motor', 'донфенг', 'дунфэн'],
}

const ALIASES = new Map<string, string>(
  Object.entries(ALIAS_SOURCES).flatMap(([slug, names]) => names.map((name) => [normalize(name), slug] as const)),
)

function fileFor(key: string): string | null {
  const slug = ALIASES.get(key) ?? key
  return FILE_BY_SLUG.get(slug) ?? null
}

export function brandLogoUrl(brandName: string | null | undefined): string | null {
  if (!brandName) {
    return null
  }

  const key = normalize(brandName)
  if (!key) {
    return null
  }

  // "Kia Motors", "Toyota Corolla": a brand typed with more words than the name of the logo.
  const file = fileFor(key) ?? fileFor(key.split('-')[0])
  return file ? `/brands/${file}` : null
}
