// -----------------------------------------------------------------------------
// Entry point of the ekey bionyx integration.
//
// SDK wiring only: handlers are registered BEFORE connect(); the logic lives in
// src/. The ekey bionyx cloud pushes a webhook call when a finger is
// recognized; Gladys Plus relays it to `onWebhook`.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { buildDiscoveredDevices } from './src/functions.js';
import { WEBHOOK_KEY, handleWebhook } from './src/events.js';
import { ACTIONS } from './src/actions.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

const publishDevices = () =>
  gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing the configured functions');
  await publishDevices();
});

// The functions are read-only sensors: nothing to command.
gladys.onWebhook(WEBHOOK_KEY, async (request) => {
  const fn = await handleWebhook(gladys, request, config);
  if (fn) {
    refreshWidgets(gladys);
  }
});

for (const [actionKey, handler] of Object.entries(ACTIONS)) {
  gladys.onAction(actionKey, () => handler(gladys, { config }));
}

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await publishDevices();
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await publishDevices();
    refreshWidgets(gladys);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, prüfen Sie die Logs der Integration.',
        es: 'La inicialización falló, revise los registros de la integración.',
      })
      .catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the ekey bionyx integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
