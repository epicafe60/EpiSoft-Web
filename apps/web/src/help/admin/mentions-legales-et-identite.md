---
title: L’identité de l’association et les mentions légales
module: admin
roles: [ADMIN]
rules: [R-ADM-01]
related: [parametres-de-l-application, registre-rgpd, a-surveiller-et-alertes]
order: 60
updated: 2026-12-12
---

## À quoi ça sert

L’application publie deux pages visibles sans connexion, liées depuis la page de connexion : [Mentions légales](app:/mentions-legales) et [Politique de confidentialité](app:/confidentialite). Leur contenu vient de deux cartes de [Paramètres](app:/admin/parametres) : « Identité de l’association » et « Mentions légales et confidentialité ». La loi demande que ces informations soient complètes.

## Pas à pas

1. Carte « Identité de l’association » : renseignez « Nom » (obligatoire), « Adresse », « Code postal », « Commune », « SIREN », « RNA », « Courriel » et « Téléphone ». « Enregistrer ».
2. Carte « Mentions légales et confidentialité » : renseignez
   - « Directeur ou directrice de la publication » ;
   - « Hébergeur (nom) » et « Hébergeur (adresse) » ;
   - « Courriel pour exercer ses droits » (par défaut : le courriel de l’association) ;
   - « Délégué à la protection des données (si désigné) » et « Contact du délégué » ;
   - si vous voulez remplacer le texte standard : « Finalités », « Base légale », « Destinataires », « Durées de conservation », « Droits des personnes » et « Informations complémentaires (mentions légales) » (un paragraphe par ligne).
3. « Enregistrer », puis ouvrez les deux pages publiques pour les relire.

Un champ de texte laissé vide utilise le texte standard. L’adresse, le SIREN, le RNA et le courriel viennent toujours de l’identité de l’association.

## Règles et contrôles

| Règle                                                                                 | Pourquoi                                    | Ce que vous verrez                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Le nom de l’association est obligatoire.                                              | Il figure sur toutes les pages.             | « Nom requis. »                                                                                                                                                                                      |
| Le SIREN comporte 9 chiffres.                                                         | Format officiel.                            | « Le SIREN comporte 9 chiffres. »                                                                                                                                                                    |
| Le RNA est de la forme W suivi de 9 chiffres.                                         | Format officiel.                            | « Le RNA est de la forme W123456789. »                                                                                                                                                               |
| Les mentions manquantes sont signalées aux responsables.                              | Les pages publiques doivent être complètes. | Dans « À surveiller » : « Mentions légales incomplètes : il manque … » (adresse, numéro RNA ou SIREN, directeur de la publication, nom et adresse de l’hébergeur, courriel pour exercer ses droits). |
| Une information obligatoire non remplie apparaît « (à compléter par l’association) ». | Vous voyez ce qui reste à écrire.           | Ces mots dans la page publique (adresse, directeur de la publication, hébergeur, courriel de contact).                                                                                               |

## Si ça ne marche pas

- Le bloc « À surveiller » affiche toujours « Mentions légales incomplètes » : lisez ce qui manque dans le message et complétez la carte correspondante.
- Pour savoir quelles données personnelles l’application conserve et pourquoi : [Registre RGPD](aide:registre-rgpd).
