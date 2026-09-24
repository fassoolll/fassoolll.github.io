# Portfolio — Fazuldine Moustoifa

```
├── .github/workflows/learn-github-actions.yml
├── CSS/home.css
├── JS/dev.js
├── PHP/contact.php
├── PHP/config.php
├── img/logo-gemeaux.svg
└── home.html
```

- Le formulaire de contact nécessite un hébergeur qui exécute PHP
  (GitHub Pages ne le fait pas).
- Dans `PHP/config.php`, remplace `no-reply@votre-domaine.fr` par une adresse
  de ton nom de domaine.
- Test en local (dans le dossier portfolio) : `php -S localhost:8000` puis http://localhost:8000/home.html
- Le déploiement est fait par `.github/workflows/learn-github-actions.yml`, à la racine du dépôt.
