import { formatHex, interpolate, modeOklab, modeRgb, useMode, wcagContrast } from 'culori/fn';

useMode(modeOklab);
useMode(modeRgb);

export type BeaconPose = 'calm' | 'advisory' | 'emergency';

const severityInterpolator = interpolate(['#2DD4BF', '#F59E0B', '#EF4444'], 'oklab');

/**
 * Perceptually uniform OKLab color blend across ClearAlert safety states.
 * t=0 calm teal, t=0.5 advisory amber, t=1 emergency red.
 */
export function severityColorOklab(t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  return formatHex(severityInterpolator(clamped)) || '#2DD4BF';
}

export function poseToIntensity(pose: BeaconPose): number {
  if (pose === 'emergency') return 92;
  if (pose === 'advisory') return 52;
  return 12;
}

export function intensityToPose(value: number): BeaconPose {
  if (value >= 72) return 'emergency';
  if (value >= 34) return 'advisory';
  return 'calm';
}

export function hasReadableContrast(fgHex: string, bgHex: string, minRatio = 4.5): boolean {
  const ratio = wcagContrast(fgHex, bgHex);
  return typeof ratio === 'number' && ratio >= minRatio;
}
