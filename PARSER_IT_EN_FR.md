# Domande in italiano, inglese e francese

Estrarre alla radice sulla base 92f4716. Sono sostituiti src/App.js e src/engine/advanced.js. Se nel frattempo sono cambiati, integrare le differenze prima di caricare. Gli altri sei file più questa nota sono nuovi. Nessuna migrazione o servizio esterno.

## Verifica dalla radice con Node 22 recente

    node scripts/build-phrases.mjs
    node scripts/benchmark-language.mjs test 20
    node scripts/benchmark-language.mjs validation 20
    node --test tests/language.test.mjs tests/intent-corpus.test.mjs tests/engine.test.mjs

Il dizionario distribuito usa solo frasi positive del train, senza conflitti di etichetta. Per rigenerarlo occorre training/parser-corpus-v2.jsonl. La misura controlla tutti i campi attesi, senza penalizzare quelli aggiuntivi. Test IT/EN/FR su 100 ciascuno da 86/84/86 a 98/97/98. Validation da 87/89/83 a 96/98/97. Dati sintetici con parafrasi ripetute e test consultato durante lo sviluppo. Per stimare la comprensione reale raccogliere nuove frasi indipendenti e separare errori, rifiuti e chiarimenti. Restano refusi, collegamenti generici allo spazio e ambiguità A/Z.

18 controlli nuovi, inclusa interpretazione multiplayer. 725 passati su 726 nelle nove suite locali. Il controllo hash dei dati grezzi fallisce anche sulla copia di partenza. Ricontrollarlo su checkout completo prima del rilascio. Build e browser da verificare. In anteprima provare T½ < 1,5 h, Is it used to inspect welds? e Le symbole commence-t-il par B ? in singolo e multiplayer. Verificare che una domanda beta senza segno richieda chiarimento.
