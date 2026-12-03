import {useEffect,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {AnimatePresence,motion,MotionConfig,useReducedMotion,useScroll,useSpring,useTransform} from 'framer-motion';
import gsap from 'gsap';
import {ChevronDown,Menu,X} from 'lucide-react';
import BranchedMenu from './BranchedMenu.jsx';
import NoteTemplate from './notes/NoteTemplate.jsx';
import NOTE_CSS from './notes/reader.css?inline';
import {Counter,CursorGlow,EASE,InView,Magnetic,ScrollProgress,cascade,dropIn,reducedMotion,rise,useGsap,useTilt} from './motion.jsx';
const STATIC=import.meta.env.VITE_STATIC==='1',API_SUBJECTS=STATIC?'/data/subjects.json':'/api/subjects',noteUrl=(s,u)=>STATIC?`/notes/${s}/${u.key}.json`:`/notes/${s}/${u.key}`;
let SX;async function search(q){if(!STATIC)return fetch('/api/search?q='+encodeURIComponent(q)).then(r=>r.json());SX=SX||await fetch('/data/search.json').then(r=>r.json());
  const v=q.toLowerCase().trim(),out=[];for(const s of SX.meta)for(const u of s.units){const lab=`Unit ${u.n}: ${u.title}`;if(lab.toLowerCase().includes(v))out.push({subject:s.name,unit:lab,title:lab,to:`${s.slug}/${u.key}`});for(const t of u.topics)if(t.title.toLowerCase().includes(v))out.push({subject:s.name,unit:lab,title:t.title,priority:t.priority,to:`${s.slug}/${u.key}/${t.id}`})}
  const seen=new Set(out.map(o=>o.to.split('/').slice(0,2).join('/')));for(const s of SX.meta)for(const u of [...s.units,...(s.extras||[])]){const k=s.slug+'/'+u.key;if(!seen.has(k)&&SX.texts[k]&&SX.texts[k].includes(v))out.push({subject:s.name,unit:'Mentioned in',title:u.n?`Unit ${u.n}: ${u.title}`:u.title,to:k})}return out.slice(0,30)}
const BRAND='Paperlight',AUTHOR='Raushan Kumar Saw',ROMAN=['I','II','III','IV','V','VI','VII','VIII'];
const useRoute=()=>{const get=()=>location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);const[r,s]=useState(get);
  useEffect(()=>{const f=()=>{s(get());scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);return r};
const useLocal=(k,d)=>{const[v,s]=useState(()=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}});return[v,x=>{s(x);try{localStorage.setItem(k,JSON.stringify(x))}catch{}}]};
const Go=({to,...p})=><a href={'#/'+to} {...p}/>,MGo=motion.a;const Dot=({p})=><i className={'dot '+p} title={p}/>;
const tally=ts=>ts.reduce((a,t)=>(a[t.priority]=(a[t.priority]||0)+1,a),{red:0,yellow:0,black:0,mixed:0});
// the priority bar of a unit grows from nothing the first time it is seen
const Stack=({topics})=>{const c=tally(topics),n=topics.length||1;return<div className="stack">{['red','mixed','yellow','black'].map(k=>c[k]?<motion.b key={k} className={k} style={{flexGrow:c[k]/n}} initial={{flexGrow:0}} whileInView={{flexGrow:c[k]/n}} viewport={{once:true,amount:.4}} transition={{duration:1,ease:EASE}} title={`${c[k]} ${k}`}/>:null)}</div>};
const allTopics=s=>s.units.flatMap(u=>u.topics),ready=s=>s.units.filter(u=>!u.missing),pad=n=>String(n).padStart(2,'0');
const scrollTo_=id=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
const spin={type:'spring',stiffness:260,damping:16};   // the diamond logo turns a quarter on hover

