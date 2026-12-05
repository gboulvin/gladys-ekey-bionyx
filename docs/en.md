# ekey bionyx

ekey bionyx fingerprint access control: identification and opening events

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **ekey bionyx** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

1. In the integration settings, name your ekey functions (up to 5, e.g. "Front door"). Leave unused ones empty.
2. Link **Gladys Plus** (paste your Open API key in the webhooks block): the ekey bionyx cloud reaches your Gladys through its relay.
3. Click **Show webhook URLs**, then in the ekey bionyx app create one webhook per function with the matching URL.

Each URL carries `?function=<number>`: with a single function, the parameter is optional. Keep the URLs private, they are the only secret.

## Usage

Each named function becomes a device with a binary sensor, on for a few seconds (setting _Event duration_) when a finger is recognized. The history is kept.

### Scenes and dashboards

- **Trigger** "Fingerprint recognized": filter on a function, variable `{{triggerEvent.data.function}}`.
- **Action** "Get a function's webhook URL": returns the URL (empty without Gladys Plus).
- **Widget** "ekey functions": live state and last recognition (since the integration started) of each function.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-ekey-bionyx/issues).
