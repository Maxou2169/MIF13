# M1IF13-2025-base

Ce projet contient les sources à utiliser pour les TP de M1IF13 pour l'année 2024-2025.

## Binôme 
- **Numéro de binôme :** B14
- **Membres :**  
  - Ethan PEGEOT 12105678
  - Maxence BANEGAS 12101340

## Accès aux différentes APIs
- **User:** https://192.168.75.103:8443/
- **Express**: https://192.168.75.103/api/game/ et https://192.168.75.103/api/admin/ 

## TP1 & TP2

### Fichiers
- [Fichier OpenAPI (users-api.yaml)](./users/users-api.yaml)
- [Collection Postman (users-postman-collection.json)](./users/M1IF13-2025.postman_collection.json)

### Accès à Swagger
- [Swagger UI (local)](http://localhost:8080/swagger-ui.html)
- [OpenAPI YAML (local)](http://localhost:8080/v3/api-docs.yaml)
- [Swagger UI (VM)](https://192.168.75.103:8443/swagger-ui.html)
- [OpenAPI YAML (VM)](https://192.168.75.103:8443/v3/api-docs.yaml)

## TP3

Il convient de noter que le déploiement et la CI/CD de l'API se fait en trois étapes :
- le lint, étape cassante pour le pipeline, dans laquelle eslint doit passer
- le build, conversion de TS à JS
- le déploiement, dans lequel seul les fichiers JS et les package.json sont envoyés

A partir du moment ou une `Request` passe par l'`authenticationMiddleware`, la reqûete devient authentifiée, avec une propriété `user`.

## TP4

## Tests d'API avec Supertest et Jasmine

Les tests d'API sont réalisés en utilisant Supertest et Jasmine. Les Endpoints admin ainsi que les pages statiques on été testés. Un token est récupéré dynamiquement avant les tests via une requête de login.


# QUESTIONS

- Capture des joueurs : est-ce que les joueurs recoivent de l'API l'ensemble des geoRessources (et derrière n'affichent que sur la map ceux de la même espèce?), est-ce qu'on fait un endpoint spécial pour?
  - Sinon est-ce qu'on doti faire des endpoints suppélmentaires?
- Pour un joueur capturé, qu'est-ce qui se passe? On affiche juste un "dommage fin de partie" et on le renvoie sur une autre page?
- Contenu de `operation`

# TODO TP5/6
- Image des autres joueurs
- 