// the background video eases in, then breathes very slowly
const Bg=({mode='home'})=>{const v=useRef();useEffect(()=>{const el=v.current,f=()=>{if(el)el.playbackRate=.4};f();el?.addEventListener("loadedmetadata",f);el?.addEventListener("play",f);
  const ctx=reducedMotion()?null:gsap.context(()=>{gsap.fromTo(el,{scale:1.16},{scale:1,duration:2.8,ease:'power2.out'});gsap.to(el,{scale:1.05,duration:16,ease:'sine.inOut',repeat:-1,yoyo:true,delay:2.8})});
  return()=>{ctx?.revert();el?.removeEventListener("loadedmetadata",f);el?.removeEventListener("play",f)}},[]);return<div className={'bg '+mode} aria-hidden="true"><video ref={v} src="/hero.mp4" autoPlay loop muted playsInline/></div>};

function Palette({onClose}){const[q,setQ]=useState(''),[res,setRes]=useState([]);
  useEffect(()=>{const k=e=>e.key==='Escape'&&onClose();addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
  useEffect(()=>{if(q.trim().length<2)return setRes([]);const t=setTimeout(()=>search(q).then(setRes),150);return()=>clearTimeout(t)},[q]);
  const state=q.trim().length<2?'empty':res.length?'hits':'none';
  // the backdrop only dims; the box springs in and the results slide in after it
  return<motion.div className="scrim" onClick={onClose} initial={{backgroundColor:'rgba(0,0,0,0)'}} animate={{backgroundColor:'rgba(0,0,0,0.6)'}} exit={{backgroundColor:'rgba(0,0,0,0)'}} transition={{duration:.25}}>
   <motion.div className="palette" onClick={e=>e.stopPropagation()} initial={{opacity:0,scale:.94,y:-22}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:.96,y:-12}} transition={{type:'spring',stiffness:420,damping:32}}>
    <input autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="Search topics, e.g. Bresenham, SLA, hypervisor…"/>
    <motion.div key={state} className="plist" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.22}}>
     {state==='empty'?<p className="none">Type at least 2 letters. Searches every topic and the full text of all notes.</p>:state==='none'?<p className="none">No match</p>
      :res.map((r,i)=><MGo key={i} href={'#/'+r.to} onClick={onClose} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{duration:.25,delay:Math.min(i,10)*.02}} whileHover={{x:6}}>{r.priority&&<Dot p={r.priority}/>}<span>{r.title}<small>{r.subject} · {r.unit}</small></span></MGo>)}
    </motion.div></motion.div></motion.div>}

