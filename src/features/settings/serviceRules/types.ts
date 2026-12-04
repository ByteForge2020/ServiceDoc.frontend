export interface ServiceRule {
  id: string
  brandId: string | null
  brandName: string | null
  modelId: string | null
  modelName: string | null
  year: number | null
  months: number | null
  mileageKm: number | null
}

export interface ServiceRulePayload {
  brandId: string | null
  modelId: string | null
  year: number | null
  months: number | null
  mileageKm: number | null
}

/** The shop's limit on the number of rules (the server enforces it too). */
export const MAX_SERVICE_RULES = 50
export const MAX_RULE_MONTHS = 240
export const MAX_RULE_MILEAGE_KM = 1_000_000
