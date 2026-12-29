import React,{useState} from 'react';
const h=React.createElement;
export default function GammaLab({lang,level}){
 const t=(it,en,fr)=>({it,en,fr}[lang]);
 const [limit,set]=useState(false),[count,n]=useState(100000);
 const number=x=>x.toLocaleString(lang,{maximumFractionDigits:3});
 const detail=level==='scientist';
 const button=(v,label)=>h('button',{type:'button','aria-pressed':limit===v,onClick:()=>set(v),style:{background:limit===v?'#bff6dd':'#254a62',color:limit===v?'#132f43':'white',padding:'8px 14px',borderRadius:18,margin:'4px 8px 4px 0',fontWeight:700}},label);
 return h('section',{style:{background:'linear-gradient(120deg,#132c44,#114954)',color:'#fff',padding:'clamp(16px,3vw,32px)',borderRadius:22,margin:'18px 0',lineHeight:1.55}},
 h('small',{style:{letterSpacing:2,color:'#a2e8de'}},'LAB 01   /   ²²²Rn'),
 h('h2',{style:{fontSize:'clamp(20px,3vw,30px)',fontWeight:750,color:'white'}},t('Una soglia può nascondere una riga γ?','Can a threshold hide a γ line?','Un seuil peut-il masquer une raie γ ?')),
 h('p',null,t('Segui il ramo raro in cui il polonio nasce eccitato.','Follow the rare branch that leaves polonium excited.','Suivez la branche rare qui produit du polonium excité.')),
 h('div',{style:{display:'flex',flexWrap:'wrap',alignItems:'center',gap:12,fontSize:23,margin:'15px 0'}},
 h('strong',null,'²²²Rn'),h('span',{style:{color:'#ffdc95'}},'⟶ α + ²¹⁸Po*'),h('span',null,'·'),h('strong',null,'²¹⁸Po*'),h('span',{style:{color:'#bff6dd'}},'⟶ ²¹⁸Po + γ')),
 h('p',null,detail?'Eγ = (510 ± 2) keV   ·   Iγ = ('+number(.076)+' ± '+number(.001)+') %':'Iγ ≈ '+number(.076)+' %'),
 detail&&h('label',{style:{display:'block',margin:'12px 0'}},t('Decadimenti di radon','Radon decays','Désintégrations du radon')+' · '+number(count),
 h('input',{style:{display:'block',width:'100%',accentColor:'#a2e8de'},type:'range',min:1000,max:100000,step:1000,value:count,onChange:e=>n(+e.target.value)})),
 h('p',null,t('Fotoni γ attesi in questa riga','Expected γ photons in this line','Photons γ attendus dans cette raie')+' ≈ '+number(count*.00076)+' / '+number(count)),
 button(false,t('Tutte le righe censite','All listed lines','Toutes les raies recensées')),button(true,'Iγ ≥ 1 %'),
 h('p',{role:'status',style:{color:'#fff',marginTop:8,fontWeight:700}},limit?t('Riga esclusa dal filtro. Il numero di fotoni emessi rimane lo stesso.','Filtered out. The number of photons emitted is unchanged.','Raie filtrée. Le nombre de photons émis reste inchangé.'):t('Riga presente. La diseccitazione nucleare è diversa dall’annichilazione e⁺/e⁻.','Line included. Nuclear de-excitation differs from e⁺/e⁻ annihilation.','Raie incluse. La désexcitation nucléaire diffère de l’annihilation e⁺/e⁻.')),
 h('a',{style:{color:'#bff6dd',textDecoration:'underline'},href:'https://www-nds.iaea.org/relnsd/v1/data?fields=decay_rads&nuclides=222rn&rad_types=g',target:'_blank',rel:'noreferrer'},'IAEA · LiveChart / ²²²Rn'));
}
