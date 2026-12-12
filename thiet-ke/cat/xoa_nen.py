# Xoá nền xám tờ ChatGPT: loang từ mép, xoá lỗ nền kín, đổi bóng xám thành bóng tối mờ, ăn 2 lớp viền sáng, thu nhỏ theo alpha nhân trước (không loang trắng). Bản thử 13/12, bước 2 dựng công cụ cắt từ đây.
from PIL import Image, ImageFilter
import numpy as np
from collections import deque
def cut(path, box, thr=40, eat=2):
    im=Image.open(path).convert('RGBA').crop(box); a=np.array(im).astype(int)
    h,w=a.shape[:2]; bg=np.median(np.concatenate([a[0,:,:3],a[-1,:,:3],a[:,0,:3],a[:,-1,:3]]),axis=0)
    seen=np.zeros((h,w),bool); q=deque()
    for y in range(h): q.extend([(y,0),(y,w-1)])
    for x in range(w): q.extend([(0,x),(h-1,x)])
    while q:
        y,x=q.popleft()
        if y<0 or x<0 or y>=h or x>=w or seen[y,x]: continue
        if abs(a[y,x,:3]-bg).sum()>thr: continue
        seen[y,x]=True; q.extend([(y+1,x),(y-1,x),(y,x+1),(y,x-1)])
    # lỗ nền kín (quai nồi, kẽ tay): cùng màu nền mà không nối ra mép
    close=(np.abs(a[...,:3]-bg).sum(2)<=thr)&~seen
    seen|=close
    # bóng đổ xám dưới chân: đổi thành bóng tối trong suốt
    sat=a[...,:3].max(2)-a[...,:3].min(2); l=a[...,:3].mean(2)
    ys=np.arange(h)[:,None]*np.ones((1,w))
    shad=(~seen)&(sat<40)&(l>110)&(l<bg.mean()-3)&(ys>h*0.7)
    # ăn viền: pixel sát nền mà sáng hơn đường viền tối thì bỏ
    lum=a[...,:3].mean(2)
    for _ in range(eat):
        m=np.zeros_like(seen); m[1:]|=seen[:-1]; m[:-1]|=seen[1:]; m[:,1:]|=seen[:,:-1]; m[:,:-1]|=seen[:,1:]
        edge=m&~seen&(lum>90)
        seen|=edge
    a[seen,3]=0
    a[shad,0:3]=(28,20,38); a[shad,3]=90
    # tô màu viền vào chỗ trong suốt để thu nhỏ không loang trắng
    a[seen,0:3]=(28,20,38)
    o=Image.fromarray(a.astype('uint8')); return o.crop(o.getbbox())
def sz(im,h):
    # thu nhỏ theo alpha nhân trước
    a=np.array(im).astype(float); a[...,:3]*=a[...,3:]/255
    p=Image.fromarray(a.astype('uint8'),'RGBA').resize((round(im.width*h/im.height),h),Image.LANCZOS)
    b=np.array(p).astype(float); al=b[...,3:]; b[...,:3]=np.where(al>0,b[...,:3]*255/np.maximum(al,1),0)
    b=np.clip(b,0,255); return Image.fromarray(b.astype('uint8'),'RGBA')
