// Manifest `actions`: buttons of the Configuration screen.

import { listFunctions } from './functions.js';
import { getFunctionUrls } from './events.js';

/** `show_webhooks`: list the URLs to register in the ekey bionyx app. */
export async function showWebhooks(gladys, { config }) {
  const functions = listFunctions(config);
  if (functions.length === 0) {
    return {
      en: 'Name at least one function first.',
      fr: "Nommez d'abord au moins une fonction.",
      de: 'Benennen Sie zuerst mindestens eine Funktion.',
      es: 'Primero ponga nombre a al menos una función.',
    };
  }
  const urls = await getFunctionUrls(gladys, functions);
  if (!urls) {
    return {
      en: 'Gladys Plus is not linked: add your Open API key in the webhooks block first.',
      fr: "Gladys Plus n'est pas lié : ajoutez d'abord votre clé Open API dans le bloc webhooks.",
      de: 'Gladys Plus ist nicht verknüpft: Fügen Sie zuerst Ihren Open-API-Schlüssel hinzu.',
      es: 'Gladys Plus no está vinculado: añada primero su clave Open API.',
    };
  }
  const lines = urls.map(({ name, url }) => `${name}: ${url}`).join('\n');
  return { en: lines, fr: lines, de: lines, es: lines };
}

export const ACTIONS = { show_webhooks: showWebhooks };
