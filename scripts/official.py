"""Refresh the two dated numeric columns from archived NPS releases.
Python 3.11+, pip install openpyxl pypdf. Run from repo root.
Pass an input directory containing acres.xlsx and abstract, or omit to fetch.
"""
from pathlib import Path
from urllib.request import urlretrieve
import json, re, sys, unicodedata
from openpyxl import load_workbook
from pypdf import PdfReader

files = {
    'acres.xlsx': 'https://www.nps.gov/subjects/lwcf/upload/NPS-Acreage-09-30-2026.xlsx',
    'abstract': 'https://irma.nps.gov/DataStore/DownloadFile/759491',
}
cache = Path(sys.argv[1] if len(sys.argv) > 1 else 'cache')
cache.mkdir(exist_ok=True)
for name, url in files.items():
    if not (cache / name).exists():
        urlretrieve(url, cache / name)

def norm(name):
    return re.sub('[^A-Z0-9]', '', unicodedata.normalize('NFD', name.upper()))

source = Path('data/sources.json')
parks = json.loads(source.read_text())
rows = list(load_workbook(cache / 'acres.xlsx', data_only=True).active.values)
assert '09/30/2026' in rows[0][0] and rows[1][10] == 'Gross Area Acres'
areas = {norm(row[0]):row[10] for row in rows[2:] if row[0]}
alias = dict(npsa='NP OF AMERICAN SAMOA', blca='BLACK CANYON OF GUNNISON',
             chir='CHIRICAHUA NM', ocmu='OCMULGEE MOUNDS NHP', grsm='GREAT SMOKY MTS NP',
             gumo='GUADALUPE MTS NP', mora='MT RAINIER NP', neri='NEW RIVER GORGE NP & PRES',
             romo='ROCKY MT NP', thro='T ROOSEVELT NP')
lines = [line for page in PdfReader(cache / 'abstract').pages
         for line in page.extract_text().splitlines()]
for park in parks:
    key = norm(alias.get(park['id'], park['name'] + ' NP'))
    park['acres'] = areas[key]
    # The first statistic after the unit name (and possible footnote) is recreation visits.
    count = f"{park['visits']:,}"
    matches = [line for line in lines if count in line and
               norm(park['name']) in norm(line.split(count)[0])]
    if not matches:
        raise ValueError(park['name'])
    park['visits'] = int(re.search(r'\b\d{1,3}(?:,\d{3})+\b', matches[0]).group().replace(',', ''))
    assert f"{park['visits']:,}" == count
assert len(parks) == 65
source.write_text(json.dumps(parks, ensure_ascii=False, indent=1)+'\n')
print('Matched 65 NPS acreage and visitation rows.')
