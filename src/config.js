// -----------------------------------------------------------------------------
// Integration configuration.
//
// The user fills in the `config_schema` of the manifest in Gladys; the SDK
// fetches it (`gladys.getConfig()`) and notifies every change
// (`gladys.onConfigUpdated()`). This module provides the defaults and
// normalizes the received object, so the rest of the code never meets
// `undefined`.
// -----------------------------------------------------------------------------

// The ekey bionyx system exposes up to 5 "functions" (webhooks the user names
// in the ekey app, e.g. "Front door", "Garage"): one config slot per function.
export const FUNCTION_SLOTS = [1, 2, 3, 4, 5];

export const functionKey = (slot) => `function_${slot}`;

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  // Seconds the "event" sensor of a function stays at 1 after a recognition.
  pulse_seconds: 5,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const config = { ...DEFAULT_CONFIG, ...raw };
  const pulse = Number(raw.pulse_seconds ?? DEFAULT_CONFIG.pulse_seconds);
  // A form can send strings: force the type, and fall back on a bad value.
  config.pulse_seconds =
    Number.isFinite(pulse) && pulse >= 1 ? pulse : DEFAULT_CONFIG.pulse_seconds;
  for (const slot of FUNCTION_SLOTS) {
    config[functionKey(slot)] = String(raw[functionKey(slot)] ?? '').trim();
  }
  return config;
}
