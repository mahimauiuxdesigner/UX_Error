# Draft 02: rebuilds the carousel from draft-01 varG with the fixes, no re-render of the art.
# python3 build.py   ->  01-hook.mp4 ... 07-rate.mp4 and ux-surgery-draft-02.mp4
import subprocess, numpy as np, os
from PIL import Image, ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); SRC=H+'/../draft-01/ux-surgery-draft-01-varG.mp4'
W,HT,FPS=1080,1350,30
L=lambda p:np.asarray(Image.open(H+'/layers/'+p).convert('RGBA')).astype(np.float32)
promise=L('hook-promise.png'); base=L('hook-base.png')
patch={n:L(f'patch-step-{n}.png') for n in (1,2,4)}
patch['dead']=L('patch-dead.png')   # coffin slide without the comment bar
dref=L('dead-ref.png')[...,:3]   # coffin slide as it settles, bar included: only pixels that still match it get replaced
# slide name, first frame, last frame (inclusive) in varG, step patch, hold seconds at the end
SL=[('01-hook',59,141,None,1.8),('02-step-1',156,261,1,0),('03-step-2',272,380,2,0),('04-step-3',389,495,None,0),
    ('05-step-4',506,609,4,0),('06-dead-ux',624,790,'dead',0),('07-rate',803,1010,None,0)]
def over(f,lay,op=1.0):
    a=lay[...,3:4]/255*op; f[:]=f*(1-a)+lay[...,:3]*a
ys,xs=np.where(promise[...,3]>0); PB=(ys.min()-14,ys.max()+14,xs.min()-14,xs.max()+14)
sw=np.zeros_like(base); sw[1180:1345,760:1080]=base[1180:1345,760:1080]; sw=np.roll(np.roll(sw,-1,0),4,1)   # swipe only, aligned to varG
dec=subprocess.Popen(['ffmpeg','-v','error','-i',SRC,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
def enc(name): return subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{HT}','-r',str(FPS),'-i','-',
    '-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-shortest','-c:v','libx264','-crf','16','-preset','slow','-pix_fmt','yuv420p',
    '-c:a','aac','-b:a','128k','-movflags','+faststart',H+f'/{name}.mp4'],stdin=subprocess.PIPE)
i=-1; plate=None; cur=None; out=None
while True:
    b=dec.stdout.read(W*HT*3)
    if len(b)<W*HT*3: break
    i+=1; f=np.frombuffer(b,np.uint8).reshape(HT,W,3).astype(np.float32)
    if i==59: plate=f[PB[0]:PB[1],PB[2]:PB[3]].copy()      # lit hook, before the pill fades in
    s=next((x for x in SL if x[1]<=i<=x[2]),None)
    if s is None: continue
    if s is not cur:
        cur=s; out=enc(s[0])
    if s[0]=='01-hook':
        f[PB[0]:PB[1],PB[2]:PB[3]]=plate
        over(f,promise,min(1,max(0,(i/FPS-2.37)/0.33)))
        f[1200:1340,800:1080]=9; over(f,sw)
    if s[3]=='dead':
        r=f[1200:1330]; d=Image.fromarray(np.clip(np.abs(r-dref[1200:1330]).max(2),0,255).astype(np.uint8))
        d=np.asarray(d.filter(ImageFilter.BoxBlur(6)).point(lambda v:255 if v>28 else 0).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)
        m=(1-d/255)[...,None]   # 1 = bar, replace; 0 = coffin passing in front, keep
        ch=r.max(2)-r.min(2); txt=Image.fromarray(((r.max(2)>95)&(ch<28)).astype(np.uint8)*255).filter(ImageFilter.MaxFilter(5))
        txt=(np.asarray(txt)>0)[...,None]&(m<0.5)                     # bar letters showing through the coffin's shadow
        dark=patch['dead'][1200:1330,:,:3]*0.82                            # plain background, a touch darker for the shadow
        r[:]=np.where(txt,dark,r)
        lay=patch['dead'][1200:1330].copy(); lay[...,3:]*=m; over(f[1200:1330],lay)
    elif s[3]: over(f,patch[s[3]])
    fr=np.clip(f+.5,0,255).astype(np.uint8).tobytes(); out.stdin.write(fr)
    if i==s[2]:
        for _ in range(round(s[4]*FPS)): out.stdin.write(fr)
        out.stdin.close(); out.wait()
dec.wait()
# one combined preview with short crossfades
names=[s[0] for s in SL]; dur=[(s[2]-s[1]+1)/FPS+s[4] for s in SL]; X=0.3
args=['ffmpeg','-v','error','-y']; [args.extend(['-i',H+f'/{n}.mp4']) for n in names]
fc=[]; prev='0:v'; t=0
for k in range(1,len(names)):
    t+=dur[k-1]-X; lab=f'v{k}'; fc.append(f'[{prev}][{k}:v]xfade=transition=fade:duration={X}:offset={t:.3f}[{lab}]'); prev=lab
args+=['-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-filter_complex',';'.join(fc),'-map',f'[{prev}]','-map',f'{len(names)}:a','-shortest',
       '-c:v','libx264','-crf','16','-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',H+'/ux-surgery-draft-02.mp4']
subprocess.run(args,check=True)
print('done')
