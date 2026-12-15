"""Index the official VOA Learning English podcasts. Never request an enclosure."""
import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import urlopen
from xml.etree import ElementTree

# Only original language-learning shows. No news footage, films, or wire feeds.
SHOWS = {'3619': 'video', '5535': 'audio', '4456': 'audio', '4716': 'video'}
HOSTS = {'video': 'voa-video-ns.akamaized.net', 'audio': 'voa-audio.voanews.eu'}
ITUNES = '{http://www.itunes.com/dtds/podcast-1.0.dtd}'
AGENCY = re.compile(r'\b(?:Reuters|Associated Press|AP|AFP|Getty|Shutterstock)\b', re.I)


def read_show(zone, folder=None):
    video = SHOWS[zone] == 'video'
    if folder:
        return (folder / (zone + '.xml')).read_bytes()
    endpoint = 'video.aspx' if video else ''
    with urlopen(f'https://learningenglish.voanews.com/podcast/{endpoint}?zoneId={zone}', timeout=25) as r:
        xml = r.read(2_000_001)
        if len(xml) > 2_000_000 or b'<!DOCTYPE' in xml.upper():
            raise ValueError('Unexpected RSS document')
        return xml


def parse(zone, xml):
    kind = SHOWS[zone]
    for item in ElementTree.fromstring(xml).findall('./channel/item')[:250]:
        if AGENCY.search(' '.join(item.itertext())):
            continue
        if (item.findtext(ITUNES+'author') or '').strip() != 'VOA Learning English':
            continue
        link = (item.findtext('link') or '').strip()
        match = re.fullmatch(r'https://learningenglish\.voanews\.com/a/(?:[\w-]+/)?(\d+)\.html', link)
        title = ' '.join((item.findtext('title') or '').split())
        enc = item.find('enclosure')
        if not match or enc is None or not title:
            continue
        url = enc.get('url', '')
        parts = urlsplit(url)
        if parts.scheme != 'https' or parts.netloc != HOSTS[kind]:
            continue
        if not parts.path.endswith('.mp4' if kind == 'video' else '.mp3'):
            continue
        clock = (item.findtext(ITUNES+'duration') or '').strip()
        if not re.fullmatch(r'(?:\d{1,2}:){0,2}\d{1,4}', clock):
            continue
        seconds = sum(int(v)*60**i for i, v in enumerate(reversed(clock.split(':'))))
        if 10 <= seconds <= 1800:
            yield dict(id='voa-'+match[1], zone=zone, title=title[:180], seconds=seconds, url=url)


def update(dest, folder=None, limit=250):
    old = json.loads(dest.read_text()) if dest.exists() else []
    rows, failed = {}, []
    for zone in SHOWS:
        previous = [v for v in old if v['zone'] == zone]
        try:
            batch = list(parse(zone, read_show(zone, folder)))
            if not batch:
                raise ValueError('Empty feed')
        except Exception as error:
            print(zone, error, file=sys.stderr)
            failed.append(zone)
            batch = previous
        for row in batch[:limit]:
            rows.setdefault(row['id'], row)
    if len(failed) == len(SHOWS):
        raise RuntimeError('All feeds unavailable. Keeping the previous catalogue.')
    if failed and not old:
        raise RuntimeError('Incomplete first sync')
    dest.write_text(json.dumps(list(rows.values()), ensure_ascii=False, indent=2)+'\n')
    print(len(rows), 'VOA episode links', 'unavailable feeds:', failed)


if __name__ == '__main__':
    args = argparse.ArgumentParser()
    args.add_argument('dest', type=Path)
    args.add_argument('--folder', type=Path)
    args.add_argument('--limit', type=int, default=250)
    opts = args.parse_args()
    update(opts.dest, opts.folder, opts.limit)
