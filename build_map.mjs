// Turns DataMeet's state boundaries (CC BY 4.0) into small SVG paths and writes them into index.html.
//   npm i mapshaper
//   curl -LO https://raw.githubusercontent.com/datameet/maps/master/States/Admin2.shp   (also .dbf .shx .prj)
//   node build_map.mjs path/to/Admin2.shp
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const src=process.argv[2],W=540,run=(...a)=>execFileSync('npx',['mapshaper',src,...a],{maxBuffer:1e9,stdio:['ignore','pipe','ignore']}).toString();
const proj=['-proj','+proj=lcc +lat_1=12.473 +lat_2=35.173 +lat_0=24 +lon_0=80'];
const shapes=JSON.parse(run('-simplify','weighted','0.45%','keep-shapes',...proj,'-o','-','format=geojson')),pts=JSON.parse(run(...proj,'-points','inner','-o','-','format=geojson'));
const area=r=>Math.abs(r.reduce((t,p,i)=>{const q=r[(i+1)%r.length];return t+p[0]*q[1]-q[0]*p[1]},0)/2),polys=g=>g.type==='Polygon'?[g.coordinates]:g.coordinates;
let x0=1e12,x1=-1e12,y0=1e12,y1=-1e12;for(const f of shapes.features)for(const p of polys(f.geometry))for(const [x,y] of p[0]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
const k=(W-8)/(x1-x0),H=Math.ceil((y1-y0)*k+8),P=([x,y])=>[((x-x0)*k+4),((y1-y)*k+4)],n=v=>+v.toFixed(1);
const t=v=>String(n(v)).replace(/^(-?)0\./,'$1.');
// relative steps keep the paths short
const ring=r=>{let o='',px,py;r.slice(0,-1).forEach((c,i)=>{const [x,y]=P(c).map(n);if(!i)o=`M${x} ${y}`;else{const dx=n(x-px),dy=n(y-py);if(!dx&&!dy)return;o+=`l${t(dx)}${dy<0?'':' '}${t(dy)}`}px=x;py=y});return o+'z'};
const out={};
for(const f of shapes.features){const name=f.properties.ST_NM,ps=polys(f.geometry).map(p=>[area(p[0]),p]).sort((a,b)=>b[0]-a[0]);
 let d;if(name==='Lakshadweep')d=ps.slice(0,9).map(([,p])=>{const [x,y]=P(p[0][0]).map(n);return `M${n(x-1.6)} ${y}a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0z`}).join('');
 else d=ps.filter(([a],i)=>i===0||a>(name==='Puducherry'||name.startsWith('Dadra')?1e6:4e7)).map(([,p])=>p.map(ring).join('')).join('');
 out[name]={d}}
for(const f of pts.features){const c=P(f.geometry.type==='Point'?f.geometry.coordinates:f.geometry.coordinates[0]);out[f.properties.ST_NM].c=c.map(n)}
let h=fs.readFileSync('index.html','utf8');const a='/*GEO*/',b='/*ENDGEO*/',geo=`{w:${W},h:${H},s:${JSON.stringify(out)}}`;
if(h.includes(a)){h=h.slice(0,h.indexOf(a)+a.length)+geo+h.slice(h.indexOf(b));fs.writeFileSync('index.html',h)}
console.log(Object.keys(out).length,'areas',W+'x'+H,(geo.length/1024).toFixed(0)+' KB');
