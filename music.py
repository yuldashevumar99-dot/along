import numpy as np, subprocess
from scipy.signal import butter,sosfilt
r=32000
rng=np.random.default_rng(72)
def filt(x,lo,hi):
 return sosfilt(butter(2,[lo,hi],fs=r,btype='band',output='sos'),x)
def save(x,name):
 x=np.tanh(x/np.std(x)*.17)
 stereo=np.stack([x+np.roll(x,411)*.09,x+np.roll(x,701)*.11],1)
 subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(r),'-ac','2','-i','-','-b:a','128k','public/'+name+'.mp3'],input=stereo.astype('f').tobytes(),check=True)
for k,bpm in enumerate([74,62,83]):
 beat=60/bpm
 z=np.zeros(round(r*beat*128))
 def add(b,a):
  i=int(b*beat*r)%len(z)
  n=min(len(a),len(z)-i)
  z[i:i+n]+=a[:n]
  z[:len(a)-n]+=a[n:]
 def key(b,m,v,d,attack=.012):
  t=np.arange(int(d*r))/r
  p=2*np.pi*440*2**((m+[0,-3,2][k]-69)/12)*(t+.0006*np.sin(t*5))
  a=np.sin(p+.32*np.sin(2*p)*np.exp(-t*4))+.24*np.sin(2.001*p)+.08*np.sin(3*p)
  add(b,a*v*np.exp(-t*4/d)*np.minimum(1,t/attack)*np.minimum(1,(d-t)*10))
 chords=[(41,57,60,64,67),(40,55,59,62,67),(38,53,57,60,64),(43,53,57,59,62),(36,52,55,59,62),(45,55,60,64,71),(38,53,60,64,69),(43,53,59,62,69)]
 for bar in range(32):
  c=chords[(bar+k*2)%8]
  b=bar*4
  for j,m in enumerate(c[1:]):
   key(b+j*.036,m,.15,5 if k!=1 else 8,.025 if k!=1 else .45)
   if k!=1 and bar%3: key(b+2.57+j*.02,m,.07,1.6)
  key(b,c[0],.38,3.6)
  if k!=1:key(b+2.55,c[0]+(7 if bar%2 else 0),.28,1.6)
  for j,o in enumerate([.56,1,1.57,2.05,3.54]):
   if rng.random()<.49:key(b+o,c[1+(j+bar//2)%4]+12,rng.uniform(.065,.145),rng.uniform(1.1,3))
  if k==1:continue
  for o in ([0,1.57,2.5] if bar%2 else [0,2,2.57]):
   t=np.arange(9600)/r
   add(b+o,.6*np.sin(2*np.pi*(49*t-1.65*np.exp(-t*55)))*np.exp(-t*15))
  for o in [1.03,3.03]:
   t=np.arange(8000)/r
   add(b+o,(.27*filt(rng.normal(size=len(t)),500,6100)+.13*np.sin(1180*t))*np.exp(-t*23))
  for o in range(8):
   t=np.arange(3000)/r
   add(b+o*.5+.064*(o%2),.077*filt(rng.normal(size=len(t)),6000,11900)*np.exp(-t*55))
 for i in range(1,5):z+=np.roll(z,int(beat*r*.75*i))*.10**i
 save(filt(z,34,6800)+rng.normal(0,.002,len(z)),'song'+str(k))
t=np.arange(r*24)/r
for i,(lo,hi) in enumerate([(180,5400),(60,950),(42,300)]):
 x=filt(rng.normal(size=len(t)),lo,hi)
 if i:x*=.66+.31*np.sin(t*np.pi/4)+.12*np.cos(t*np.pi/3)
 else:
  for j in range(2000):
   a=np.arange(1400)/r
   p=rng.integers(0,len(t)-len(a))
   x[p:p+len(a)]+=rng.random()*.38*np.sin(a*rng.uniform(2000,18000))*np.exp(-a*109)
 save(x,['rain','waves','wind'][i])
