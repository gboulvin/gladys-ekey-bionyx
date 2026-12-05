// -----------------------------------------------------------------------------
// ekey bionyx "functions".
//
// In the ekey bionyx app, each function (a door, a gate...) calls one webhook
// URL when a finger is recognized. The user names up to 5 functions in the
// integration config; each becomes a Gladys device with a binary event sensor.
//
// The platform id of a device is its SLOT (`1`..`5`), never its name: the name
// is a label the user can edit, and an external id is forever.
// -----------------------------------------------------------------------------

import { DEVICE_FEATURE_CATEGORIES, DEVICE_FEATURE_TYPES } from '@gladysassistant/integration-sdk';
import { FUNCTION_SLOTS, functionKey } from './config.js';

export const DEVICE_TYPE = 'function';
export const FEATURE_EVENT = 'event';

/** Functions the user named: `[{ slot, name }]`. */
export function listFunctions(config) {
  return FUNCTION_SLOTS.filter((slot) => config[functionKey(slot)] !== '').map((slot) => ({
    slot,
    name: config[functionKey(slot)],
  }));
}

export function deviceExternalId(gladys, slot) {
  return gladys.externalIds(DEVICE_TYPE, String(slot)).device;
}

export function featureExternalId(gladys, slot) {
  return gladys.externalIds(DEVICE_TYPE, String(slot)).feature(FEATURE_EVENT);
}

/** Discovery payload: one device per named function. */
export function buildDiscoveredDevices(gladys, config) {
  return listFunctions(config).map(({ slot, name }) => ({
    name: `ekey bionyx - ${name}`,
    external_id: deviceExternalId(gladys, slot),
    features: [
      {
        name: name,
        external_id: featureExternalId(gladys, slot),
        category: DEVICE_FEATURE_CATEGORIES.OPENING_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  }));
}

/**
 * Find the function a webhook call is about. The URL registered in the ekey
 * app carries `?function=<slot or name>`; with a single function configured,
 * the parameter is optional. Returns `undefined` when nothing matches.
 */
export function resolveFunction(config, selector) {
  const functions = listFunctions(config);
  const wanted = String(selector ?? '')
    .trim()
    .toLowerCase();
  if (wanted === '') {
    return functions.length === 1 ? functions[0] : undefined;
  }
  return functions.find(
    ({ slot, name }) => String(slot) === wanted || name.toLowerCase() === wanted,
  );
}

/** Find a function from a device external_id (a `"source": "devices"` field). */
export function functionFromDevice(gladys, config, externalId) {
  return listFunctions(config).find(({ slot }) => deviceExternalId(gladys, slot) === externalId);
}
