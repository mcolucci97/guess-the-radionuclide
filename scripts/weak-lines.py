"""Supplement empty 1% lists only. Keep the strongest positive resolved transition."""
import csv,json
from pathlib import Path
src=Path('src/data')
out={}
for card,data in json.loads((src/'nuclear-overlay.json').read_text()).items():
    if data['gammaLines'] or data['isomer']: continue
    name=data['gammaSourceUrl'].split('nuclides=')[1].split('&')[0]
    with open('data/raw/'+name+'_g.csv',encoding='utf-8-sig') as file:
        candidates=[]
        for row in csv.DictReader(file):
            try:
                if float(row['p_energy'])!=0 or row.get('p_energy_shift'):continue
                if float(row['start_level_energy'])<=float(row['end_level_energy']):continue
                energy=float(row['energy'])
                intensity=float(row['intensity'])
                if energy<=0 or not 0<intensity<1:continue
                z=int(row['d_z'])
                daughter=row['d_symbol'].capitalize()+'-'+str(z+int(row['d_n']))
            except (KeyError,ValueError,TypeError):continue
            def uncertainty(field):
                try:return float(row[field])
                except (ValueError,TypeError):return None
            candidates.append(dict(keV=energy,intensityPercent=intensity,daughter=daughter,uncertaintyKeV=uncertainty('unc_en'),uncertaintyPercent=uncertainty('unc_i')))
        if candidates:out[card]=max(candidates,key=lambda x:x['intensityPercent'])
(src/'weak-lines.json').write_text(json.dumps(out,indent=2)+'\n')
