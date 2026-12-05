// -----------------------------------------------------------------------------
// Fingerprint events, received by webhook.
//
// The ekey bionyx cloud calls the URL of a function when a finger is
// recognized. A local Gladys is not reachable from the Internet: the call
// goes through the Gladys Plus relay (manifest `webhooks`), which hands it to
// `onWebhook`. The URL is the only secret (the ekey payload carries no
// signature), so it is never logged.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { featureExternalId, deviceExternalId, resolveFunction } from './functions.js';

const logger = createLogger({ name: 'events' });

// Manifest keys: forever, scenes and users store them.
export const WEBHOOK_KEY = 'ekey_event';
export const FUNCTION_TRIGGERED_TRIGGER = 'function_triggered';

// Last event per slot, in memory: it feeds the dashboard widget. Gladys keeps
// the durable history through the `keep_history` sensor.
const lastEvents = new Map();
const pulseTimers = new Map();

export function getLastEvent(slot) {
  return lastEvents.get(slot);
}

export function resetEvents() {
  for (const timer of pulseTimers.values()) {
    clearTimeout(timer);
  }
  pulseTimers.clear();
  lastEvents.clear();
}

/**
 * Handle one relayed webhook call: publish the sensor pulse and fire the scene
 * trigger. Resolves the function that was triggered, or `undefined` when the
 * call matches none (ignored, with a warning).
 */
export async function handleWebhook(gladys, request, config) {
  const fn = resolveFunction(config, request.query?.function);
  if (!fn) {
    logger.warn('Webhook ignored: no configured function matches the "function" parameter');
    return undefined;
  }
  const now = new Date();
  lastEvents.set(fn.slot, now);

  // State: 1 now, back to 0 after the pulse, so each recognition is a 0 -> 1
  // edge for the standard "device state" scene trigger too.
  const feature = featureExternalId(gladys, fn.slot);
  clearTimeout(pulseTimers.get(fn.slot));
  await gladys.publishState(feature, 1);
  pulseTimers.set(
    fn.slot,
    setTimeout(() => {
      pulseTimers.delete(fn.slot);
      gladys.publishState(feature, 0).catch((err) => logger.error('publishState 0 failed', err));
    }, config.pulse_seconds * 1000),
  );

  // Event: "this happened, with these details". One per call, never on the
  // clear, to stay under the 300 events/minute of the core.
  await gladys.publishSceneEvent(FUNCTION_TRIGGERED_TRIGGER, {
    device: deviceExternalId(gladys, fn.slot),
    function: fn.name,
  });
  return fn;
}

/**
 * Public URL of each configured function, from the Gladys Plus relay:
 * `[{ slot, name, url }]`, or `undefined` when Gladys Plus is not linked.
 */
export async function getFunctionUrls(gladys, functions) {
  const { available, webhooks } = await gladys.getWebhooks();
  const hook = webhooks.find((w) => w.key === WEBHOOK_KEY);
  if (!available || !hook) {
    return undefined;
  }
  return functions.map(({ slot, name }) => {
    const url = new URL(hook.url);
    url.searchParams.set('function', String(slot));
    return { slot, name, url: url.toString() };
  });
}
