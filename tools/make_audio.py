# Қазақша аудиогид: tools/guide.json → assets/audio/<id>.mp3 (edge-tts, kk-KZ-AigulNeural) + js/guide.js
# Іске қосу: python3 tools/make_audio.py
import asyncio, json, os
import edge_tts
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = 'kk-KZ-AigulNeural'

async def one(t, path):
    for n in range(4):
        try:
            await edge_tts.Communicate(t, VOICE, rate='-5%').save(path)
            if os.path.getsize(path) > 1000: return True
        except Exception as e:
            print('  қате:', e); await asyncio.sleep(2 + n * 3)
    return False

async def main():
    items = json.load(open(os.path.join(ROOT, 'tools/guide.json'), encoding='utf-8'))
    d = os.path.join(ROOT, 'assets/audio'); os.makedirs(d, exist_ok=True)
    stamp = os.path.join(d, 'texts.json')
    old = json.load(open(stamp, encoding='utf-8')) if os.path.exists(stamp) else {}
    for it in items:
        say = it.get('say', it['text']); p = os.path.join(d, it['id'] + '.mp3')
        if old.get(it['id']) == say and os.path.exists(p) and os.path.getsize(p) > 1000:
            it['audio'] = True; continue
        ok = await one(say, p); print(it['id'], 'OK' if ok else 'FAIL', flush=True)
        it['audio'] = ok
        if ok: old[it['id']] = say
    json.dump(old, open(stamp, 'w', encoding='utf-8'), ensure_ascii=False)
    out = [{k: v for k, v in it.items() if k != 'say'} for it in items]
    open(os.path.join(ROOT, 'js/guide.js'), 'w', encoding='utf-8').write('window.GUIDE = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
    print('дайын:', sum(1 for i in items if i.get('audio')), '/', len(items))
asyncio.run(main())
