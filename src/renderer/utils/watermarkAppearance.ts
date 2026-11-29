import { watermarkAppearanceDefaults, type WatermarkPreset } from './imageProcessingConfig'

export type WatermarkAppearanceValues = typeof watermarkAppearanceDefaults

// Older presets may omit fields. Match the processor's defaults when loading them.
export function presetAppearance(source: Partial<WatermarkAppearanceValues>): WatermarkAppearanceValues {
  return Object.fromEntries(
    Object.entries(watermarkAppearanceDefaults).map(([key, fallback]) => [
      key,
      source[key as keyof WatermarkAppearanceValues] ?? fallback,
    ]),
  ) as WatermarkAppearanceValues
}
export function makeWatermarkPreset(
  name: string,
  enabled: boolean,
  source: WatermarkAppearanceValues,
): WatermarkPreset {
  return {
    ...presetAppearance(source),
    name,
    enabled,
    watermarkType: source.watermarkType === 'image' ? 'image' : 'text',
    watermarkPosition: source.watermarkPosition as WatermarkPreset['watermarkPosition'],
  }
}
export const watermarkTokens = [
  '{filename}',
  '{timestamp}',
  '{timestampS}',
  '{Y}',
  '{y}',
  '{m}',
  '{d}',
  '{h}',
  '{i}',
  '{s}',
  '{ms}',
]
