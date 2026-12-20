/** SI calculations. Inputs use the sourced planetary data already in the app. */
export const LIGHT_SPEED_KM_PER_SECOND = 299_792.458;
export function lightTravelSeconds(meanDistanceMillionKm: number): number {
  return meanDistanceMillionKm * 1_000_000 / LIGHT_SPEED_KM_PER_SECOND;
}
export function gravitationalForceNewtons(massKg: number, gravityMetersPerSecondSquared: number): number {
  return massKg * gravityMetersPerSecondSquared;
}
export function formatTravelTime(seconds: number): string {
  const rounded = Math.round(seconds);
  const hours = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  return [hours ? hours + " h" : "", mins ? mins + " min" : "", secs + " s"].filter(Boolean).join(" ");
}
