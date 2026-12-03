// Reads /content, writes server/data/meta.json and (if MONGODB_URI is set) upserts every note into MongoDB.
const fs=require('fs'),path=require('path'),subjects=require('./config'),{jsonTopics}=require('./note-json');
const txt=s=>s.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const dec=s=>s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi,(m,e)=>{if(e[0]==='#')return String.fromCodePoint(/^#x/i.test(e)?parseInt(e.slice(2),16):+e.slice(1));return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '}[e.toLowerCase()]||m});
const P={tr:'red',ty:'yellow',tb:'black',tm:'mixed'};
function topics(h){const out=[];let m;
 const a=/<section id="([^"]+)" class="topic-section tp (\w+)">[\s\S]*?<\/span>([^<]*)<\/span><span class="tprio">/g;   // finished-design notes
 while((m=a.exec(h)))out.push({id:m[1],title:txt(m[3]),priority:P[m[2]]});
 if(out.length)return out;
 const b=/<section class="tp (t\w)"[^>]*>\s*(?:<hr\/?>)?\s*<h1([^>]*)>([\s\S]*?)<\/h1>/g;                                  // older notebook notes
 while((m=b.exec(h)))out.push({id:(/id="([^"]+)"/.exec(m[2])||[])[1],title:txt(m[3]).replace(/\s+(RED|YELLOW|BLACK|MIXED)$/i,''),priority:P[m[1]]||'black'});
 const c=/<a class="index-card (\w+)-card" href="#([^"]+)">([\s\S]*?)<\/a>/g;                                                       // notes whose topic list is their own index cards
 while((m=c.exec(h))){const t=/<strong>([\s\S]*?)<\/strong>/.exec(m[3]);if(t&&h.includes('id="'+m[2]+'"'))out.push({id:m[2],title:txt(t[1]).replace(/^(Topic\s*)?\d+\s*[.:—-]\s*/i,''),priority:P[{red:'tr',yellow:'ty',black:'tb',mixed:'tm'}[m[1]]]||'black'})}
 const seen=new Set(out.map(t=>t.id));
 const d=/<section\b[^>]*>[\s\S]*?<\/section>/g;
 while((m=d.exec(h))){
  const id=(/<section\b[^>]*\bid="([^"]+)"/.exec(m[0])||[])[1];
  if(!id||!/^topic\d+$/.test(id)||seen.has(id))continue;
  const heading=/<h[1-3]\b[^>]*class="topic-title"[^>]*>([\s\S]*?)<\/h[1-3]>/i.exec(m[0]);
  if(!heading)continue;
  const title=txt(heading[1].replace(/<span\b[^>]*class="(?:tnum|tlabel|tprio)"[^>]*>[\s\S]*?<\/span>/gi,'')).replace(/^\d+\s*/,'');
  if(!title)continue;
  const opening=/<section\b[^>]*>/.exec(m[0])[0],classes=(/class="([^"]+)"/.exec(opening)||[])[1]||'';
  const token=classes.split(/\s+/).find(x=>/^(?:red|yellow|black|mixed|tr|ty|tb|tm|redtopic)$/.test(x));
  const marker=/<(?:div|span)\b[^>]*class="[^"]*\b(?:priority|index-priority)\b[^"]*\b(red|yellow|black|mixed)\b[^"]*"[^>]*>/i.exec(m[0]);
  const priority=P[token]||({red:'red',yellow:'yellow',black:'black',mixed:'mixed',redtopic:'red'}[token])||(marker&&marker[1])||'black';
  out.push({id,title,priority});seen.add(id);
 }
 if(!out.length){const e=/<h1\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h1>/g;while((m=e.exec(h)))out.push({id:m[1],title:dec(txt(m[2])),priority:'black'})}                                         // notebook notes: every <h1 id="..."> heading is a topic
 out.sort((a,b)=>Number(a.id.replace(/\D/g,''))-Number(b.id.replace(/\D/g,'')));
 return out}
// A note is either a full HTML document or JSON (docs/note-format.md); both live in /content.
const load=(s,f)=>{const p=path.join(__dirname,'..','content',s,f);if(!f||!fs.existsSync(p))return null;const raw=fs.readFileSync(p,'utf8');return /\.json$/i.test(f)?{json:JSON.parse(raw)}:{html:raw}};
function build(){return subjects.map(s=>({slug:s.slug,name:s.name,code:s.code,emoji:s.emoji,
 units:s.units.map(([key,title,file],i)=>{const d=load(s.slug,file);
  return {key,n:i+1,title,file,missing:!d,...(d&&d.json?{format:'json'}:{}),topics:d?(d.json?jsonTopics(d.json):topics(d.html)):[],...d}}),
 extras:(s.extras||[]).map(([key,title,file])=>{const d=load(s.slug,file);return {key,title,file,...(d&&d.json?{format:'json'}:{}),...d}}) }))}
module.exports={build};
if(require.main===module)(async()=>{
 const all=build(),meta=all.map(s=>({...s,units:s.units.map(({html,json,...u})=>u),extras:s.extras.map(({html,json,...e})=>e)}));
 fs.writeFileSync(path.join(__dirname,'data','meta.json'),JSON.stringify(meta,null,1));
 console.log('meta.json written:',meta.map(s=>`${s.name} ${s.units.filter(u=>!u.missing).length} units`).join(', '));
 if(process.env.MONGODB_URI){const mongoose=require('mongoose'),Note=require('./model');await mongoose.connect(process.env.MONGODB_URI);
  for(const s of all)for(const u of [...s.units.filter(u=>!u.missing),...s.extras])
   await Note.updateOne({slug:s.slug,key:u.key},{$set:{html:u.html||null,json:u.json||null}},{upsert:true});
  console.log('MongoDB: notes upserted');await mongoose.disconnect()}})();
