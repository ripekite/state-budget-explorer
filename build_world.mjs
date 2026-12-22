// Builds the Countries side and writes it into index.html between the WORLD markers.
//   npm i mapshaper
//   curl -LO https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries_ind.geojson
//   node build_world.mjs path/to/ne_10m_admin_0_countries_ind.geojson
// Figures: src/countries.txt (IMF GFS_COFOG, OECD through Our World in Data, World Bank). Page: src/world.html
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const src=process.argv[2],bin=process.env.MAPSHAPER||'mapshaper';
const run=(...a)=>JSON.parse(execFileSync(bin,[src,'-filter','ADM0_A3!=="ATA"',...a],{maxBuffer:1e9,stdio:['ignore','pipe','ignore']}).toString());
const shp=run('-simplify','weighted','1.2%','keep-shapes','-clean','-filter-islands','min-area=2500km2','-o','-','format=geojson','precision=0.01'),pts=run('-points','inner','-o','-','format=geojson');
// Equal Earth projection, so countries keep their true relative size
const A=[1.340264,-.081106,.000893,.003796],r=Math.PI/180;
const pr=([lo,la])=>{const t=Math.asin(Math.sqrt(3)/2*Math.sin(la*r)),q=t*t,s=q*q*q;return [2*Math.sqrt(3)*lo*r*Math.cos(t)/(3*(9*A[3]*s*q+7*A[2]*s+3*A[1]*q+A[0])),-t*(A[3]*s*q+A[2]*s+A[1]*q+A[0])]};
const W=1000,top=pr([0,83.5])[1],bot=pr([0,-56])[1],x0=pr([-180,0])[0],k=W/(-2*x0),PAD=12,H=Math.ceil((bot-top)*k)+PAD*2,n=v=>+v.toFixed(1),P=c=>{const [x,y]=pr(c);return [n((x-x0)*k),n((y-top)*k+PAD)]};
const t=v=>String(n(v)).replace(/^(-?)0\./,'$1.');
const ring=R=>{let o='',px,py;R.slice(0,-1).forEach((c,i)=>{const [x,y]=P(c);if(!i)o=`M${x} ${y}`;else{const dx=n(x-px),dy=n(y-py);if(!dx&&!dy)return;o+=`l${t(dx)}${dy<0?'':' '}${t(dy)}`}px=x;py=y});return o+'z'};
const EN={CHN:'China',USA:'United States',GBR:'United Kingdom',CZE:'Czechia',KOR:'South Korea',ARE:'United Arab Emirates',DOM:'Dominican Republic',TUR:'Türkiye',RUS:'Russia'},HI={USA:'अमेरिका',GBR:'ब्रिटेन',KOR:'दक्षिण कोरिया',NLD:'नीदरलैंड',TUR:'तुर्किये',RUS:'रूस'};
const en=new Intl.DisplayNames('en',{type:'region'}),hi=new Intl.DisplayNames('hi',{type:'region'});
const nm=p=>{const c=p.ISO_A2_EH&&/^[A-Z]{2}$/.test(p.ISO_A2_EH)?p.ISO_A2_EH:'';return [EN[p.ADM0_A3]||p.NAME_EN||(c&&en.of(c))||p.NAME,HI[p.ADM0_A3]||(c&&hi.of(c)!==c?hi.of(c):p.NAME_HI)||p.NAME,c]};
const raw=fs.readFileSync('src/countries.txt','utf8').trim().split('\n').filter(l=>l[0]!=='#').map(l=>l.split(' ')),have=new Set(raw.map(a=>a[0]));
const info={};for(const f of pts.features){const p=f.properties;if(!info[p.ADM0_A3]||f.geometry){const g=f.geometry&&(f.geometry.type==='Point'?f.geometry.coordinates:f.geometry.coordinates[0]);info[p.ADM0_A3]={n:nm(p),c:g&&P(g)}}}
const s={},grey=[];let extra=0;
for(const f of shp.features){const p=f.properties,g=f.geometry;if(!g)continue;const d=(g.type==='Polygon'?[g.coordinates]:g.coordinates).map(q=>q.map(ring).join('')).join('');
 if(have.has(p.ADM0_A3)||p.ADM0_A3==='IND')s[p.ADM0_A3]=(s[p.ADM0_A3]||'')+d;else{const [a,b]=nm(p);grey.push([a,b,d])}}
const D=raw.map(([c,y,v,sz,life,pop])=>{const a=v.split(',').map(Number),t=a.reduce((x,z)=>x+z,0);if(a.length!==10||Math.abs(t-100)>.03)throw Error(c+' adds to '+t);
 const m=/^([HE])([\d.]+)$/.exec(sz),size=m?+(m[2]/a[m[1]==='H'?6:8]*100).toFixed(1):null,[e,h,i]=info[c].n;return [c,i,e,h,+y,a,size,+(+life).toFixed(1),+(pop/1e6).toFixed(pop<1e7?2:1),['CHL','COL','KOR'].includes(c)?1:0,info[c].c]}).sort((a,b)=>a[2].localeCompare(b[2]));
const box=(a,b,c,d)=>{const q=[];for(let i=0;i<=10;i++)for(const e of[b,(b+d)/2,d])q.push(P([a+(c-a)*i/10,e]));const X=q.map(z=>z[0]),Y=q.map(z=>z[1]);return [Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)].map(Math.round)};
const G={w:W,h:H,s,g:grey,z:{world:[0,0,W,H],europe:box(-24,35,45,70),asia:box(33,-11,148,54),africa:box(-20,-35,53,37),americas:box(-125,-55,-34,62)}};
let page=fs.readFileSync('src/world.html','utf8').replace('/*WDATA*/[]',()=>JSON.stringify(D)).replace('/*WGEO*/{}',()=>JSON.stringify(G)),h=fs.readFileSync('index.html','utf8');
const a='<!--WORLD-->',b='<!--ENDWORLD-->';if(!h.includes(a))throw Error('no WORLD marker');
h=h.slice(0,h.indexOf(a)+a.length)+'\n'+page.trim()+'\n'+h.slice(h.indexOf(b));fs.writeFileSync('index.html',h);
console.log(D.length,'countries;',grey.length,'without figures; map',W+'x'+H,Math.round(JSON.stringify(G).length/1024)+' KB; page',Math.round(h.length/1024)+' KB');
console.log(D.map(d=>d[2]+'/'+d[3]+(d[6]?' '+Math.round(d[6]):' -')).join(' · '));
