# Esercitazione 4 — I fiumi più lunghi del mondo

Due pagine sullo stesso dataset dei fiumi:

- `index.html` — visione d'insieme: un glifo per ogni fiume, diviso per continente. Click su un fiume per aprire il dettaglio.
- `detail.html?id=…` — visione di dettaglio: il fiume scelto in grande, con la scala dei km, la temperatura minima, media e massima, la classe di portata e di affluenti. Tutti i fiumi usano la stessa scala, quindi si possono confrontare passando da uno all'altro con i pulsanti in alto.

Il codice in comune tra le due pagine (caricamento dati, classi, disegno del fiume) è in `common.js`.
