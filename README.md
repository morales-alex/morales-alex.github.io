# Hola, soc l'Àlex Morales Luna

Soc estudiant d'Enginyeria Informàtica a la UAB, amb menció en Computació i formació prèvia en Desenvolupament d'Aplicacions Web (DAW) i Administració de Sistemes Informàtics en Xarxa (ASIX). He treballat en desenvolupament web B2B, administració de sistemes i suport tècnic.

Actualment busco pràctiques curriculars amb conveni UAB en desenvolupament de software, sistemes o dades. M'agrada entendre els problemes a fons i construir solucions útils, des de la interfície fins a la infraestructura.

**[Visita el meu portafolis](https://morales-alex.github.io)** · [LinkedIn](https://www.linkedin.com/in/alex-morales-luna) · [GitHub](https://github.com/morales-alex) · [Escriu-me](mailto:moraleslunaalex@gmail.com)

## Projectes destacats

- **[GExpenses](https://github.com/morales-alex/GExpenses)** — aplicació web per repartir les despeses d'una activitat entre els participants. Projecte en equip amb Alex Algarra i Max Freixa.
- **Soccer Analytics** — pipeline de visió per computador per analitzar vídeo esportiu amb Python, OpenCV, NumPy i SciPy; en desenvolupament.
- **Tactical Board** — aplicació web full-stack de pissarra tàctica per a futbol en xarxa local, amb editor interactiu en SVG, TypeScript, React, Fastify, SQLite, Docker i tests E2E amb Playwright; en desenvolupament.

## Tecnologies

Python · TypeScript · JavaScript · C++ · React · Angular · Node.js · Fastify · OpenCV · Docker · Linux · SQLite

## Sobre aquest repositori

El portafolis està disponible en català (a l'arrel) i en anglès (`/en/`), amb un selector de llengua al menú. Els dos fitxers comparteixen el mateix CSS i JavaScript.

Aquest repositori conté el codi del portafolis: HTML, CSS i JavaScript natius, sense generador, dependències ni pas de compilació.

```text
.
├── index.html                 # Pàgina principal en català
├── en/
│   └── index.html             # Versió en anglès
├── 404.html                   # Pàgina d'error de GitHub Pages
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── cv-alex-morales.pdf    # CV públic enllaçat des del menú i de Contacte
│   ├── css/
│   │   └── site.css           # Estils del lloc
│   └── js/
│       ├── contact-copy.js    # Còpia de l'email amb feedback
│       ├── intro-config.js    # Paràmetres centralitzats de la intro
│       └── intro-overlay.js   # Motor de la cortina i l'acordió variable
├── images/                    # Retrat optimitzat (AVIF/WebP), OG, icones i manifest
├── contact/                   # Redirecció de l'antiga URL de contacte
├── curriculumvitae/           # Redirecció de l'antiga URL del CV
└── projects/                  # Redireccions de les antigues URL de projectes
```

Les redireccions es conserven perquè els enllaços antics continuïn portant a les seccions corresponents de la pàgina principal.

### Previsualització local

Des de l'arrel del repositori:

```powershell
python -m http.server 8000
```

Obre `http://localhost:8000` al navegador. No cal instal·lar paquets.

### Publicació

GitHub Pages publica directament els fitxers estàtics de l'arrel del repositori. Després d'un canvi, comprova la pàgina localment i puja els fitxers a la branca configurada per GitHub Pages.
