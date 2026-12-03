// Reads /content, writes server/data/meta.json and (if MONGODB_URI is set) upserts every note into MongoDB.
const fs=require('fs'),path=require('path'),subjects=require('./config'),{jsonTopics}=require('./note-json');
// A note is one JSON file (docs/note-format.md) in /content.
const load=(s,f)=>{const p=path.join(__dirname,'..','content',s,f);return f&&fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):null};
function build(){return subjects.map(s=>({slug:s.slug,name:s.name,code:s.code,emoji:s.emoji,
 units:s.units.map(([key,title,file],i)=>{const json=load(s.slug,file);return {key,n:i+1,title,file,missing:!json,topics:json?jsonTopics(json):[],json}}),
 extras:(s.extras||[]).map(([key,title,file])=>{const json=load(s.slug,file);return {key,title,file,json}})}))}
module.exports={build};
if(require.main===module)(async()=>{
 const all=build(),meta=all.map(s=>({...s,units:s.units.map(({json,...u})=>u),extras:s.extras.map(({json,...e})=>e)}));
 fs.writeFileSync(path.join(__dirname,'data','meta.json'),JSON.stringify(meta,null,1));
 console.log('meta.json written:',meta.map(s=>`${s.name} ${s.units.filter(u=>!u.missing).length} units`).join(', '));
 if(process.env.MONGODB_URI){const mongoose=require('mongoose'),Note=require('./model');await mongoose.connect(process.env.MONGODB_URI);
  for(const s of all)for(const u of [...s.units.filter(u=>!u.missing),...s.extras])
   await Note.updateOne({slug:s.slug,key:u.key},{$set:{html:null,json:u.json||null}},{upsert:true});
  console.log('MongoDB: notes upserted');await mongoose.disconnect()}})();
