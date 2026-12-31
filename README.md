# Progettista casse

Webapp per progettare casse acustiche (bass reflex o chiuse) partendo dai parametri Thiele-Small dell'altoparlante.

- Grafica realistica (`realismo.js`): legno con venature in rilievo, ombre morbide, riflessi, altoparlanti e isolanti con la loro forma vera
- Onde nella stanza calcolate dalla posizione di ogni cono, con direzione, frequenze di ogni via e rimbalzi su pareti, soffitto e pavimento
- Guida iniziale: uso, tipo di cassa e musica, poi un consiglio spiegato (reflex, chiusa, labirinto, tromba...) da seguire o ignorare
- Numero di casse e budget (tutto l'impianto, solo le casse o solo l'amplificatore) con costi stimati; prezzi degli altoparlanti in `prezzi.js` (288 letti nei negozi, gli altri stimati)
- Il budget è un tetto rigido: l'app sceglie altoparlanti, cassa e amplificatore dentro la cifra e si ricalcola da sola; sui prezzi stimati tiene da parte il 30 %
- Forma della cassa (chiusa, reflex, radiatore passivo, labirinto, passa banda, dipolo) già nella prima schermata, con giudizio a colori
- Modalità avanzata: marca a scelta per ogni via, con cassa ottimizzata nella cifra
- "Mostra" nella schermata 3D: scegli quali parti vedere
- Verde, arancione e rosso sulle scelte di misure, suono, crossover e amplificatore
- Calcolo di volume, accordo e condotto in base al suono scelto
- Misure libere ("Suono intatto" o "Misure esatte") con camera morta interna per tenere il suono ottimale
- 3D esploso, viste pieno / semitrasparente / sezione e parti nascondibili
- Imbottitura calcolata in automatico dal materiale scelto
- Finiture esterne (legni, carbonio, metallo, tinta unita) con colore e lucentezza
- Archivio di circa 11.500 altoparlanti di 280 marche (sub, woofer, midrange, tweeter, full range, coassiali), filtrabili per uso (casa, home theater, auto, pro e cinema, chitarra e basso), marca, tipologia e codice
- Configurazioni: subwoofer, full range, 2 vie e 3 vie (woofer + mid in camera chiusa + tweeter) con crossover calcolato
- Vista 3D con esploso, aria in movimento nella cassa e onde nella stanza (2D, 3D e mappa dei bassi)
- 2 o 4 sub uguali: affiancati, contrapposti, push-pull, isobarici
- Doppio reflex, labirinto e dipolo per sub, con piano di taglio e 3D
- Confronta: lo stesso altoparlante in casse diverse, con dimostrazione animata
- Amplificatore consigliato, stanza virtuale personalizzabile con disposizione ideale di casse e divano, e AR con la fotocamera
- Lista di taglio, DXF, disegni quotati, crossover, morsetti, lista della spesa e montaggio

Si apre con `index.html`: è tutto statico (three.js r128 nella cartella `lib`, licenza MIT), va bene su GitHub Pages.
La ricerca automatica dei dati per modello funziona solo dentro Claude; qui si inseriscono i parametri a mano o incollando la scheda tecnica.

## Fonte dei dati

L'archivio (`drivers.js`) unisce:
- [driver-base](https://github.com/JonathanDCohen/driver-base): Data from driver-base (https://github.com/JonathanDCohen/driver-base), licensed under CC BY 4.0
- [OpenISD](https://openisd.app/) (MIT)
- [Boxdex](https://github.com/blamas/boxdex) (dati dei driver in CC0)
- [jamescarruthers/speaker-drivers](https://github.com/jamescarruthers/speaker-drivers)

Si rigenera con `strumenti/crea_archivio.py`. Tipologia e uso sono stimati dal programma e si possono correggere nell'app; controlla sempre la scheda ufficiale prima di tagliare.
