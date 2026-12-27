import fs from 'node:fs'
import assert from 'node:assert/strict'
const url='https://barros-motionforge.netlify.app/'
const title='MotionForge Studio · BARROS Spatial'
const summary='Compare a countermovement jump with Study B, inspect estimated muscle activation and explore 49 poses in four synchronized views.'
const alt='A running pose rendered in silhouette, structural and skeletal views in MotionForge Studio.'
const html=fs.readFileSync('04_Engines/MotionForge/HumanFoundation/HumanFoundationLab.html','utf8')
const meta={
 description:summary,author:'John P. Barros III','application-name':'MotionForge Studio','apple-mobile-web-app-title':'MotionForge',
 'og:site_name':'BARROS Spatial','og:type':'website','og:locale':'en_US','og:title':title,'og:url':url,'og:description':summary,'og:image':url+'motionforge.png','og:image:type':'image/png','og:image:width':'1200','og:image:height':'630','og:image:alt':alt,
 'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':summary,'twitter:image':url+'motionforge.png','twitter:image:alt':alt
}
const head=['<title>'+title+'</title>','<link rel="canonical" href="'+url+'">','<link rel="manifest" href="/site.webmanifest">','<link rel="apple-touch-icon" sizes="180x180" href="/icon-180.png">','<link rel="icon" sizes="32x32" type="image/png" href="/icon-32.png">',
 ...Object.entries(meta).map(([k,v])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+v+'">'),
 '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'WebApplication',name:'MotionForge Studio',url,description:summary,image:url+'motionforge.png',author:{'@type':'Person',name:meta.author},applicationCategory:'DesignApplication',operatingSystem:'Web',browserRequirements:'WebGL 2',softwareVersion:'0.3.0'})+'</script>'].join('\n')
const output=html.replace(/<title>.*?<\/title><link rel="icon" href="data:,">/,()=>head)
assert(output.includes(head)&&output.slice(output.indexOf('<style>'))===html.slice(html.indexOf('<style>')))
const sizes=[32,180,192,512]
const allowed=['motionforge.png',...sizes.map(s=>'icon-'+s+'.png')]
const permitted=[...allowed,...fs.readdirSync('presentation/files'),'_headers','site.webmanifest','robots.txt','sitemap.xml','index.html']
fs.mkdirSync('dist',{recursive:true})
for(const f of fs.readdirSync('dist'))assert(permitted.includes(f)&&fs.lstatSync('dist/'+f).isFile(),f)
for(const f of allowed)fs.copyFileSync('public/'+f,'dist/'+f)
fs.writeFileSync('dist/index.html',output)
fs.writeFileSync('dist/site.webmanifest',JSON.stringify({name:'MotionForge Studio',short_name:'MotionForge',start_url:'/',scope:'/',display:'standalone',background_color:'#ffffff',theme_color:'#ffffff',icons:sizes.map(n=>({src:'/icon-'+n+'.png',sizes:n+'x'+n,type:'image/png'}))}))
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+url+'sitemap.xml\n')
fs.writeFileSync('dist/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+url+'</loc></url></urlset>')
fs.writeFileSync('dist/_headers','/*\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Content-Type-Options: nosniff\n  Cache-Control: public, max-age=0, must-revalidate\n/site.webmanifest\n  Content-Type: application/manifest+json; charset=utf-8\n')
console.log('Verified original CSS and body. Allowlisted',permitted.length,'deployment files.')
import presentPublicIdentity from "../presentation/install.mjs";
presentPublicIdentity("dist");
