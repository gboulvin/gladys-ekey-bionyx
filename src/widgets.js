// -----------------------------------------------------------------------------
// Dashboard widget: the state of the ekey bionyx functions.
//
// Declared in the manifest `widgets`; `get` returns a declarative content the
// core renders with its own theme. Registered by index.js with
// `gladys.onWidgetGet`.
// -----------------------------------------------------------------------------

import { WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { featureExternalId, listFunctions } from './functions.js';
import { getLastEvent } from './events.js';

export const FUNCTIONS_WIDGET = 'functions_status';

export const WIDGETS = {
  [FUNCTIONS_WIDGET]: {
    async get(gladys, { config }) {
      const functions = listFunctions(config);
      if (functions.length === 0) {
        return {
          ttl_seconds: 300,
          components: [
            {
              type: 'text',
              variant: 'body',
              text: {
                en: 'No function configured yet: name them in the integration settings.',
                fr: "Aucune fonction configurée : nommez-les dans les réglages de l'intégration.",
                de: 'Noch keine Funktion konfiguriert: Benennen Sie sie in den Einstellungen.',
                es: 'Ninguna función configurada: póngales nombre en los ajustes.',
              },
            },
          ],
        };
      }
      return {
        // Last-recognition rows are computed here: index.js nudges the widget
        // on every event, the TTL is a safety net.
        ttl_seconds: 300,
        components: [
          // Live tiles follow the published states in real time.
          ...functions.map(({ slot, name }) => ({
            type: 'value',
            label: name,
            icon: 'key',
            device_feature: featureExternalId(gladys, slot),
          })),
          {
            type: 'status',
            items: functions.map(({ slot, name }) => {
              const last = getLastEvent(slot);
              return {
                label: name,
                icon: 'fingerprint',
                value: last
                  ? last.toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
                  : {
                      en: 'No event yet',
                      fr: 'Aucun événement',
                      de: 'Noch kein Ereignis',
                      es: 'Sin eventos',
                    },
                color: last ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.NEUTRAL,
              };
            }),
          },
        ],
      };
    },
  },
};

/** Ask the core to re-pull the widgets now (after an event or a config change). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
