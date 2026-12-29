const contexts=[
 ['C-14 Cl-36 I-129 Pb-210 Rb-87','Per usare un isotopo come orologio occorre capire quando il campione ha smesso di scambiare materiale con l’ambiente.','An isotope clock needs a starting point. When did the sample stop exchanging material with its surroundings?','Une horloge isotopique exige de savoir quand les échanges avec le milieu ont cessé.'],
 ['Rn-222 Ra-226 U-238 Th-232 Po-210','In una catena, separare fisicamente un figlio dal genitore cambia le attività che misuriamo nel tempo.','Separating a daughter from its parent changes the activities measured over time.','Séparer un descendant de son parent modifie les activités mesurées au fil du temps.'],
 ['Fe-60 Al-26 Be-7 Na-22','Tra produzione e osservazione, il trasporto e il decadimento modificano la quantità che arriva al rivelatore.','Transport and decay shape how much of the original material reaches a detector.','Le transport et la décroissance modifient la quantité de matière qui atteint le détecteur.'],
 ['F-18 O-15 C-11 N-13 Ga-68 Zr-89 Cu-64 I-124 Tb-152','In PET il punto di annichilazione può distare dal punto di emissione del positrone. Questo limita il dettaglio dell’immagine.','PET locates annihilation along a line. The positron travels before annihilation, limiting image detail.','En TEP, le trajet du positon avant annihilation limite la finesse de l’image.'],
 ['Co-60 Co-57 Ir-192 Cs-137 Se-75 Am-241','Una riga nota aiuta a calibrare la scala energetica. Il numero di conteggi dipende anche dalla geometria e dall’efficienza.','A known line helps calibrate the energy scale. Counts also depend on geometry and efficiency.','Une raie connue aide à étalonner l’échelle en énergie. Le comptage dépend aussi de la géométrie et du rendement.'],
 ['Tc-99m Mo-99 Ge-68 Sr-90 Y-90','Quando un genitore alimenta un figlio, la quantità del figlio può crescere anche mentre alcuni suoi nuclei decadono.','A daughter population may grow while some of its nuclei decay if the parent supplies enough new nuclei.','Le nombre de noyaux fils peut augmenter malgré leur décroissance si le parent en produit suffisamment.'],
 ['At-211 Tb-149 Tb-161 I-131 Lu-177 Ra-223 Ac-225 Sr-89 Sm-153 P-32 Au-198','Per capire dove viene depositata l’energia servono sia la distribuzione del radionuclide sia il percorso delle particelle.','Energy deposition depends on both the distribution of the radionuclide and the paths of its particles.','Le dépôt d’énergie dépend de la distribution du radionucléide et du trajet des particules.']
];
export function story(c,lang,level){
 const i=['it','en','fr'].indexOf(lang),pick=(...v)=>v[i]||v[0],n=c.nuclear;
 const peer=contexts.find(r=>r[0].split(' ').includes(c.id));
 const symbols='- H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf'.split(' ');
 const routes={'A':['α',-2,-4],'B-':['β−',1,0],'EC':['EC',-1,0],'EC+B+':['EC / β+',-1,0],'B+':['β+',-1,0],'IT':['IT',0,0]};
 const branch=n.branches.find(b=>routes[b.mode]);
 let [mode,dz,da]=routes[branch.mode];if(branch.mode==='EC+B+')mode=n.ecBetaEvidence.positronObserved?'β+':'EC';
 const daughter=symbols[c.Z+dz]+'-'+(c.A+da);
 const change=pick(`Nel ramo ${mode}, da ${c.id} si forma ${daughter}.`,`${c.id} → ${daughter} (${mode}).`,`La branche ${mode} de ${c.id} conduit à ${daughter}.`);
 const time=n.halfLifeDisplay, left=pick('Dopo','After','Après');
 const note=peer?.[i+1]||pick('A parità di numero di nuclei, un’emivita più breve implica un’attività iniziale maggiore.','For equal numbers of nuclei, a shorter half-life means higher initial activity.','À nombre de noyaux égal, une période plus courte implique une activité initiale supérieure.');
 const clock=pick(`${left} ${time}, senza nuovi apporti, restano in media 500 nuclei di ${c.id} su 1 000.`,`${left} ${time}, an isolated sample initially containing 1,000 ${c.id} nuclei retains 500 on average.`,`${left} ${time}, sans nouvel apport, il reste en moyenne 500 noyaux de ${c.id} sur 1 000.`);
 const g=n.gammaLines[0],number=x=>x.toLocaleString(lang,{maximumSignificantDigits:6});
 const weak=g&&g.intensityPercent<1?pick('Una riga γ debole accompagna il decadimento.','A weak γ line accompanies the decay.','Une raie γ faible accompagne la désintégration.'):'';
 const rn=c.id==='Rn-222'?pick('Il ramo α può popolare uno stato eccitato di ²¹⁸Po. La sua diseccitazione produce circa 76 fotoni γ da 510 keV ogni 100 000 decadimenti di ²²²Rn.','The α decay can populate excited ²¹⁸Po. Its de-excitation produces about 76 γ photons at 510 keV per 100,000 decays of ²²²Rn.','La désintégration α peut peupler un état excité de ²¹⁸Po. Sa désexcitation produit environ 76 photons γ de 510 keV pour 100 000 désintégrations de ²²²Rn.'):weak;
 const extra=level==='scientist'? ` N = ${c.A} − ${c.Z} = ${c.A-c.Z}. τ ≈ ${number(c.seconds/Math.LN2)} s.`+(g?` γ · ${g.daughter} · ${number(g.keV)}${g.uncertaintyKeV?' ± '+number(g.uncertaintyKeV):''} keV · Iγ = ${number(g.intensityPercent)}${g.uncertaintyPercent?' ± '+number(g.uncertaintyPercent):''} %.`:''):'';
 return [c.story[lang],change,rn,note,clock+extra].filter(Boolean).join(' ');
}

// Compare equal populations against the nearest half-life on a logarithmic scale.
export function compareClock(c,cards,lang){
 const near=cards.filter(x=>x.id!==c.id&&x.seconds!==c.seconds).sort((a,b)=>Math.abs(Math.log(a.seconds/c.seconds))-Math.abs(Math.log(b.seconds/c.seconds)))[0];
 const [fast,slow]=c.seconds<near.seconds?[c,near]:[near,c];
 const ratio=(slow.seconds/fast.seconds).toLocaleString(lang,{maximumSignificantDigits:4});
 return {it:`A parità di nuclei, il rapporto tra le attività di ${fast.id} e ${slow.id} è circa ${ratio}. Il confronto si inverte per le emivite.`,en:`With equal numbers of nuclei, the activity ratio of ${fast.id} to ${slow.id} is about ${ratio}. The half-life ratio is its reciprocal.`,fr:`À nombre de noyaux égal, le rapport des activités de ${fast.id} et de ${slow.id} vaut environ ${ratio}. Le rapport des périodes est son inverse.`}[lang];
}
