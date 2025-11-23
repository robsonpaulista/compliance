/**
 * Calcula o peso convertido da NF
 */
export function calculateWeightFromNF(qtyNF: number, conversion: number): number {
  return qtyNF * conversion;
}

/**
 * Calcula a diferença percentual entre peso da balança e peso da NF
 */
export function calculateEntryDiffPct(
  scaleWeightKg: number,
  weightFromNFkg: number
): number {
  if (weightFromNFkg === 0) return 0;
  return ((scaleWeightKg - weightFromNFkg) / weightFromNFkg) * 100;
}

/**
 * Calcula o rendimento percentual
 */
export function calculateYieldPct(
  outputQtyKg: number,
  inputQtyKg: number
): number {
  if (inputQtyKg === 0) return 0;
  return (outputQtyKg / inputQtyKg) * 100;
}

/**
 * Calcula perdas percentuais do lote
 */
export function calculateLossPct(
  lossesTotalKg: number,
  inputQtyKg: number
): number {
  if (inputQtyKg === 0) return 0;
  return (lossesTotalKg / inputQtyKg) * 100;
}

/**
 * Verifica se um valor está dentro de uma faixa
 */
export function isWithinRange(
  value: number,
  min: number,
  max: number
): boolean {
  return value >= min && value <= max;
}

/**
 * Calcula dias de cobertura de estoque
 */
export function calculateCoverDays(
  currentStock: number,
  avgDailyConsumption: number
): number {
  if (avgDailyConsumption === 0) return Infinity;
  return currentStock / avgDailyConsumption;
}

