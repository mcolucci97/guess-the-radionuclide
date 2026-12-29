export function phraseKey(text){
 return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").replace(/[−–⁻]/g,'-').replace(/⁺/g,'+').replace(/\s+/g,' ').replace(/[?!. ]+$/,'').trim()
 .replace(/^(?:(?:domanda|dimmi|la mia domanda e|question|my question is|dis-moi|ma question est|sai dirmi se|posso chiedere se|puis-je demander si|i'd like to know whether|can you tell me whether|by any chance|can i ask whether|per caso|mi sai dire se|puoi dirmi se|vorrei sapere se|could you tell me if|can you tell me if|do you know if|i wonder if|par hasard|peux-tu me dire si|je voudrais savoir si|savez-vous si)[,: ]+)+/,'');
}
