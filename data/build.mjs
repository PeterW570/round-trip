// Builds ../public/countries.json: outlines, latitude lines, capitals, continents and facts for each country.
// Run with: npm install && npm run build
import fs from'fs';import*as T from'topojson-client';import*as S from'topojson-simplify';import*as G from'd3-geo';
const raw=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const terr=new Set(['N. Mariana Is.','U.S. Virgin Is.','Guam','American Samoa','Puerto Rico','S. Geo. and the Is.','Br. Indian Ocean Ter.','Saint Helena','Pitcairn Is.','Anguilla','Falkland Is.','Cayman Is.','Bermuda','British Virgin Is.','Turks and Caicos Is.','Montserrat','Jersey','Guernsey','Isle of Man','Niue','Cook Is.','Aruba','Curaçao','W. Sahara','St. Pierre and Miquelon','Wallis and Futuna Is.','St-Martin','St-Barthélemy','Fr. Polynesia','New Caledonia','Fr. S. Antarctic Lands','Åland','Greenland','Faeroe Is.','Macao','Hong Kong','Indian Ocean Ter.','Heard I. and McDonald Is.','Norfolk Island','Ashmore and Cartier Is.','Siachen Glacier','Antarctica','Sint Maarten']);
const ren={'Marshall Is.':'Marshall Islands','United States of America':'United States','Solomon Is.':'Solomon Islands','S. Sudan':'South Sudan','eSwatini':'Eswatini','St. Vin. and Gren.':'St Vincent and the Grenadines','Saint Lucia':'St Lucia','St. Kitts and Nevis':'St Kitts and Nevis','Macedonia':'North Macedonia','Eq. Guinea':'Equatorial Guinea','Dominican Rep.':'Dominican Republic','Dem. Rep. Congo':'DR Congo','Congo':'Republic of the Congo','Central African Rep.':'Central African Republic','Cabo Verde':'Cape Verde','Bosnia and Herz.':'Bosnia and Herzegovina','Antigua and Barb.':'Antigua and Barbuda','Vatican':'Vatican City',"Côte d'Ivoire":'Ivory Coast','Timor-Leste':'East Timor'};
const alias={'United Kingdom':'uk|great britain|britain|england|scotland|wales|northern ireland','United States':'usa|us|america|united states of america','United Arab Emirates':'uae|emirates','Eswatini':'swaziland','Myanmar':'burma','Czechia':'czech republic','DR Congo':'drc|democratic republic of the congo|democratic republic of congo|congo|zaire|congo kinshasa','Republic of the Congo':'congo|congo brazzaville|republic of congo','Ivory Coast':"cote d'ivoire",'East Timor':'timor leste|timor','Cape Verde':'cabo verde','Turkey':'turkiye','Netherlands':'holland','North Korea':'dprk|korea|n korea','South Korea':'korea|republic of korea|s korea','Vatican City':'vatican|holy see','North Macedonia':'macedonia','St Lucia':'saint lucia','St Kitts and Nevis':'st kitts','St Vincent and the Grenadines':'st vincent','Central African Republic':'car|central african rep','Bosnia and Herzegovina':'bosnia|bosnia herzegovina','Papua New Guinea':'png|new guinea','Ireland':'eire|republic of ireland','Trinidad and Tobago':'trinidad','Antigua and Barbuda':'antigua','São Tomé and Principe':'sao tome','Solomon Islands':'solomons','Dominican Republic':'dominican rep','Saudi Arabia':'saudi','Equatorial Guinea':'eq guinea'};
const the=new Set(['United Kingdom','United States','United Arab Emirates','Netherlands','Philippines','Bahamas','Gambia','Maldives','Seychelles','Comoros','Solomon Islands','Marshall Islands','Dominican Republic','Central African Republic','Republic of the Congo']);
const merge={'Somaliland':'Somalia','N. Cyprus':'Cyprus'};
function collect(topo){const m={},o=[];for(const g of topo.objects.countries.geometries){if(!g.type||!g.arcs)continue;const f=T.feature(topo,g).geometry;let p=f.type=='Polygon'?[f.coordinates]:f.coordinates;let n=g.properties.name;n=merge[n]||n;
 if(terr.has(n)){o.push([n,p]);continue}n=ren[n]||n;(m[n]=m[n]||[]).push(...p)}
 const ru=m.Russia,i=ru.findIndex(p=>{const c=G.geoCentroid({type:'Polygon',coordinates:p});return c[0]>32&&c[0]<36.7&&c[1]>44&&c[1]<46.3});if(i>=0){m.Ukraine.push(...ru.splice(i,1));}
 m.Tuvalu=[[[[179.1,-8.6],[179.1,-8.42],[179.24,-8.42],[179.24,-8.6],[179.1,-8.6]]]];
 return[m,o]}
