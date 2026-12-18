# Progettista casse

Webapp per progettare casse acustiche (bass reflex o chiuse) partendo dai parametri Thiele-Small dell'altoparlante.

- Calcolo di volume, accordo e condotto in base al suono scelto
- Misure libere ("Suono intatto" o "Misure esatte") con camera morta interna per tenere il suono ottimale
- 3D esploso con viti, viste pieno / semitrasparente / sezione e parti nascondibili
- Imbottitura calcolata in automatico dal materiale scelto
- Finiture esterne (legni, carbonio, metallo, tinta unita) con colore e lucentezza
- Archivio di circa 2.300 altoparlanti (sub, woofer, midrange, tweeter, full range) con filtro per marca, tipologia e codice
- Lista di taglio, DXF, disegni quotati, crossover, morsetti, lista della spesa e montaggio

Si apre con `index.html`: è tutto statico (three.js da CDN), va bene su GitHub Pages.
La ricerca automatica dei dati per modello funziona solo dentro Claude; qui si inseriscono i parametri a mano o incollando la scheda tecnica.

## Fonte dei dati

I parametri dell'archivio (`drivers.js`) vengono da [jamescarruthers/speaker-drivers](https://github.com/jamescarruthers/speaker-drivers), raccolti dalle schede dei produttori. La tipologia è stimata dal programma; controlla sempre la scheda ufficiale prima di tagliare.
