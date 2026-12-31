"""Extract NPS recreation visits for 2021–2025. Usage: python3 scripts/monthly.py [Main_Data.csv]"""
import csv
import json
from pathlib import Path
import sys
from urllib.request import urlretrieve

url = 'https://irma.nps.gov/DataStore/DownloadFile/756959?Reference=2317666'
path = Path(sys.argv[1] if len(sys.argv)>1 else 'cache/Main_Data.csv')
if not path.exists():
    path.parent.mkdir(exist_ok=True, parents=True)
    urlretrieve(url, path)

years = range(2021, 2026)
parks = json.loads(Path('data/sources.json').read_text())
ids = {('KICA' if p['id']=='king' else p['id'].upper()):p['id'] for p in parks}
months = {}
with path.open(encoding='utf-8-sig',newline='') as f:
    reader=csv.reader(f)
    if next(reader)!=['UnitCode','Year','Month','Statistic','Value']:
        raise ValueError('Unexpected NPS columns')
    for code,year,month,stat,value in reader:
        if stat!='TRV' or code not in ids or int(year) not in years:
            continue
        key = (ids[code],int(year),int(month))
        if key in months or int(value)<0 or not 1<=int(month)<=12:
            raise ValueError(key)
        months[key] = int(value)
out = {}
for p in parks:
    pid = p['id']
    out[pid] = {y:[months[pid,y,m] for m in range(1,13)] for y in years}
    if sum(out[pid][2025])!=p['visits']:
        raise ValueError('NPS annual total mismatch for '+pid)
Path('data/monthly.json').write_text(json.dumps(out, separators=(',',':'))+'\n')
print(f'Checked {len(months)} monthly counts and {len(out)} annual totals.')
