# Ricerca in anteprima e laboratorio gamma

## Installazione
Applicare dopo il delta Parser IT/EN/FR. Estrarre lo ZIP e sovrapporre le cartelle alla radice del progetto. Conservare tutti i file preesistenti non inclusi. Prima del merge su main verificare la build su un ramo di prova. Il workflow Pages pubblica automaticamente al push su main. Non occorrono nuove variabili per la demo.

## Prova in browser
1. Aprire la home. Scegliere la lingua. L’invito appare in linea senza bloccare il gioco. Dopo la chiusura resta un pulsante nella scheda corrente. In sessionStorage viene scritto solo il flag rn-demo-seen per l’invito. Le preferenze di gioco normali restano indipendenti.
2. Aprire Scopri lo studio oppure aggiungere ?demo=it, ?demo=en o ?demo=fr all’URL base. Il pulsante di inizio richiede una spunta di comprensione. Non è consenso alla ricerca.
3. Provare una domanda, una partita Solo Explorer con o senza aiuti assegnati casualmente, il post-test e il pulsante che simula il giorno 7. È possibile saltare la partita. Uscire o ricaricare per perdere le risposte temporanee. Non ci sono codici o invii di risposte. Il demo usa tre esercizi scritti per il collaudo, separati dal RRCI. La prova non è una misura di apprendimento.
4. In Impara prima di giocare trovare LAB 01 sotto le scelte, al primo capitolo e nelle emissioni. Scegliere Scientist per variare il numero di decadimenti. Confrontare tutti i fotoni della riga con il filtro di intensità. Il valore atteso non è un conteggio rivelato.
5. Confrontare “Emette gamma?” e “Emette gamma ≥ 1%?” su Rn-222. I risultati attesi sono sì e no. Ripetere su Cs-137 (sì e sì) e F-18 (no e no). Aggiornare entrambi i client prima del multiplayer.

## Dati e limiti
Il criterio generico è la presenza di una riga gamma nucleare documentata nel gioco. L’assenza di una riga in elenco non dimostra l’impossibilità fisica dell’emissione. Si conservano le righe originali e per le liste vuote di 14 carte si aggiunge la transizione risolta più intensa sotto 1% da data/raw/*_g.csv (IAEA LiveChart, dati ENSDF). Sono richiesti stato iniziale del genitore fondamentale, energia e intensità positive, livello iniziale sopra quello finale. Non è un catalogo completo o una nuova valutazione. scripts/weak-lines.py rigenera il supplemento. Per Rn-222 la fonte è data/raw/222rn_g.csv. La riga deriva da Po-218 eccitato e non dalla successiva catena. Valutare con gli esperti le nuove attribuzioni e le incertezze prima di fissare la versione di studio.

## Collaudo
Con Node 24 e Python 3 dalla radice eseguire

    npm ci
    npm run build
    node --test tests/demo-gamma.test.mjs tests/science-consistency.test.mjs tests/language.test.mjs
    python pilot/check-demo.py

L’ultimo comando usa il Worker esistente con SQLite temporaneo e dati fittizi. Verifica gli export e li elimina. La demo UI non è collegata al Worker. Per lo staging separato consultare pilot/README.md. Nessun aggiornamento del workflow, di Firebase o di D1. I percorsi preesistenti ?study e ?pilot restano separati. Il pilota con codice resta in italiano. Prima della raccolta reale definire protocollo, popolazione, informativa, responsabili, contatti, tempi di conservazione, ritiro e gestione backup. Concludere la revisione RRCI, verificare autorizzazioni e collaudare l’infrastruttura separata prima di aprire le iscrizioni.

In locale 729 test superati su 730 nelle dieci suite eseguite. Hash difformi già nella copia iniziale per 149tb_g.csv, 152tb_g.csv e ground_states.csv. Ricontrollare sul checkout completo senza rigenerare il manifest. Build e prova in browser non eseguite in questo ambiente privo delle dipendenze.