const Diamond=()=><svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M14 2L26 14L14 26L2 14L14 2Z" fill="white" fillOpacity="0.9"/><path d="M14 8L20 14L14 20L8 14L14 8Z" fill="white" fillOpacity="0.5"/></svg>;
const menu={hidden:{opacity:0,y:-10,scale:.97},visible:{opacity:1,y:0,scale:1,transition:{duration:.22,ease:EASE,staggerChildren:.035,delayChildren:.05}},exit:{opacity:0,y:-8,scale:.97,transition:{duration:.14,ease:'easeIn'}}};
const menuItem={hidden:{opacity:0,x:-10},visible:{opacity:1,x:0,transition:{duration:.25,ease:EASE}},exit:{opacity:0}};
const Nav=({subjects,open})=>{const[m,setM]=useState(null),[mob,setMob]=useState(false),
  res=subjects.flatMap(s=>(s.extras||[]).map(e=>({label:e.title,to:s.slug+'/'+e.key}))),
  sec=id=>{setMob(false);setM(null);if(!location.hash.replace(/^#\/?/,''))scrollTo_(id);else{location.hash='#/';setTimeout(()=>scrollTo_(id),450)}},
  items=[{label:'Home',to:''},{label:'Subjects',sec:'subjects',list:subjects.map(s=>({label:s.emoji+' '+s.name,to:s.slug}))},{label:'How to use',sec:'how'},res.length&&{label:'Question banks',list:res}].filter(Boolean),
  first=subjects[0];
  return<nav className="fp relative z-20 flex items-center justify-between w-full px-5 sm:px-6 md:px-12 lg:px-16 py-4 sm:py-5">
   <div className="flex items-center gap-8 lg:gap-10"><Go to="" className="flex items-center gap-2"><motion.span className="inline-flex" whileHover={{rotate:90,scale:1.12}} transition={spin}><Diamond/></motion.span><span className="brandname text-white text-lg sm:text-xl font-medium tracking-tight">{BRAND}</span></Go>
    <motion.div className="hidden md:flex items-center gap-6 lg:gap-8" initial="hidden" animate="visible" variants={cascade(.07,.15)}>{items.map(n=><motion.div key={n.label} className="relative" variants={dropIn} onMouseEnter={()=>n.list&&setM(n.label)} onMouseLeave={()=>setM(null)}>
      {n.to!==undefined?<Go to={n.to} className="text-white/90 hover:text-white text-sm font-medium transition-colors">{n.label}</Go>:
      <button onClick={()=>n.sec&&sec(n.sec)} className="flex items-center gap-1 text-white/90 hover:text-white text-sm font-medium transition-colors">{n.label}{n.list&&<ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${m===n.label?'rotate-180':''}`}/>}</button>}
      <AnimatePresence>{n.list&&m===n.label&&<motion.div className="bg-[#2C221C] !absolute top-full left-0 rounded-none py-3 px-2 min-w-[200px] shadow-xl z-30" initial="hidden" animate="visible" exit="exit" variants={menu}>
        {n.list.map(l=><MGo key={l.to} href={'#/'+l.to} onClick={()=>setM(null)} className="block px-3 py-2 text-white/80 hover:text-white text-sm rounded-none hover:bg-white/5 transition-colors" variants={menuItem}>{l.label}</MGo>)}
      </motion.div>}</AnimatePresence></motion.div>)}</motion.div></div>
   <motion.div className="hidden md:flex items-center gap-5" initial="hidden" animate="visible" variants={cascade(.07,.3)}>
    <motion.button variants={dropIn} onClick={open} className="text-white/90 hover:text-white text-sm font-medium transition-colors flex items-center gap-2">Search <kbd>Ctrl K</kbd></motion.button>
    {first&&<MGo variants={dropIn} href={'#/'+first.slug} className="bg-[#2C221C] rounded-none px-5 py-2 text-white text-sm font-medium">Open notes</MGo>}</motion.div>
   <button className="md:hidden relative w-8 h-8 text-white" onClick={()=>setMob(o=>!o)} aria-label={mob?'Close menu':'Open menu'}><Menu className={`absolute inset-0 m-auto w-6 h-6 transition-all duration-300 ${mob?'opacity-0 rotate-90 scale-50':'opacity-100 rotate-0 scale-100'}`}/><X className={`absolute inset-0 m-auto w-6 h-6 transition-all duration-300 ${mob?'opacity-100 rotate-0 scale-100':'opacity-0 -rotate-90 scale-50'}`}/></button>
   <AnimatePresence>{mob&&<motion.div className="md:hidden absolute top-full left-0 right-0 mx-5 sm:mx-6" initial={{opacity:0,y:-16,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:-16,scale:.98}} transition={{duration:.28,ease:EASE}}><div className="bg-[#2C221C] rounded-none p-6"><ul className="flex flex-col gap-4">{items.map(n=><li key={n.label}>
     {n.to!==undefined?<Go to={n.to} onClick={()=>setMob(false)} className="block text-white text-base font-medium">{n.label}</Go>:<button onClick={()=>n.sec?sec(n.sec):null} className="block text-white text-base font-medium">{n.label}</button>}
     {n.list&&<ul className="mt-2 ml-4 flex flex-col gap-2">{n.list.map(l=><li key={l.to}><Go to={l.to} onClick={()=>setMob(false)} className="block text-white/70 hover:text-white text-sm">{l.label}</Go></li>)}</ul>}</li>)}</ul>
    <div className="mt-5 pt-5 border-t border-white/10 flex items-center gap-4"><button onClick={()=>{setMob(false);open()}} className="text-white/90 text-sm font-medium">Search</button>{first&&<Go to={first.slug} onClick={()=>setMob(false)} className="bg-[#2C221C] rounded-none px-5 py-2 text-white text-sm font-medium">Open notes</Go>}</div></div></motion.div>}</AnimatePresence></nav>};
const Foot=({subjects})=><motion.footer className="foot" initial={{opacity:0,y:40}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}} transition={{duration:.9,ease:EASE}}><div className="fcols"><div><b className="fb">{BRAND}</b><p>Study notes and learning resources, collected by {AUTHOR}. A personal space to learn, explore, and revisit.</p></div>
  <div><h5>Subjects</h5>{subjects?.map(s=><Go key={s.slug} to={s.slug}>{s.name}</Go>)}</div>
  <div><h5>Resources</h5>{subjects?.flatMap(s=>(s.extras||[]).map(e=><Go key={s.slug+e.key} to={s.slug+'/'+e.key}>{e.title}</Go>))}</div></div>
  <div className="fbar"><span>Designed &amp; developed by <b>{AUTHOR}</b></span><span>© {new Date().getFullYear()} · {AUTHOR}’s notes</span></div></motion.footer>;

// a subject card on the home page: tilts towards the pointer, lifts on hover, its progress bar fills when seen
function SubjectCard({s,i,done}){const ok=ready(s),d=ok.filter(u=>done.includes(s.slug+'/'+u.key)).length,pct=ok.length?Math.round(100*d/ok.length):0,{ref,tilt,glare}=useTilt();
  return<MGo ref={ref} href={'#/'+s.slug} className="card" variants={rise} whileHover={{y:-6}} {...tilt}>
    <motion.i className="glare" style={{background:glare}} aria-hidden="true"/>
    <div className="top"><span className="idx">0{i+1}</span><motion.span className="em" whileHover={{rotate:[0,-14,12,-6,0],scale:1.25}} transition={{duration:.6}}>{s.emoji}</motion.span></div>
    <h3>{s.name}</h3><div className="meta">{s.code&&s.code+' · '}{ok.length}/{s.units.length} units · {allTopics(s).length} topics</div><Stack topics={allTopics(s)}/>
    <div className="bar"><motion.b style={{width:pct+'%',transformOrigin:'0 50%'}} initial={{scaleX:0}} whileInView={{scaleX:1}} viewport={{once:true,amount:.6}} transition={{duration:1.2,delay:.25,ease:EASE}}/></div>
    <div className="meta">{pct}% revised</div><span className="go">Open notes →</span></MGo>}

function Home({subjects,done,open}){const first=subjects[0],topics=subjects.flatMap(allTopics),units=subjects.flatMap(ready).length,
  how=[['Search my notes','Find a topic across my collection of study notes.',open,'Try search'],['Spot the red topics','Red marks topics asked directly in past papers. Start there.',null,'Open notes',first.slug],['Track revision','Mark each unit as revised and watch your progress grow.',()=>scrollTo_('subjects'),'See progress']];
  // the hero intro: the headline flips up line by line, then the lead, the buttons and the counters
  const hero=useGsap(()=>{if(reducedMotion())return;
    gsap.set('h1',{transformPerspective:900});
    gsap.timeline({defaults:{ease:'power3.out',clearProps:'transform,opacity'}})   // nothing stays applied once the intro is over
      .from('.eyebrow > span',{y:20,opacity:0,duration:.7})
      .from('.ln > span',{yPercent:60,opacity:0,rotateX:-55,duration:1.1,ease:'power4.out',stagger:.14},'-=.45')
      .from('.lead',{y:26,opacity:0,duration:.8},'-=.7')
      .from('.cta > *',{y:24,opacity:0,scale:.9,duration:.7,ease:'back.out(1.8)',stagger:.1,clearProps:'opacity'},'-=.6')   // keeps the transform the magnetic effect owns
      .from('.strip > div',{y:30,opacity:0,duration:.8,stagger:.1},'-=.55')});
  // the hero drifts up as the page scrolls past it
  const{scrollYProgress}=useScroll({target:hero,offset:['start start','end start']}),calm=useReducedMotion(),
    y=useTransform(scrollYProgress,[0,1],[0,-90]);
  return<><section className="hero" ref={hero}><motion.div className="hero-in" style={calm?undefined:{y}}>
    <div className="eyebrow"><span>My notes. My learning journey.</span></div>
    <h1><span className="ln"><span>Welcome to</span></span>{' '}<span className="ln"><span><em>{AUTHOR}’s</em></span></span>{' '}<span className="ln"><span>notes.</span></span></h1>
    <p className="lead">All my study notes and learning resources, together in one place. Explore a subject, find a topic, and learn at your own pace.</p>
    <div className="cta"><Magnetic><button className="btn" onClick={()=>scrollTo_('subjects')}>Explore my notes →</button></Magnetic><Magnetic><button className="btn" onClick={open}>Search topics <kbd>Ctrl K</kbd></button></Magnetic></div>
    <div className="strip">{[[topics.length,'topics'],[units,'units'],[subjects.length,'subjects']].map(([n,l])=><div key={l}><b><Counter value={n}/></b><span>{l}</span></div>)}</div>
   </motion.div></section>
  <section className="sec" id="how"><motion.div className="lab" initial={{opacity:0,x:-24}} whileInView={{opacity:1,x:0}} viewport={{once:true,amount:.5}} transition={{duration:.7,ease:EASE}}><motion.i initial={{rotate:-90,scale:.5}} whileInView={{rotate:0,scale:1}} viewport={{once:true,amount:.5}} transition={{type:'spring',stiffness:260,damping:17,delay:.15}}>01</motion.i>How to use</motion.div>
   <InView className="g3" each={.12}>{how.map(([t,d,fn,l,to],i)=><motion.div key={i} className="how" variants={rise} whileHover={{y:-6}}><span className="stepn">0{i+1}</span><h4>{t}</h4><p>{d}</p>{fn?<button onClick={fn}>{l} →</button>:<Go to={to}>{l} →</Go>}</motion.div>)}</InView></section>
  <section className="sec" id="subjects"><motion.div className="lab" initial={{opacity:0,x:-24}} whileInView={{opacity:1,x:0}} viewport={{once:true,amount:.5}} transition={{duration:.7,ease:EASE}}><motion.i initial={{rotate:-90,scale:.5}} whileInView={{rotate:0,scale:1}} viewport={{once:true,amount:.5}} transition={{type:'spring',stiffness:260,damping:17,delay:.15}}>02</motion.i>Explore my notes</motion.div>
   <InView className="g3" each={.1}>{subjects.map((s,i)=><SubjectCard key={s.slug} s={s} i={i} done={done}/>)}</InView></section></>}

const rowV={hidden:{opacity:0,y:28},visible:{opacity:1,y:0,transition:{duration:.7,ease:EASE,staggerChildren:.028,delayChildren:.12}}},   // a unit row, then its topic chips one by one
  chipV={hidden:{opacity:0,y:10},visible:{opacity:1,y:0,transition:{duration:.4,ease:EASE}}};
function Subject({s,done}){const[f,setF]=useState('all'),all=allTopics(s),c=tally(all);
  return<div className="sub"><motion.div className="head" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.7,ease:EASE}}><div className="crumbs"><Go to="">Home</Go> / {s.name}</div>
    <motion.h1 className="title" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:.9,delay:.1,ease:EASE}}>{s.name}</motion.h1>
    <p className="meta">{s.code&&s.code+' · '}{ready(s).length} units ready · {all.length} topics</p><Stack topics={all}/>
    <div className="chips">{[['all','All topics'],['red',`Red · ${c.red}`],['yellow',`Yellow · ${c.yellow}`],['black',`Black · ${c.black}`]].map(([k,l])=><button key={k} className={(f===k?'on ':'')+k} onClick={()=>setF(k)}>{f===k&&<motion.span layoutId="chip" className={'chip-on '+k} transition={{type:'spring',stiffness:420,damping:32}}/>}<span>{l}</span></button>)}</div></motion.div>
  <div className="rows">{s.units.map(u=>{const ts=u.topics.filter(t=>f==='all'||t.priority===f);if(f!=='all'&&!ts.length)return null;const id=s.slug+'/'+u.key;
   return<motion.div layout key={u.key}><motion.div className={'row'+(u.missing?' soon':'')} variants={rowV} initial="hidden" whileInView="visible" viewport={{once:true,amount:.2}}><div className="num">{pad(u.n)}</div><div className="rb"><h3>{u.missing?u.title:<Go to={id}>{u.title}</Go>}{done.includes(id)&&<span className="tick">✓ revised</span>}</h3>
    {u.missing?<div className="meta">Notes not added yet</div>:<><Stack topics={u.topics}/><div className="tchips">{ts.map(t=><MGo key={t.id} href={`#/${id}/${t.id}`} className={'tc '+t.priority} variants={chipV} whileHover={{y:-2}}>{t.title}</MGo>)}</div></>}</div>{!u.missing&&<Go to={id} className="open">Open →</Go>}</motion.div></motion.div>})}</div>
  {s.extras?.length>0&&<><motion.h2 className="h2s" initial={{opacity:0,x:-20}} whileInView={{opacity:1,x:0}} viewport={{once:true,amount:.5}} transition={{duration:.6,ease:EASE}}>Exam resources</motion.h2>
    <InView className="g3">{s.extras.map(e=><MGo key={e.key} href={'#/'+s.slug+'/'+e.key} className="card" variants={rise} whileHover={{y:-6}}><span className="em">📝</span><h3>{e.title}</h3><span className="go">Open →</span></MGo>)}</InView></>}</div>}

// A note's page-level selectors (html, body, :root) are scoped to the shadow root it is shown in.
const scopeCss=css=>css.replace(/:root/g,':host').replace(/(^|[\s,{}])html(?=[\s,{:.\\[])/g,'$1:host').replace(/(^|[\s,{}])body(?=[\s,{:.\\[])/g,'$1.nb-body');
// The stylesheets a note's page used to load (its code fonts).
const loadStylesheets=links=>{for(const href of links||[])if(!document.querySelector(`link[href="${href}"]`)){const l=document.createElement('link');l.rel='stylesheet';l.href=href;document.head.appendChild(l)}};
// In-page links (#topic, #top) scroll instead of reloading; the reader also jumps to the topic in the URL.
const anchorJump=(root,api,topic)=>{const jump=(id,smooth)=>{const el=id&&root.getElementById(decodeURIComponent(id));el&&el.scrollIntoView({behavior:smooth?'smooth':'auto',block:'start'})};jump.root=root;api.current=jump;
  root.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(a){e.preventDefault();jump(a.getAttribute('href').slice(1),true)}});setTimeout(()=>jump(topic),80)};

// Notes are stored as JSON (docs/note-format.md). Their own typography/layout stays isolated in a shadow
// root; the shared reader stylesheet removes paper and panel fills, including embedded note styles.
function NoteView({url,topic,api}){const host=useRef(),[err,setErr]=useState(null),[ready,setReady]=useState(false);
  useEffect(()=>{let dead=false,root=null,ctx=null;fetch(url).then(r=>{if(!r.ok)throw 0;return r.json()}).then(note=>{if(dead)return;
    loadStylesheets(note.links);
    const sr=host.current.shadowRoot||host.current.attachShadow({mode:'open'}),mount=document.createElement('div');sr.replaceChildren(mount);
    root=createRoot(mount);flushSync(()=>root.render(<><style dangerouslySetInnerHTML={{__html:scopeCss(note.css||'')}}/><NoteTemplate note={note}/><style dangerouslySetInnerHTML={{__html:NOTE_CSS}}/></>));
    // Only the sections themselves move; the note's layout and content remain unchanged.
    // Elements without a layout box are left alone (GSAP would re-parent them to measure them); every animated
    // element gets its original style attribute back when the cascade ends.
    ctx=gsap.context(()=>{const els=[...sr.querySelectorAll('.nb-body > * > *')].filter(el=>el.offsetParent||el.getBoundingClientRect().width).slice(0,160);   // long notes: the first screens cascade, the rest just fades in
      if(reducedMotion()||!els.length)return;const before=els.map(el=>el.getAttribute('style'));
      gsap.from(els,{opacity:0,y:24,duration:.7,ease:'power3.out',stagger:{each:.05,amount:.45},clearProps:'transform,opacity',
        onComplete(){els.forEach((el,i)=>{before[i]===null?el.removeAttribute('style'):el.setAttribute('style',before[i])})}})},sr);
    anchorJump(sr,api,topic);setReady(true)}).catch(()=>{if(!dead)setErr(true)});
    return()=>{dead=true;ctx?.revert();if(root)setTimeout(()=>root.unmount())}},[url]);
  // a fade only: a translation here would turn the host into the containing block of the note's fixed elements
  return err?<div className="sub">Could not load these notes.</div>:<motion.div ref={host} className="block max-w-full overflow-x-clip [scrollbar-width:none]" initial={{opacity:0}} animate={{opacity:ready?1:0}} transition={{duration:.5,ease:'easeOut'}}/>}

function TopicTree({s,k,act,onPick}){const units=ready(s).filter(u=>u.topics?.length),
  items=[...units.map(u=>({label:`Unit ${ROMAN[u.n-1]} · ${u.title}`,children:u.topics.map(t=>({value:u.key+'/'+t.id,label:t.title.replace(/^(Topic\s*)?\d+[.:]?\s*/i,''),icon:<i className={'dot '+t.priority} style={{margin:0,width:8,height:8}}/>}))})),
   ...(s.extras||[]).map(e=>({label:e.title,value:'x/'+e.key}))],
  cur=units.findIndex(u=>u.key===k),first=units[cur]?.topics?.[0];
  return<BranchedMenu key={s.slug+k} items={items} width={310} rowHeight={34} indent={34} fontSize={14} color="#ffffff" accentColor="#FFD21F" lineColor="#8c8c94"
   defaultOpen={cur>=0?cur:-1} defaultActive={cur>=0?k+'/'+(act||first?.id):''} active={act&&cur>=0?k+'/'+act:undefined} onSelect={(v)=>{const[a,b]=v.split('/');onPick(a==='x'?{extra:b}:{unit:a,topic:b})}}/>}

const useWide=()=>{const q='(min-width:1200px)',[w,set]=useState(()=>matchMedia(q).matches);useEffect(()=>{const m=matchMedia(q),f=()=>set(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);return w};

function Reader({s,k,topic,done,setDone}){const api=useRef(),toolbar=useRef(),[toolbarHeight,setToolbarHeight]=useState(64),[act,setAct]=useState(null),wide=useWide(),[tree,setTree]=useState(()=>innerWidth>=1200),all=[...ready(s),...s.extras||[]],i=all.findIndex(u=>u.key===k),u=all[i],id=s.slug+'/'+k,
  {scrollY,scrollYProgress}=useScroll(),readerScroll=useTransform(scrollY,y=>y+'px'),prog=useSpring(scrollYProgress,{stiffness:180,damping:30,restDelta:.001});
  // Clip only the scrolled note under the transparent toolbar, not the video.
  // Measure wrapping on tablet too, so the two sets of text never overlap.
  useEffect(()=>{const el=toolbar.current;if(!el)return;const measure=()=>setToolbarHeight(el.offsetHeight);measure();
    const observer=new ResizeObserver(measure);observer.observe(el);return()=>observer.disconnect()},[u?.key]);
  useEffect(()=>{setAct(null);const f=()=>{const R=api.current&&api.current.root;if(R&&u&&u.topics){let a=null;for(const t of u.topics){const el=R.getElementById(t.id);if(el&&el.getBoundingClientRect().top<170)a=t.id}setAct(a)}};addEventListener('scroll',f);return()=>removeEventListener('scroll',f)},[k]);
  useEffect(()=>{setTree(wide)},[wide]);
  useEffect(()=>{if(!tree||wide)return;const k=e=>e.key==='Escape'&&setTree(false);addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[tree,wide]);
  if(!u)return<div className="sub"><h2>Not found</h2><Go to={s.slug}>Back</Go></div>;const prev=all[i-1],next=all[i+1];
  const pick=({unit,topic:t,extra})=>{if(!wide)setTree(false);if(extra)location.hash='#/'+s.slug+'/'+extra;else if(unit===k&&api.current)api.current(t,true);else location.hash='#/'+s.slug+'/'+unit+'/'+t};
  return<>
   <AnimatePresence>{tree&&!wide&&<motion.div className="tscrim" onClick={()=>setTree(false)} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.25}}/>}</AnimatePresence>
   <motion.div ref={toolbar} className={'rtool'+(tree&&wide?' dk':'')+(tree&&!wide?' topics-open':'')} initial={{y:-30,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:.6,ease:EASE}}>
    <Go to="" className="logo"><motion.span className="inline-flex" whileHover={{rotate:90,scale:1.12}} transition={spin}><Diamond/></motion.span></Go><Go to="" className="homebtn">⌂ Home</Go><Go to={s.slug} className="csub">{s.name}</Go><b className="ctitle">{u.n?`Unit ${ROMAN[u.n-1]} · `:''}{u.title}</b><span className="sp"/>
    <motion.button className={'tbtn'+(tree?' on':'')} onClick={()=>setTree(t=>!t)} aria-expanded={tree} whileHover={{y:-1}} whileTap={{scale:.95}}>☰ Topics</motion.button>
    {u.n&&<motion.button className={done.includes(id)?'on':''} onClick={()=>setDone(done.includes(id)?done.filter(x=>x!==id):[...done,id])} whileHover={{y:-1}} whileTap={{scale:.95}}>{done.includes(id)?'✓ Revised':'Mark revised'}</motion.button>}
    {prev&&<MGo href={'#/'+s.slug+'/'+prev.key} className="arrow" whileHover={{x:-4}}>←</MGo>}{next&&<MGo href={'#/'+s.slug+'/'+next.key} className="arrow" whileHover={{x:4}}>→</MGo>}<motion.i className="prog" style={{scaleX:prog}}/></motion.div>
   <div className={'rwrap'+(tree&&wide?' dk':'')+(tree&&!wide?' topics-open':'')}>
    <AnimatePresence>{tree&&<motion.aside className={'tree'+(wide?' docked':'')} aria-label="Topics" initial={{x:wide?-40:'-100%',opacity:wide?0:1}} animate={{x:0,opacity:1}} exit={{x:wide?-40:'-100%',opacity:wide?0:1}} transition={{type:'spring',stiffness:300,damping:32}}>
      <div className="treeh"><b>{s.name}</b><button onClick={()=>setTree(false)} aria-label="Close topic tree">×</button></div><div className="tscroll"><TopicTree s={s} k={k} act={act} onPick={pick}/></div></motion.aside>}</AnimatePresence>
    <motion.div className="rbody" style={{'--reader-scroll':readerScroll,'--reader-toolbar':(toolbarHeight+8)+'px'}}><NoteView key={k} url={noteUrl(s.slug,u)} topic={topic} api={api}/><motion.div className="rfoot" initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true}} transition={{duration:.8}}>Designed &amp; developed by <b>{AUTHOR}</b></motion.div></motion.div></div>
   <AnimatePresence>{!tree&&<motion.button className="tfab" onClick={()=>setTree(true)} initial={{scale:.5,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:.5,opacity:0}} whileHover={{scale:1.07}} whileTap={{scale:.94}} transition={{type:'spring',stiffness:400,damping:24}}>☰ Topics</motion.button>}</AnimatePresence></>}

export default function App(){const r=useRoute(),[subjects,setSubjects]=useState(null),[done,setDone]=useLocal('done',[]),[pal,setPal]=useState(false);
  useEffect(()=>{fetch(API_SUBJECTS).then(x=>x.json()).then(setSubjects)},[]);
  useEffect(()=>{const k=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setPal(true)}};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
  const s=subjects?.find(x=>x.slug===r[0]),reading=s&&r[1];
  return<MotionConfig reducedMotion="user"><Bg mode={reading?'reading':s?'subject':'home'}/><CursorGlow show={!reading}/><ScrollProgress show={!reading}/>
   <AnimatePresence>{pal&&<Palette onClose={()=>setPal(false)}/>}</AnimatePresence>
   {!subjects?<div className="paper"><motion.div className="sub" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.4}}>Loading…</motion.div></div>
    :<AnimatePresence mode="wait" initial={false}>{reading
     ?<motion.div key={'read:'+s.slug} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.3,ease:'easeInOut'}}><Reader s={s} k={r[1]} topic={r[2]} done={done} setDone={setDone}/></motion.div>
     :<motion.div key={s?'sub:'+s.slug:'home'} className={"paper"+(s?"":" home")} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}} transition={{duration:.35,ease:EASE}}><Nav subjects={subjects} open={()=>setPal(true)}/>{s?<Subject key={s.slug} s={s} done={done}/>:<Home subjects={subjects} done={done} open={()=>setPal(true)}/>}<Foot subjects={subjects}/></motion.div>}
     </AnimatePresence>}</MotionConfig>}
