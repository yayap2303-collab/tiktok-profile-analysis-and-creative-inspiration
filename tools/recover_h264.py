"""An interrupted render leaves an mp4 without an index. The pictures are still in it: this pulls them out as a raw H.264 stream.
usage: recover_h264.py <good mp4 made with the same settings> <broken mp4> <out.h264>"""
import subprocess, struct, sys
good, bad, out = sys.argv[1:4]
head = subprocess.run(['ffmpeg', '-v', 'error', '-i', good, '-c', 'copy', '-bsf:v', 'h264_mp4toannexb', '-frames:v', '1', '-f', 'h264', '-'], capture_output=True).stdout
nals = [n for n in head.replace(b'\x00\x00\x00\x01', b'\x00\x00\x01').split(b'\x00\x00\x01') if n]; ps = [n for n in nals if n[0] & 31 in (7, 8)][:2]
d = open(bad, 'rb').read(); p = d.find(b'mdat') + 4; o = bytearray(); k = 0
for n in ps: o += b'\x00\x00\x00\x01' + n
while p + 5 < len(d):
    n = struct.unpack('>I', d[p:p + 4])[0]
    if n == 0 or p + 4 + n > len(d) or (d[p + 4] & 31) not in (1, 5, 6, 7, 8, 9) or d[p + 4] & 128: break
    o += b'\x00\x00\x00\x01' + d[p + 4:p + 4 + n]; k += (d[p + 4] & 31) in (1, 5); p += 4 + n
open(out, 'wb').write(o); print(out, 'pictures', k, 'used', p, 'of', len(d))
