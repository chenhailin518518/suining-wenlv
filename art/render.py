"""Optional production tool. Video and print files are already in media/."""
import base64, subprocess, sys
from pathlib import Path
import imageio_ffmpeg
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
out=here.parent/'media'
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',args=['--disable-accelerated-2d-canvas'])
    p=b.new_page();p.set_content('<body></body>');p.add_script_tag(path=here/'river-film.js')
    def save(name,expression):
        data=p.evaluate('()=>{'+expression+';return canvas.toDataURL("image/'+('png' if name.endswith('.png') else 'jpeg')+'",.90).split(",")[1]}')
        (out/name).write_bytes(base64.b64decode(data))
    for i in range(5):
        save(f'{i}.jpg',f'frame({i},0)')
        data=p.evaluate('''()=>{let a=document.createElement('canvas');a.width=240;a.height=135;a.getContext('2d').drawImage(canvas,0,0,240,135);return a.toDataURL('image/jpeg',.87).split(',')[1]}''')
        (out/f'{i}s.jpg').write_bytes(base64.b64decode(data))
        if '--video' in sys.argv:
            cmd=[imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-threads','5','-preset','fast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',str(out/f'{i}.mp4')]
            with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
                for n in range(192):
                    proc.stdin.write(base64.b64decode(p.evaluate('([i,n])=>{frame(i,n/24);return jpg()}',[i,n])))
                proc.stdin.close();assert proc.wait()==0
            print('encoded',i,flush=True)
    if (here/'album-art.js').exists():
        p.add_script_tag(path=here/'album-art.js')
        for name in ['p0','p1','p2','p3','p4','p5','p6','city','lotus','hill','museum']:
            save(name+('.png' if name=='p5' else '.jpg'),f'illustrate("{name}")')
    b.close()
