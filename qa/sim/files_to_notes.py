"""Puts small files (a model .bin, a model JSON) into the job's annotations, gzip + base64,
as notices titled "file <name> <i>/<n>" (at most 10 per step). The cloud QA session can't
download artifacts; qa/sim/notes_to_files.py <sha> [job name part] [out dir] puts them back."""
import base64, gzip, os, sys

CHUNK = 4000
for path in sys.argv[1:]:
    if not os.path.exists(path):
        print("::notice title=file missing::" + path)
        continue
    data = base64.b64encode(gzip.compress(open(path, "rb").read(), 9)).decode()
    parts = [data[i:i + CHUNK] for i in range(0, len(data), CHUNK)]
    name = os.path.basename(path)
    if len(parts) > 10:
        print("::notice title=file too big::%s needs %d notes" % (name, len(parts)))
        continue
    for i, p in enumerate(parts, 1):
        print("::notice title=file %s %d/%d::%s" % (name, i, len(parts), p))
