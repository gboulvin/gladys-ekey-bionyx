import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';
import { buildDiscoveredDevices, resolveFunction } from '../src/functions.js';
import {
  FUNCTION_TRIGGERED_TRIGGER,
  WEBHOOK_KEY,
  handleWebhook,
  resetEvents,
} from '../src/events.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { ACTIONS } from '../src/actions.js';
import { FUNCTIONS_WIDGET, WIDGETS } from '../src/widgets.js';

const config = normalizeConfig({ function_1: 'Front door', function_2: ' Garage ' });
const webhooks = {
  available: true,
  webhooks: [{ key: WEBHOOK_KEY, mode: 'fire_and_forget', url: 'https://plus.example/hook/abc' }],
};

test('normalizeConfig applies defaults and trims names', () => {
  assert.equal(normalizeConfig().pulse_seconds, DEFAULT_CONFIG.pulse_seconds);
  assert.equal(normalizeConfig({ pulse_seconds: '0' }).pulse_seconds, 5);
  assert.equal(normalizeConfig({ pulse_seconds: '10' }).pulse_seconds, 10);
  assert.equal(config.function_2, 'Garage');
  assert.equal(config.function_3, '');
});

test('one device per named function, accepted by Gladys, keyed on the slot', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  assert.equal(devices.length, 2);
  await gladys.publishDiscoveredDevices(devices);
  const renamed = buildDiscoveredDevices(gladys, normalizeConfig({ function_1: 'Other' }));
  assert.equal(renamed[0].external_id, devices[0].external_id, 'a rename keeps the external id');
  for (const feature of devices.flatMap((d) => d.features)) {
    assert.equal(feature.min, 0);
    assert.equal(feature.max, 1);
    assert.equal(feature.read_only, true);
    assert.equal(feature.has_feedback, false);
  }
});

test('resolveFunction matches a slot or a name, and defaults with a single function', () => {
  assert.equal(resolveFunction(config, '2').name, 'Garage');
  assert.equal(resolveFunction(config, 'front DOOR').slot, 1);
  assert.equal(resolveFunction(config, undefined), undefined);
  assert.equal(resolveFunction(config, 'nope'), undefined);
  assert.equal(resolveFunction(normalizeConfig({ function_4: 'Gate' }), '').slot, 4);
});

test('a webhook publishes a pulse and fires the trigger', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  resetEvents();
  const gladys = createFakeGladys();
  await gladys.connect();
  gladys.fake.send; // connected, nothing else needed
  const fn = await handleWebhook(gladys, { query: { function: '1' } }, config);
  assert.equal(fn.name, 'Front door');
  assert.equal(gladys.fake.states.at(-1).state, 1);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, FUNCTION_TRIGGERED_TRIGGER);
  t.mock.timers.tick(5000);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(gladys.fake.states.at(-1).state, 0);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'the clear fires no event');
  resetEvents();
});

test('an unknown function is ignored', async () => {
  const gladys = createFakeGladys();
  assert.equal(await handleWebhook(gladys, { query: { function: '9' } }, config), undefined);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('the relayed webhook reaches the handler registered by key', async () => {
  resetEvents();
  const gladys = createFakeGladys();
  gladys.onWebhook(WEBHOOK_KEY, (request) => handleWebhook(gladys, request, config));
  await gladys.fake.webhook(WEBHOOK_KEY, { method: 'POST', query: { function: '2' }, body: null });
  assert.equal(gladys.fake.sceneEvents[0].data.function, 'Garage');
  resetEvents();
});

test('get_webhook_url returns the URL of the function, empty without Gladys Plus', async () => {
  const gladys = createFakeGladys({ webhooks });
  const device = buildDiscoveredDevices(gladys, config)[1].external_id;
  const out = await SCENE_ACTIONS.get_webhook_url(gladys, { fields: { device }, config });
  assert.equal(new URL(out.url).searchParams.get('function'), '2');
  gladys.fake.webhooks = { available: false, webhooks: [] };
  assert.deepEqual(await SCENE_ACTIONS.get_webhook_url(gladys, { fields: { device }, config }), {
    url: '',
  });
  await assert.rejects(SCENE_ACTIONS.get_webhook_url(gladys, { fields: { device: 'x' }, config }));
});

test('show_webhooks lists URLs, or explains what is missing', async () => {
  const gladys = createFakeGladys({ webhooks });
  assert.match((await ACTIONS.show_webhooks(gladys, { config })).en, /Garage: https:\/\//);
  assert.match((await ACTIONS.show_webhooks(gladys, { config: normalizeConfig() })).en, /Name/);
  gladys.fake.webhooks = { available: false, webhooks: [] };
  assert.match((await ACTIONS.show_webhooks(gladys, { config })).en, /Gladys Plus/);
});

test('the widget content is valid, empty or not', async () => {
  resetEvents();
  const gladys = createFakeGladys();
  const widget = WIDGETS[FUNCTIONS_WIDGET];
  for (const cfg of [normalizeConfig(), config]) {
    const content = await widget.get(gladys, { settings: {}, language: 'en', config: cfg });
    assert.deepEqual(validateWidgetContent(content), []);
  }
  await handleWebhook(gladys, { query: { function: '1' } }, config);
  const content = await widget.get(gladys, { settings: {}, language: 'en', config });
  assert.deepEqual(validateWidgetContent(content), []);
  assert.ok(content.components.at(-1).items[0].value.endsWith('UTC'));
  resetEvents();
});
