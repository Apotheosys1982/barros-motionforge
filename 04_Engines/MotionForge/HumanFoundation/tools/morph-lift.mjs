// In-memory diagnostic variation of the Walking anchor, never saved to the library.
// Keep the big-toe tip over a fixed sagittal location during the roll.
export function lift(walk,side,angle){
 const foot=i=>.141*Math.cos(i*Math.PI/180)-.069*Math.sin(i*Math.PI/180)
 const s=side==='Left'?1:-1
 const target=[.11*s,.08,-.15+foot(35)-foot(angle),angle]
 const other=[-.11*s,.083,.25]
 return {...walk,feet:s>0?[target,other]:[other,target]}
}
