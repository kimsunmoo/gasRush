export const FUEL_MAX = 100;
export const FUEL_PER_HINT = 10;

const clamp = (n: number) => Math.max(0, Math.min(FUEL_MAX, n));

export function tickByTime(
  fuel: number,
  deltaSeconds: number,
  ratePerSecond: number,
): number {
  return clamp(fuel - ratePerSecond * deltaSeconds);
}

export function consumeOnMove(fuel: number, rate: number): number {
  return clamp(fuel - rate);
}

export function consumeOnHint(fuel: number): number {
  return clamp(fuel - FUEL_PER_HINT);
}

export function isEmpty(fuel: number): boolean {
  return fuel <= 0;
}
