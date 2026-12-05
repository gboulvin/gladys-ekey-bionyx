# ekey bionyx

ekey bionyx-Integration für Gladys Assistant.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und den Store für externe Integrationen.
2. Suchen Sie **ekey bionyx** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

1. Benennen Sie in den Einstellungen Ihre ekey-Funktionen (bis zu 5, z. B. „Haustür“). Ungenutzte leer lassen.
2. Verknüpfen Sie **Gladys Plus** (Open-API-Schlüssel im Webhook-Block einfügen): Die ekey-bionyx-Cloud erreicht Ihr Gladys über dessen Relay.
3. Klicken Sie auf **Webhook-URLs anzeigen** und erstellen Sie in der ekey-bionyx-App pro Funktion einen Webhook mit der passenden URL.

Jede URL enthält `?function=<Nummer>`: Bei nur einer Funktion ist der Parameter optional. Halten Sie die URLs geheim, sie sind das einzige Geheimnis.

## Nutzung

Jede benannte Funktion wird ein Gerät mit einem Binärsensor, der bei einer Fingererkennung einige Sekunden aktiv ist (Einstellung _Ereignisdauer_). Der Verlauf wird gespeichert.

### Szenen und Dashboards

- **Auslöser** „Fingerabdruck erkannt“: Filter auf eine Funktion, Variable `{{triggerEvent.data.function}}`.
- **Aktion** „Webhook-URL einer Funktion abrufen“: gibt die URL zurück (leer ohne Gladys Plus).
- **Widget** „ekey-Funktionen“: Live-Status und letzte Erkennung (seit dem Start) jeder Funktion.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Forum der Gladys-Community](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-ekey-bionyx/issues).
