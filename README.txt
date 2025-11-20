# Projet de sélection SIMPLON
Afficher la météo dans les transports en commun

## Langages utilisés
HTML/CSS
JavaScript

## Description
• L'interface web (l'écran de l'app) sera embarquée dans le la webview du système des écrans de 
la compagnie de transport en commun de chaque ville à qui je dois livrer l'interface web.
• L'app devra donc s'adapter à la localisation de chaque ville grace à un fichier de configuration 
JSON dans lequel le nom de la ville sera entré par l'entreprise de transport.
• Mon code devra récupérer cette info dans le JSON et aller rechercher via une API OpenSource la ville 
et les données ad hoc
• Les données doivent être ensuite récupérées par l'interface pour en conditionner l'affichage, avec 
une mise à jour toute les heures

## Choix de l'API
• J'ai trouvé l'API Open-Meteo, mais elle se configure avec 'latitude' et 'longitude' et non avec 
le nom de la ville. Trop complexe pour l'utilisateur, donc il faudra récupérer automatiquement 
'latitude' et 'longitude' en fonction du nom de la ville (problèmes avec omonymes ? créer un 
système pour consolider l'info de l'utilisateur)
En intercallant une API de récupération des coordonnées entre les deux, cela devrait être possible :
'ville' → 'coordonnées' → 'météo'
En cherchant mieux, j'ai vu que open-meteo fait également une API de geocoding donc ça va être ok 
normalement
• J'ai trouvé d'autres API qui permettent d'entrer directement le nom de la ville, mais elles ne sont 
pas OpenSource et nécessite une clé : OpenWeatherMap, WeatherAPI.com,

==> Pour l'instant mon choix se porte sur la première solution avec deux API open source à 
la suite : 
api.open-meteo
goecoding.api.open-meteo

## Architecture
Une simple inteface html/css avec un JavaScript suffiront pour afficher sur la webview, mais il faudra 
que chaque ville est son propre site et son propre config.json.

## Structure des Json
• Le Json du current weather généré (Voir \samples\open-meteo-api-response-sample.json) 
contient l'objet 'current', lequel contient la propriété weather_code définie sur 1
Dans la doc de l'API, ils expliquent que c'est le code du temps, donc pluvieux, ensoleillé 
etc. et qu'il faut se rendre sur 'WMO weather interpretation codes' pour interpréter. En 
cherchant je suis tombé sur cette page : 'https://gist.github.com/stellasphere/9490c195ed2b53c707087c8c2db4ec0c' 
qui propose de faire correspondre les weather_code à des pictos ^^ cool !
==> J'ai créé un fichier 'weather_code_pictos.json' dans public, ça pourra servir

## Mode d'emploi
Entrer le nom de la ville dans le fichier 'config.json' :
{
  "ville": "Votre_ville"
}

EXEMPLE : 
{
  "ville": "La Rochelle"
}

## Améliorations
• Entrer le nom de la ville dans un fichier JSON n'est pas très ergonomique pour l'utilisateur, 
surtout si l'opération n'est pas exécutée par un informaticien --> Prévoir une interface pour 
rentrer le nom de la ville, et valider son choix pour générer automatiquement le JSON qu'il 
nous faut
• On peut imaginer un seul site et plusieurs config.json, avec réécriture de l'URL en fonction de 
la ville et récupération des données correspondantes
