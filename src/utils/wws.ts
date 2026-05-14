import { highestRentTablePoints, rentTable2026 } from '../data/rentTable2026';
import type { KitchenLength, RubricResult, WwsInput, WwsResult } from '../types';

const currency = new Intl.NumberFormat('nl-NL', {
  style: 'currency',
  currency: 'EUR',
});

export const defaultInput: WwsInput = {
  privateLivingArea: 14,
  sharedLivingArea: 0,
  sharedLivingUsers: 1,
  privateOtherArea: 0,
  sharedOtherArea: 0,
  sharedOtherUsers: 1,
  heatedRooms: 1,
  heatedOtherSpaces: 0,
  cooledRooms: 0,
  sharedHeatedRooms: 0,
  sharedThermalUsers: 1,
  energyPoints: 0,
  privateKitchenLength: 'none',
  privateKitchenQuality: 0,
  sharedKitchenLength: 'from1to2',
  sharedKitchenQuality: 0,
  sharedKitchenUsers: 4,
  privateToilets: 0,
  privateShowers: 0,
  privateBaths: 0,
  privateWashbasins: 1,
  privateSanitaryQuality: 0,
  sharedToilets: 1,
  sharedShowers: 1,
  sharedBaths: 0,
  sharedWashbasins: 1,
  sharedSanitaryQuality: 0,
  sharedSanitaryUsers: 4,
  privateOutdoorArea: 0,
  sharedOutdoorArea: 0,
  sharedOutdoorUsers: 1,
  wozPoints: 0,
  renovationPoints: 0,
  disabilityPoints: 0,
  monumentPoints: 0,
  otherPoints: 0,
};

function positive(value: number) {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function divisor(value: number) {
  return Math.max(1, Math.floor(positive(value)));
}

function roundQuarter(value: number) {
  return Math.round(value * 4) / 4;
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

function shared(points: number, users: number) {
  return points / divisor(users);
}

function kitchenBase(length: KitchenLength) {
  if (length === 'from1to2') return 4;
  if (length === 'gte2') return 7;
  return 0;
}

function kitchenPoints(length: KitchenLength, quality: number) {
  const base = kitchenBase(length);
  return base + Math.min(positive(quality), base);
}

function sanitaryPoints(input: Pick<WwsInput,
  'privateToilets' | 'privateShowers' | 'privateBaths' | 'privateWashbasins' | 'privateSanitaryQuality'
>) {
  const base =
    positive(input.privateToilets) * 3 +
    positive(input.privateShowers) * 4 +
    positive(input.privateBaths) * 6 +
    positive(input.privateWashbasins);

  return base + Math.min(positive(input.privateSanitaryQuality), base);
}

function outdoorPoints(area: number) {
  const usableArea = positive(area);
  if (usableArea === 0) return 0;
  return Math.min(15, 2 + usableArea * 0.35);
}

function item(id: string, label: string, points: number, explanation: string): RubricResult {
  return { id, label, points: roundQuarter(points), explanation };
}

export function calculateWws(input: WwsInput): WwsResult {
  const rubrics: RubricResult[] = [];

  rubrics.push(item(
    'surface-rooms',
    '1. Oppervlakte van vertrekken',
    positive(input.privateLivingArea) + shared(positive(input.sharedLivingArea), input.sharedLivingUsers),
    'Eigen oppervlakte plus het evenredige aandeel in gedeelde vertrekken.',
  ));

  rubrics.push(item(
    'surface-other',
    '2. Oppervlakte van overige ruimten',
    positive(input.privateOtherArea) * 0.75 + shared(positive(input.sharedOtherArea) * 0.75, input.sharedOtherUsers),
    'Overige ruimten tellen voor 0,75 punt per m2, gedeeld naar gebruiksrecht.',
  ));

  rubrics.push(item(
    'thermal',
    '3. Verwarming en koeling',
    positive(input.heatedRooms) * 2 +
      positive(input.heatedOtherSpaces) +
      positive(input.cooledRooms) +
      shared(positive(input.sharedHeatedRooms) * 2, input.sharedThermalUsers),
    'Verwarmde vertrekken, verwarmde overige ruimten en vaste koeling.',
  ));

  rubrics.push(item(
    'energy',
    '4. Energieprestatie',
    input.energyPoints,
    'Handmatig ingevulde energieprestatiepunten uit label, EP-online of bouwjaarroute.',
  ));

  const privateKitchen = kitchenPoints(input.privateKitchenLength, input.privateKitchenQuality);
  const sharedKitchenValue = shared(
    kitchenPoints(input.sharedKitchenLength, input.sharedKitchenQuality),
    input.sharedKitchenUsers,
  );
  rubrics.push(item(
    'kitchen',
    '5. Keuken',
    privateKitchen + sharedKitchenValue,
    'Keukenwaardering voor eigen keuken en aandeel in gedeelde keuken.',
  ));

  const privateSanitary = sanitaryPoints(input);
  const sharedSanitaryBase =
    positive(input.sharedToilets) * 3 +
    positive(input.sharedShowers) * 4 +
    positive(input.sharedBaths) * 6 +
    positive(input.sharedWashbasins);
  const sharedSanitaryValue = shared(
    sharedSanitaryBase + Math.min(positive(input.sharedSanitaryQuality), sharedSanitaryBase),
    input.sharedSanitaryUsers,
  );
  rubrics.push(item(
    'sanitary',
    '6. Sanitair',
    privateSanitary + sharedSanitaryValue,
    'Toilet, douche, bad en wastafel, met gedeelde voorzieningen naar gebruiksrecht.',
  ));

  rubrics.push(item(
    'disability',
    '7. Woonvoorzieningen voor gehandicapten',
    input.disabilityPoints,
    'Handmatig ingevulde punten voor aangepaste woonvoorzieningen.',
  ));

  const outdoor =
    outdoorPoints(input.privateOutdoorArea) + shared(outdoorPoints(input.sharedOutdoorArea), input.sharedOutdoorUsers);
  rubrics.push(item(
    'outdoor',
    '8. Prive-buitenruimte',
    outdoor,
    'Eigen buitenruimte en evenredig aandeel in gedeelde buitenruimte.',
  ));

  rubrics.push(item(
    'woz',
    '9. WOZ-waarde',
    input.wozPoints,
    'Handmatig ingevulde WOZ-punten volgens de beleidsboekmethode.',
  ));

  rubrics.push(item(
    'renovation',
    '10. Renovatie',
    input.renovationPoints,
    'Tijdelijke renovatiepunten, indien van toepassing.',
  ));

  rubrics.push(item(
    'monument-other',
    '11. Monument en overige posten',
    input.monumentPoints + input.otherPoints,
    'Rijksmonument, beschermd gezicht en andere beleidsboekposten.',
  ));

  const rawPoints = rubrics.reduce((sum, rubric) => sum + rubric.points, 0);
  const totalPoints = Math.max(0, Math.round(rawPoints));
  const rentTableCappedAt = Math.min(totalPoints, highestRentTablePoints);
  const maximumRent = rentTable2026.get(rentTableCappedAt) ?? null;

  return {
    rawPoints: roundQuarter(rawPoints),
    totalPoints,
    maximumRent: maximumRent === null ? null : roundMoney(maximumRent),
    rentTableCappedAt,
    rubrics,
  };
}

export function formatCurrency(value: number | null) {
  return value === null ? 'Niet in tabel' : currency.format(value);
}
