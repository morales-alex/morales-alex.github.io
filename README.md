# Àlex Morales — Portafolis

Portafolis personal estàtic, fet amb HTML i CSS natius. No requereix generador, dependències ni pas de compilació.

## Estructura

```text
.
├── index.html                 # Pàgina principal i contingut del portafolis
├── 404.html                   # Pàgina d'error de GitHub Pages
├── robots.txt
├── sitemap.xml
├── assets/
│   └── css/
│       └── site.css           # Estils del lloc
├── images/                    # Retrat, icones i manifest
├── contact/                   # Redirecció de l'antiga URL de contacte
├── curriculumvitae/           # Redirecció de l'antiga URL del CV
└── projects/                  # Redireccions de les antigues URL de projectes
```

Les redireccions es conserven perquè els enllaços antics continuïn portant a les seccions corresponents de la pàgina principal.

## Previsualització local

Des de l'arrel del repositori:

```powershell
python -m http.server 8000
```

Obre `http://localhost:8000` al navegador. No cal instal·lar paquets.

## Publicació

GitHub Pages publica directament els fitxers estàtics de l'arrel del repositori. Després d'un canvi, comprova la pàgina localment i puja els fitxers a la branca configurada per GitHub Pages.
