// The lab uses indexed, non-interleaved Float32 positions. Accumulate in
// triangle order with the same rounding as BufferGeometry.computeVertexNormals.
export function accelerate(engine){
 const geo=engine.skin.geo
 const original=geo.computeVertexNormals
 geo.computeVertexNormals=function(){
  const {position,normal}=this.attributes
  if(!normal||!this.index||position.isInterleavedBufferAttribute||normal.isInterleavedBufferAttribute)return original.call(this)
  const p=position.array,n=normal.array,tri=this.index.array
  n.fill(0)
  for(let j=0;j<tri.length;j+=3){
   const a=3*tri[j],b=3*tri[j+1],c=3*tri[j+2]
   const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2]
   const u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2]
   const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
   n[a]+=nx;n[a+1]+=ny;n[a+2]+=nz
   n[b]+=nx;n[b+1]+=ny;n[b+2]+=nz
   n[c]+=nx;n[c+1]+=ny;n[c+2]+=nz
  }
  for(let j=0;j<n.length;j+=3){
   const x=n[j],y=n[j+1],z=n[j+2],r=1/(Math.sqrt(x*x+y*y+z*z)||1)
   n[j]=x*r;n[j+1]=y*r;n[j+2]=z*r
  }
  normal.needsUpdate=true
 }
 return engine
}
