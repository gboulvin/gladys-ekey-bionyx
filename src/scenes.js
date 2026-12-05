// -----------------------------------------------------------------------------
// Scene actions. Declared in the manifest `scene_actions`, registered by
// index.js with `gladys.onSceneAction(key, ...)`.
//
// The scene TRIGGER (`function_triggered`) is the other direction: it is fired
// by src/events.js when a finger is recognized. Never fire it as a consequence
// of an action received here, a scene bound to it would loop.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { functionFromDevice, listFunctions } from './functions.js';
import { getFunctionUrls } from './events.js';

const logger = createLogger({ name: 'scenes' });

/**
 * Webhook URL to register in the ekey bionyx app for a function. `url` is ''
 * when Gladys Plus is not linked: the scene author can gate on it.
 */
async function getWebhookUrl(gladys, { fields, config }) {
  logger.info('Scene action get_webhook_url');
  const fn = functionFromDevice(gladys, config, fields.device);
  if (!fn) {
    throw new Error('Unknown function');
  }
  const urls = await getFunctionUrls(gladys, listFunctions(config));
  return { url: urls?.find((entry) => entry.slot === fn.slot)?.url ?? '' };
}

export const SCENE_ACTIONS = {
  get_webhook_url: getWebhookUrl,
};
