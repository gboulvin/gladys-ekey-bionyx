# ekey bionyx

Intégration ekey bionyx pour Gladys Assistant.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **ekey bionyx** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

1. Dans les réglages, nommez vos fonctions ekey (jusqu'à 5, ex. « Porte d'entrée »). Laissez vides celles inutilisées.
2. Liez **Gladys Plus** (collez votre clé Open API dans le bloc webhooks) : le cloud ekey bionyx joint votre Gladys par son relais.
3. Cliquez sur **Afficher les URL des webhooks**, puis dans l'application ekey bionyx créez un webhook par fonction avec l'URL correspondante.

Chaque URL porte `?function=<numéro>` : avec une seule fonction, le paramètre est facultatif. Gardez les URL privées, elles sont le seul secret.

## Utilisation

Chaque fonction nommée devient un appareil avec un capteur binaire, actif quelques secondes (réglage _Durée de l'événement_) quand un doigt est reconnu. L'historique est conservé.

### Scènes et tableaux de bord

- **Déclencheur** « Empreinte reconnue » : filtre sur une fonction, variable `{{triggerEvent.data.function}}`.
- **Action** « Obtenir l'URL du webhook d'une fonction » : renvoie l'URL (vide sans Gladys Plus).
- **Widget** « Fonctions ekey » : état en direct et dernière reconnaissance (depuis le démarrage) de chaque fonction.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-ekey-bionyx/issues).
