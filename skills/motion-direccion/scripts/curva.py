# curva.py video f0 f1 modo  -> mide por fotograma: area de pixeles distintos al color de fondo (esquina) y luminancia media
import sys, av, numpy as np
v, f0, f1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
c = av.open(v); i = 0; prev=None
for fr in c.decode(video=0):
    if i > f1: break
    if i >= f0:
        a = fr.to_ndarray(format='rgb24').astype(np.int16)
        bg = a[5:15, -15:-5].reshape(-1,3).mean(0)
        dif = (np.abs(a-bg).sum(2) > 60).mean()
        lum = a.mean()
        mv = 0 if prev is None else np.abs(a-prev).mean()
        print(f"{i:5d} area={dif:.3f} r~{dif**0.5:.3f} lum={lum:6.1f} mov={mv:5.2f}")
        prev = a
    i += 1