const[full]=collect(raw);
const area=p=>G.geoArea({type:'Polygon',coordinates:p});
const names=Object.keys(full).sort((a,b)=>a.localeCompare(b));
const unwrap=r=>{let k=0;return r.map((q,i)=>{if(i){const d=q[0]-r[i-1][0];if(d>180)k-=360;if(d<-180)k+=360}return[q[0]+k,q[1]]})};
function cuts(p,lat){const x=[];for(const r of p.map(unwrap))for(let i=0;i<r.length-1;i++){const[a,b]=r[i],[c,d]=r[i+1];if((b>lat)!=(d>lat))x.push(a+(lat-b)*(c-a)/(d-b))}x.sort((a,b)=>a-b);const s=[];for(let i=0;i+1<x.length;i+=2)s.push([x[i],x[i+1]]);return s}
const R=x=>Math.round(x*10)/10;
const rows=names.map(n=>{const ps=full[n],big=ps.reduce((a,b)=>area(b)>area(a)?b:a);const c=G.geoCentroid({type:'Polygon',coordinates:big});
 let sp=ps.map(p=>{const y=p[0].map(q=>q[1]);return[Math.min(...y),Math.max(...y)]}).sort((a,b)=>a[0]-b[0]).reduce((a,s)=>{const l=a.at(-1);if(l&&s[0]<=l[1]+.05)l[1]=Math.max(l[1],s[1]);else a.push([...s]);return a},[]).map(s=>s.map(v=>Math.round(v*100)/100));
 return{name:n,the:the.has(n)?1:undefined,alias:alias[n],c:c.map(R),km2:({'Vatican City':0.5,Monaco:2,Nauru:21,Tuvalu:26,'San Marino':61,'Marshall Islands':181,Maldives:300})[n]??Math.round(ps.reduce((s,p)=>s+area(p),0)*6371**2),spans:sp}});
rows.forEach((r,i)=>{const lat=r.c[1]+.001;r.hits=[];rows.forEach((q,j)=>{let s=full[q.name].flatMap(p=>cuts(p,lat)).sort((a,b)=>a[0]-b[0]);
 // join pieces across antimeridian
 if(!s.length)return;s=s.reduce((a,x)=>{const l=a.at(-1);if(l&&x[0]-l[1]<.05)l[1]=x[1];else a.push([...x]);return a},[]);if(s.length>1&&s[0][0]<-179.9&&s.at(-1)[1]>179.9){s.at(-1)[1]=s[0][1]+360;s.shift()}
 const w=s.reduce((a,b)=>b[1]-b[0]>a[1]-a[0]?b:a);let m=(w[0]+w[1])/2;m=((m+540)%360+360)%360-180;if(j==i){r.at=R(m);return}
 r.hits.push([q.name,R(m)])})});
