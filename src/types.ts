export type KitchenLength = 'none' | 'lt1' | 'from1to2' | 'gte2';

export interface WwsInput {
  privateLivingArea: number;
  sharedLivingArea: number;
  sharedLivingUsers: number;
  privateOtherArea: number;
  sharedOtherArea: number;
  sharedOtherUsers: number;
  heatedRooms: number;
  heatedOtherSpaces: number;
  cooledRooms: number;
  sharedHeatedRooms: number;
  sharedThermalUsers: number;
  energyPoints: number;
  privateKitchenLength: KitchenLength;
  privateKitchenQuality: number;
  sharedKitchenLength: KitchenLength;
  sharedKitchenQuality: number;
  sharedKitchenUsers: number;
  privateToilets: number;
  privateShowers: number;
  privateBaths: number;
  privateWashbasins: number;
  privateSanitaryQuality: number;
  sharedToilets: number;
  sharedShowers: number;
  sharedBaths: number;
  sharedWashbasins: number;
  sharedSanitaryQuality: number;
  sharedSanitaryUsers: number;
  privateOutdoorArea: number;
  sharedOutdoorArea: number;
  sharedOutdoorUsers: number;
  wozPoints: number;
  renovationPoints: number;
  disabilityPoints: number;
  monumentPoints: number;
  otherPoints: number;
}

export interface RubricResult {
  id: string;
  label: string;
  points: number;
  explanation: string;
}

export interface WwsResult {
  rawPoints: number;
  totalPoints: number;
  maximumRent: number | null;
  rentTableCappedAt: number;
  rubrics: RubricResult[];
}
