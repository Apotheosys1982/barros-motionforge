import glob,subprocess,json,sys
def read(path):
    pixels=subprocess.check_output(['ffmpeg','-v','error','-i',path,'-pix_fmt','gray','-f','rawvideo','pipe:1'])
    assert len(pixels)>=1170*810,len(pixels)
    return lambda x,y:pixels[y*1170+x]<244
def measure(im):
    out={}
    for name,X,Y,w,h in [('dorsal',6,92,382,311),('medial',390,142,384,220),('lateral',777,142,385,220),('neutral',6,454,382,287),('half',390,454,384,287),('full',777,452,385,289)]:
        rows=[(y,[x-X for x in range(X+4,X+w-4) if im(x,y)]) for y in range(Y+4,Y+h-1)]
        points=[(x,y-Y) for y,xs in rows for x in xs]
        xs,ys=zip(*points)
        out[name]=dict(bounds=[min(xs),max(xs),max(ys)],rows=[[y-Y,min(v),max(v)] for y,v in rows if v and (y-Y)%15==0])
        if name in ('medial','lateral'):
            stations=[]
            for z in [-68,-60,-52,-43,-26,-10,10,29,48,70,92,112,126,136,144,152,160,170,180,190,200]:
                k=(max(xs)-min(xs))/277
                x=round(min(xs)+(z+69)*k)
                yy=[v for u,v in points if u==x]
                if yy:stations.append([z,round((max(ys)-max(yy))/k,1),round((max(ys)-min(yy))/k,1)])
            out[name]['sections']=stations
    return out
if __name__=='__main__':
 print(json.dumps(measure(read(sys.argv[1]))))