let t=S.presimplify(raw);t=S.simplify(t,S.quantile(t,.3));
const[sm,oth]=collect(t);
const ring=r=>r.map(q=>q.map(R)).filter((q,i,a)=>!i||q[0]!=a[i-1][0]||q[1]!=a[i-1][1]);
const geo=ps=>ps.map(p=>p.map(ring).filter(r=>r.length>3)).filter(p=>p.length&&G.geoArea({type:'Polygon',coordinates:p})<6);
rows.forEach(r=>r.geo=geo(sm[r.name]||[]));
const conts={Africa:'Algeria|Angola|Benin|Botswana|Burkina Faso|Burundi|Cameroon|Cape Verde|Central African Republic|Chad|Comoros|DR Congo|Djibouti|Egypt|Equatorial Guinea|Eritrea|Eswatini|Ethiopia|Gabon|Gambia|Ghana|Guinea|Guinea-Bissau|Ivory Coast|Kenya|Lesotho|Liberia|Libya|Madagascar|Malawi|Mali|Mauritania|Mauritius|Morocco|Mozambique|Namibia|Niger|Nigeria|Republic of the Congo|Rwanda|São Tomé and Principe|Senegal|Seychelles|Sierra Leone|Somalia|South Africa|South Sudan|Sudan|Tanzania|Togo|Tunisia|Uganda|Zambia|Zimbabwe',
Asia:'Afghanistan|Armenia|Azerbaijan|Bahrain|Bangladesh|Bhutan|Brunei|Cambodia|China|East Timor|Georgia|India|Indonesia|Iran|Iraq|Israel|Japan|Jordan|Kazakhstan|Kuwait|Kyrgyzstan|Laos|Lebanon|Malaysia|Maldives|Mongolia|Myanmar|Nepal|North Korea|Oman|Pakistan|Palestine|Philippines|Qatar|Saudi Arabia|Singapore|South Korea|Sri Lanka|Syria|Taiwan|Tajikistan|Thailand|Turkey|Turkmenistan|United Arab Emirates|Uzbekistan|Vietnam|Yemen',
Europe:'Albania|Andorra|Austria|Belarus|Belgium|Bosnia and Herzegovina|Bulgaria|Croatia|Cyprus|Czechia|Denmark|Estonia|Finland|France|Germany|Greece|Hungary|Iceland|Ireland|Italy|Kosovo|Latvia|Liechtenstein|Lithuania|Luxembourg|Malta|Moldova|Monaco|Montenegro|Netherlands|North Macedonia|Norway|Poland|Portugal|Romania|Russia|San Marino|Serbia|Slovakia|Slovenia|Spain|Sweden|Switzerland|Ukraine|United Kingdom|Vatican City',
'North America':'Antigua and Barbuda|Bahamas|Barbados|Belize|Canada|Costa Rica|Cuba|Dominica|Dominican Republic|El Salvador|Grenada|Guatemala|Haiti|Honduras|Jamaica|Mexico|Nicaragua|Panama|St Kitts and Nevis|St Lucia|St Vincent and the Grenadines|Trinidad and Tobago|United States',
'South America':'Argentina|Bolivia|Brazil|Chile|Colombia|Ecuador|Guyana|Paraguay|Peru|Suriname|Uruguay|Venezuela',
Oceania:'Australia|Fiji|Kiribati|Marshall Islands|Micronesia|Nauru|New Zealand|Palau|Papua New Guinea|Samoa|Solomon Islands|Tonga|Tuvalu|Vanuatu'};
for(const[k,v]of Object.entries(conts))for(const n of v.split('|')){const r=rows.find(r=>r.name===n);if(!r)throw Error('no such country '+n);r.cont=k}
for(const r of rows)if(!r.cont)throw Error('no continent: '+r.name);
for(const[n,city,x,y]of JSON.parse(fs.readFileSync('capitals.json'))){const r=rows.find(r=>r.name===n);r.city=city;r.cap=[x,y]}
{const facts=JSON.parse(fs.readFileSync('facts.json')),span=ps=>{const y=ps.flatMap(p=>p[0].map(q=>q[1]));return Math.round((Math.max(...y)-Math.min(...y))*10)/10};
for(const r of rows){if(!facts[r.name])throw Error('no facts: '+r.name);const ps=full[r.name],big=ps.reduce((a,b)=>area(b)>area(a)?b:a);r.facts={...facts[r.name],ns:span(ps),nsMain:span([big])}}}
for(const r of rows){if(!r.cap)throw Error('no capital: '+r.name)}
rows.push({name:'',geo:oth.flatMap(o=>geo(o[1]))});
fs.writeFileSync('../public/countries.json','[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
console.log(fs.statSync('../public/countries.json').size/1e3,'KB');
