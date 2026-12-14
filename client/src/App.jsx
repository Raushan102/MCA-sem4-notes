import {useEffect,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {AnimatePresence,motion,MotionConfig,useReducedMotion,useScroll,useSpring} from 'framer-motion';
import gsap from 'gsap';
import {ArrowRight,Check,ChevronDown,Layers,Menu,Search,Sparkles,X} from 'lucide-react';
import BranchedMenu from './BranchedMenu.jsx';
import NoteTemplate from './notes/NoteTemplate.jsx';
import NOTE_CSS from './notes/reader.css?inline';
import {EASE,InView,Magnetic,ScrollProgress,cascade,dropIn,reducedMotion,rise,useGsap,useTilt} from './motion.jsx';

const STATIC=import.meta.env.VITE_STATIC==='1',API_SUBJECTS=STATIC?'/data/subjects.json':'/api/subjects',noteUrl=(s,u)=>STATIC?`/notes/${s}/${u.key}.json`:`/notes/${s}/${u.key}`;
let SX;
async function search(q){
  if(!STATIC)return fetch('/api/search?q='+encodeURIComponent(q)).then(r=>r.json());
  SX=SX||await fetch('/data/search.json').then(r=>r.json());
  const v=q.toLowerCase().trim(),out=[];
  for(const s of SX.meta)for(const u of s.units){
    const lab=`Unit ${u.n}: ${u.title}`;
    if(lab.toLowerCase().includes(v))out.push({subject:s.name,unit:lab,title:lab,kind:'Unit',to:`${s.slug}/${u.key}`});
    for(const t of u.topics)if(t.title.toLowerCase().includes(v))out.push({subject:s.name,unit:lab,title:t.title,kind:'Topic',priority:t.priority,to:`${s.slug}/${u.key}/${t.id}`});
  }
  const seen=new Set(out.map(o=>o.to.split('/').slice(0,2).join('/')));
  for(const s of SX.meta)for(const u of [...s.units,...(s.extras||[])]){
    const k=s.slug+'/'+u.key;
    if(!seen.has(k)&&SX.texts[k]&&SX.texts[k].includes(v))out.push({subject:s.name,unit:'Mentioned in note',title:u.n?`Unit ${u.n}: ${u.title}`:u.title,kind:'Note',to:k});
  }
  return out.slice(0,30);
}

const BRAND='Paperlight',AUTHOR='Raushan Kumar Saw',ROMAN=['I','II','III','IV','V','VI','VII','VIII'];
const TRY_CHIPS=['asyncio','exceptions','pathlib','uv','Bresenham','hypervisor','ERP'];

const useRoute=()=>{
  const get=()=>location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);
  const[r,s]=useState(get);
  useEffect(()=>{const f=()=>{s(get());scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
  return r;
};
const useLocal=(k,d)=>{
  const[v,s]=useState(()=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}});
  return[v,x=>{s(x);try{localStorage.setItem(k,JSON.stringify(x))}catch{}}];
};

const Go=({to,...p})=><a href={'#/'+to} {...p}/>,MGo=motion.a;
const Dot=({p})=><i className={'dot '+p} title={p}/>;
const tally=ts=>ts.reduce((a,t)=>(a[t.priority]=(a[t.priority]||0)+1,a),{red:0,yellow:0,black:0,mixed:0});
const Stack=({topics})=>{
  const c=tally(topics),n=topics.length||1;
  return<div className="stack" title={`Red: ${c.red} · Yellow: ${c.yellow} · Core: ${c.black}`}>{['red','mixed','yellow','black'].map(k=>c[k]?<motion.b key={k} className={k} style={{flexGrow:c[k]/n}} initial={{flexGrow:0}} whileInView={{flexGrow:c[k]/n}} viewport={{once:true,amount:.4}} transition={{duration:.8,ease:EASE}}/>:null)}</div>;
};
const SegBar=({units,slug,done,currentKey,interactive=false})=>(
  <ul className="segbar" aria-label="Unit completion progress">
    {units.map(u=>{
      const isDone=done.includes(slug+'/'+u.key),isCur=currentKey===u.key;
      const cls=isCur?'on':isDone?'done':'';
      return interactive
        ?<li key={u.key} className={cls} title={`Unit ${u.n}: ${u.title}${isDone?' (completed)':''}`}><Go to={`${slug}/${u.key}`} aria-label={`Unit ${u.n}: ${u.title}`}/></li>
        :<li key={u.key} className={cls} title={`Unit ${u.n}: ${u.title}`}/>;
    })}
  </ul>
);

const allTopics=s=>s.units.flatMap(u=>u.topics),ready=s=>s.units.filter(u=>!u.missing),pad=n=>String(n).padStart(2,'0');
const scrollTo_=id=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
const spin={type:'spring',stiffness:260,damping:16};

// Animated architectural hero figure inspired by learnsystem.design
const HeroDiagram=()=>(
  <figure className="ill hero-ill" aria-label="Animated execution pipeline from source code through runtime memory and async event loop">
    <figcaption className="ill-cap">runtime mental model · objects · frames · event loop</figcaption>
    <div className="ill-svg">
      <svg className="art" viewBox="0 0 320 228" role="img" aria-hidden="true">
        {/* Source node */}
        <rect className="sh" x="17" y="37" width="64" height="36" rx="5"/>
        <rect className="o" x="14" y="34" width="64" height="36" rx="5"/>
        <circle className="acf" cx="25" cy="46" r="2.3"/>
        <path className="ln th" d="M33 46 H66 M23 56 H58 M23 62 H48"/>
        <text className="lb" x="46" y="24" text-anchor="middle">source.py</text>
        <path className="lead" d="M46 27 V33"/><circle className="dot" cx="46" cy="33" r="1.8"/>

        {/* Interpreter / Frame dispatcher */}
        <rect className="sh" x="115" y="33" width="68" height="44" rx="5"/>
        <rect className="o" x="112" y="30" width="68" height="44" rx="5"/>
        <path className="ln" d="M124 52 H138 M138 52 L154 41 M138 52 H156 M138 52 L154 63"/>
        <circle className="acf pulse-ring" cx="166" cy="52" r="4"/>
        <text className="lb" x="146" y="19" text-anchor="middle">interpreter</text>
        <path className="lead" d="M146 22 V29"/><circle className="dot" cx="146" cy="29" r="1.8"/>

        {/* Heap objects stack */}
        <path className="ln th" d="M180 52 C202 52 202 26 222 26 M180 52 H222 M180 52 C202 52 202 78 222 78"/>
        <g>
          <rect className="sh" x="225" y="18" width="78" height="20" rx="4"/>
          <rect className="o" x="222" y="15" width="78" height="20" rx="4"/>
          <circle className="il-green" cx="232" cy="25" r="2.5"/>
          <text className="lb" x="241" y="28">dict · 0x7f1</text>
        </g>
        <g>
          <rect className="sh" x="225" y="45" width="78" height="20" rx="4"/>
          <rect className="o" x="222" y="42" width="78" height="20" rx="4"/>
          <circle className="il-gold" cx="232" cy="52" r="2.5"/>
          <text className="lb" x="241" y="55">Task · coro</text>
        </g>
        <g>
          <rect className="sh" x="225" y="72" width="78" height="20" rx="4"/>
          <rect className="o" x="222" y="69" width="78" height="20" rx="4"/>
          <circle className="il-blue" cx="232" cy="79" r="2.5"/>
          <text className="lb" x="241" y="82">Path · JSON</text>
        </g>

        {/* Event loop / task queue */}
        <rect className="sh" x="43" y="129" width="238" height="28" rx="5"/>
        <rect className="oi" x="40" y="126" width="238" height="28" rx="5"/>
        <path className="ln th" d="M74 126 V154 M108 126 V154 M142 126 V154 M176 126 V154 M210 126 V154 M244 126 V154"/>
        <rect className="il-gold" x="46" y="132" width="22" height="16" rx="3" opacity="0.85"/>
        <rect className="il-green" x="80" y="132" width="22" height="16" rx="3" opacity="0.85"/>
        <rect className="il-blue" x="114" y="132" width="22" height="16" rx="3" opacity="0.75"/>
        <rect className="il-tan" x="148" y="132" width="22" height="16" rx="3" opacity="0.55"/>
        <text className="lb" x="159" y="174" text-anchor="middle">event loop ready queue · await yields control</text>

        {/* Bottom verification badges */}
        <g>
          <rect className="sh" x="43" y="193" width="104" height="22" rx="4"/>
          <rect className="o" x="40" y="190" width="104" height="22" rx="4"/>
          <circle className="il-green" cx="52" cy="201" r="3"/>
          <text className="lb" x="62" y="204">clean output</text>
        </g>
        <g>
          <rect className="sh" x="177" y="193" width="104" height="22" rx="4"/>
          <rect className="o" x="174" y="190" width="104" height="22" rx="4"/>
          <circle className="il-red" cx="186" cy="201" r="3"/>
          <text className="lb" x="196" y="204">except caught</text>
        </g>

        {/* Animated flow paths */}
        <path className="ac flow" d="M78 52 H112 M146 74 V126 M92 154 V190 M226 154 V190"/>
        <path className="pkt" d="M78 52 H112 M146 74 V126"/>
      </svg>
    </div>
  </figure>
);

// Subject-specific mini technical illustrations (learnsystem.design dot-grid thumbnails)
function SubjectThumb({slug}){
  if(slug==='python')return(
    <figure className="ill card-ill" aria-hidden="true">
      <figcaption className="ill-cap">python · objects · asyncio · uv</figcaption>
      <div className="ill-svg">
        <svg className="art" viewBox="0 0 260 92">
          <rect className="sh" x="15" y="27" width="58" height="36" rx="4"/><rect className="o" x="12" y="24" width="58" height="36" rx="4"/>
          <text className="lb" x="41" y="45" text-anchor="middle">async def</text>
          <rect className="sh" x="103" y="21" width="64" height="48" rx="5"/><rect className="oi" x="100" y="18" width="64" height="48" rx="5"/>
          <circle className="il-gold" cx="116" cy="34" r="4"/><circle className="il-green" cx="132" cy="34" r="4"/><circle className="il-blue" cx="148" cy="34" r="4"/>
          <text className="lb" x="132" y="55" text-anchor="middle">loop</text>
          <rect className="sh" x="197" y="27" width="52" height="36" rx="4"/><rect className="o" x="194" y="24" width="52" height="36" rx="4"/>
          <text className="lb" x="220" y="45" text-anchor="middle">result</text>
          <path className="ac flow" d="M70 42 H100 M164 42 H194"/>
        </svg>
      </div>
    </figure>
  );
  if(slug==='cloud-computing')return(
    <figure className="ill card-ill" aria-hidden="true">
      <figcaption className="ill-cap">cloud · load balancer · 3 nodes</figcaption>
      <div className="ill-svg">
        <svg className="art" viewBox="0 0 260 92">
          <rect className="o" x="16" y="34" width="46" height="24" rx="4"/><text className="lb" x="39" y="49" text-anchor="middle">client</text>
          <rect className="oi" x="96" y="28" width="48" height="36" rx="4"/><text className="lb" x="120" y="49" text-anchor="middle">LB</text>
          <rect className="il-green" x="184" y="14" width="56" height="16" rx="3" opacity="0.82"/>
          <rect className="il-gold" x="184" y="38" width="56" height="16" rx="3" opacity="0.82"/>
          <rect className="il-blue" x="184" y="62" width="56" height="16" rx="3" opacity="0.82"/>
          <path className="ac flow" d="M62 46 H96 M144 46 H184"/>
        </svg>
      </div>
    </figure>
  );
  if(slug==='computer-graphics')return(
    <figure className="ill card-ill" aria-hidden="true">
      <figcaption className="ill-cap">graphics · 3D transform · raster</figcaption>
      <div className="ill-svg">
        <svg className="art" viewBox="0 0 260 92">
          <line className="il-rule" x1="20" x2="240" y1="74" y2="74"/>
          <polygon className="oi" points="36,64 68,20 100,64"/>
          <rect className="il-gold" x="134" y="46" width="16" height="16" rx="2" opacity="0.85"/>
          <rect className="il-gold" x="152" y="30" width="16" height="16" rx="2" opacity="0.85"/>
          <rect className="il-red" x="170" y="14" width="16" height="16" rx="2" opacity="0.85"/>
          <rect className="il-green" x="206" y="28" width="32" height="32" rx="4" opacity="0.8"/>
          <path className="ac flow" d="M104 44 H130 M190 44 H204"/>
        </svg>
      </div>
    </figure>
  );
  return(
    <figure className="ill card-ill" aria-hidden="true">
      <figcaption className="ill-cap">erp · finance · mrp · supply chain</figcaption>
      <div className="ill-svg">
        <svg className="art" viewBox="0 0 260 92">
          <rect className="o" x="18" y="16" width="54" height="22" rx="3"/><text className="lb" x="45" y="30" text-anchor="middle">MRP</text>
          <rect className="o" x="18" y="52" width="54" height="22" rx="3"/><text className="lb" x="45" y="66" text-anchor="middle">SCM</text>
          <rect className="oi" x="104" y="26" width="62" height="38" rx="5"/><text className="lb" x="135" y="48" text-anchor="middle">ERP DB</text>
          <rect className="o" x="196" y="34" width="48" height="24" rx="3"/><text className="lb" x="220" y="49" text-anchor="middle">BI</text>
          <path className="ac flow" d="M72 27 H104 M72 63 H104 M166 45 H196"/>
        </svg>
      </div>
    </figure>
  );
}

function Palette({onClose}){
  const[q,setQ]=useState(''),[res,setRes]=useState([]),[sel,setSel]=useState(0);
  useEffect(()=>{if(q.trim().length<2){setRes([]);setSel(0);return}const t=setTimeout(()=>search(q).then(r=>{setRes(r);setSel(0)}),120);return()=>clearTimeout(t)},[q]);
  useEffect(()=>{
    const k=e=>{
      if(e.key==='Escape')onClose();
      else if(e.key==='ArrowDown'&&res.length){e.preventDefault();setSel(s=>(s+1)%res.length)}
      else if(e.key==='ArrowUp'&&res.length){e.preventDefault();setSel(s=>(s-1+res.length)%res.length)}
      else if(e.key==='Enter'&&res[sel]){e.preventDefault();location.hash='#/'+res[sel].to;onClose()}
    };
    addEventListener('keydown',k);return()=>removeEventListener('keydown',k);
  },[res,sel,onClose]);
  const state=q.trim().length<2?'empty':res.length?'hits':'none';
  return<motion.div className="scrim" onClick={onClose} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.18}}>
   <motion.div className="palette" onClick={e=>e.stopPropagation()} initial={{opacity:0,scale:.96,y:-14}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:.97,y:-10}} transition={{type:'spring',stiffness:440,damping:34}}>
    <div className="search-row"><Search className="w-5 h-5 text-[#b4500a] flex-shrink-0"/><input autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="Search lessons, topics, exceptions, algorithms…"/>{q&&<button type="button" className="search-clear" onClick={()=>setQ('')}>Clear</button>}</div>
    <div className="search-chips"><span className="try">Try:</span>{TRY_CHIPS.map(c=><button key={c} type="button" onClick={()=>setQ(c)}>{c}</button>)}</div>
    <div className="plist">
     {state==='empty'?<p className="none">Type at least 2 characters to search every topic title and full note text.</p>:state==='none'?<p className="none">No matching topics or notes for “{q}”.</p>
      :res.map((r,i)=><a key={i} href={'#/'+r.to} onClick={onClose} className={i===sel?'sel':''} onMouseEnter={()=>setSel(i)}>{r.priority&&<Dot p={r.priority}/>}<span className="pmain"><b>{r.title}</b><small>{r.subject} · {r.unit}</small></span><span className="pkind" data-kind={r.kind||'Topic'}>{r.kind||'Topic'}</span></a>)}
    </div>
    <div className="search-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span><kbd>Esc</kbd> close</span></div>
   </motion.div></motion.div>;
}

const Diamond=()=><svg width="20" height="20" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M14 2L26 14L14 26L2 14L14 2Z" fill="currentColor" fillOpacity="0.95"/><path d="M14 8L20 14L14 20L8 14L14 8Z" fill="currentColor" fillOpacity="0.4"/></svg>;
const menu={hidden:{opacity:0,y:-8,scale:.98},visible:{opacity:1,y:0,scale:1,transition:{duration:.18,ease:EASE,staggerChildren:.03}},exit:{opacity:0,y:-6,scale:.98,transition:{duration:.12}}};
const menuItem={hidden:{opacity:0,x:-8},visible:{opacity:1,x:0,transition:{duration:.2,ease:EASE}},exit:{opacity:0}};

const Nav=({subjects,open})=>{
  const[m,setM]=useState(null),[mob,setMob]=useState(false),
    res=subjects.flatMap(s=>(s.extras||[]).map(e=>({label:e.title,to:s.slug+'/'+e.key}))),
    sec=id=>{setMob(false);setM(null);if(!location.hash.replace(/^#\/?/,''))scrollTo_(id);else{location.hash='#/';setTimeout(()=>scrollTo_(id),450)}},
    py=subjects.find(s=>s.slug==='python')||subjects[0],
    items=[{label:'Home',to:''},{label:'Subjects',sec:'subjects',list:subjects.map(s=>({label:s.emoji+' '+s.name,to:s.slug}))},res.length&&{label:'Resources',list:res}].filter(Boolean);
  return<nav className="fp topnav">
   <div className="flex items-center gap-7 lg:gap-9">
    <Go to="" className="flex items-center gap-2.5"><motion.span className="inline-flex w-8 h-8 rounded-md bg-black text-stone-50 items-center justify-center shadow-sm" whileHover={{rotate:90,scale:1.06}} transition={spin}><Diamond/></motion.span><span className="brandname text-stone-900 text-lg font-extrabold tracking-tight">{BRAND}</span></Go>
    <motion.div className="hidden md:flex items-center gap-6" initial="hidden" animate="visible" variants={cascade(.06,.1)}>{items.map(n=><motion.div key={n.label} className="relative" variants={dropIn} onMouseEnter={()=>n.list&&setM(n.label)} onMouseLeave={()=>setM(null)}>
      {n.to!==undefined?<Go to={n.to} className="navlink">{n.label}</Go>:
      <button onClick={()=>n.sec&&sec(n.sec)} className="navlink flex items-center gap-1">{n.label}{n.list&&<ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${m===n.label?'rotate-180':''}`}/>}</button>}
      <AnimatePresence>{n.list&&m===n.label&&<motion.div className="navdrop" initial="hidden" animate="visible" exit="exit" variants={menu}>
        {n.list.map(l=><MGo key={l.to} href={'#/'+l.to} onClick={()=>setM(null)} className="navdrop-item" variants={menuItem}>{l.label}</MGo>)}
      </motion.div>}</AnimatePresence></motion.div>)}</motion.div>
   </div>
   <motion.div className="hidden md:flex items-center gap-2.5" initial="hidden" animate="visible" variants={cascade(.06,.2)}>
    <motion.button variants={dropIn} onClick={open} className="search-pill"><Search className="w-3.5 h-3.5 text-stone-500"/><span>Search</span><kbd>Ctrl K</kbd></motion.button>
    {py&&<MGo variants={dropIn} href={'#/'+py.slug} className="nav-cta">Python Lab <ArrowRight className="w-3.5 h-3.5"/></MGo>}
   </motion.div>
   <button className="md:hidden relative w-8 h-8 text-stone-900" onClick={()=>setMob(o=>!o)} aria-label={mob?'Close menu':'Open menu'}><Menu className={`absolute inset-0 m-auto w-6 h-6 transition-all duration-300 ${mob?'opacity-0 rotate-90 scale-50':'opacity-100 rotate-0 scale-100'}`}/><X className={`absolute inset-0 m-auto w-6 h-6 transition-all duration-300 ${mob?'opacity-100 rotate-0 scale-100':'opacity-0 -rotate-90 scale-50'}`}/></button>
   <AnimatePresence>{mob&&<motion.div className="md:hidden absolute top-full left-0 right-0 z-30 mt-2" initial={{opacity:0,y:-12,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:-12,scale:.98}} transition={{duration:.22,ease:EASE}}><div className="bg-white border border-stone-200 rounded-md p-5 shadow-xl"><ul className="flex flex-col gap-3.5">{items.map(n=><li key={n.label}>
     {n.to!==undefined?<Go to={n.to} onClick={()=>setMob(false)} className="block text-stone-900 text-base font-semibold">{n.label}</Go>:<button onClick={()=>n.sec?sec(n.sec):null} className="block text-stone-900 text-base font-semibold">{n.label}</button>}
     {n.list&&<ul className="mt-1.5 ml-3.5 flex flex-col gap-1.5">{n.list.map(l=><li key={l.to}><Go to={l.to} onClick={()=>setMob(false)} className="block text-stone-600 hover:text-stone-950 text-sm">{l.label}</Go></li>)}</ul>}</li>)}</ul>
    <div className="mt-4 pt-4 border-t border-stone-200 flex items-center gap-2.5"><button onClick={()=>{setMob(false);open()}} className="btn glass flex-1 justify-center">Search</button>{py&&<Go to={py.slug} onClick={()=>setMob(false)} className="btn flex-1 justify-center">Python Notes</Go>}</div></div></motion.div>}</AnimatePresence>
  </nav>;
};

const Foot=({subjects})=><motion.footer className="foot" initial={{opacity:0,y:24}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}} transition={{duration:.7,ease:EASE}}>
  <div className="fcols">
    <div><div className="flex items-center gap-2 mb-2"><span className="inline-flex w-6 h-6 rounded bg-black text-stone-50 items-center justify-center"><Layers className="w-3.5 h-3.5"/></span><b className="fb">{BRAND}</b></div><p>Interactive study notes &amp; visual mental models by {AUTHOR}.</p></div>
    <div><h5>Subjects</h5>{subjects?.map(s=><Go key={s.slug} to={s.slug}>{s.emoji} {s.name}</Go>)}</div>
    <div><h5>Exam &amp; Reference</h5>{subjects?.flatMap(s=>(s.extras||[]).map(e=><Go key={s.slug+e.key} to={s.slug+'/'+e.key}>{e.title}</Go>))}</div>
  </div>
  <div className="fbar"><span>Designed &amp; built by <b>{AUTHOR}</b> · Progress saved locally</span><span>© {new Date().getFullYear()} · {BRAND}</span></div>
</motion.footer>;

function SubjectCard({s,i,done}){
  const ok=ready(s),d=ok.filter(u=>done.includes(s.slug+'/'+u.key)).length,pct=ok.length?Math.round(100*d/ok.length):0,{ref,tilt}=useTilt(4);
  const isPy=s.slug==='python';
  return<MGo ref={ref} href={'#/'+s.slug} className={'card subj-card'+(isPy?' is-featured':'')} variants={rise} whileHover={{y:-4}} {...tilt}>
    <SubjectThumb slug={s.slug}/>
    <div className="top mt-3"><span className="tile-no">MODULE 0{i+1}{s.code?` · ${s.code}`:''}</span>{isPy&&<span className="feat-pill"><Sparkles className="w-3 h-3"/> Animated</span>}</div>
    <h3>{s.emoji} {s.name}</h3>
    <div className="meta">{ok.length} lessons · {allTopics(s).length} topics</div>
    <div className="mt-3"><SegBar units={ok} slug={s.slug} done={done}/></div>
    <Stack topics={allTopics(s)}/>
    <div className="card-foot"><span className="meta">{d}/{ok.length} completed ({pct}%)</span><span className="go">Open →</span></div>
  </MGo>;
}

function Home({subjects,done,open}){
  const py=subjects.find(s=>s.slug==='python')||subjects[0];
  const pyUnits=ready(py),nextPy=pyUnits.find(u=>!done.includes(py.slug+'/'+u.key))||pyUnits[0];
  const pyDone=pyUnits.filter(u=>done.includes(py.slug+'/'+u.key)).length;
  const hero=useGsap(()=>{
    if(reducedMotion())return;
    gsap.timeline({defaults:{ease:'power3.out',clearProps:'transform,opacity'}})
      .from('.hero-eyebrow',{y:12,opacity:0,duration:.5})
      .from('.ln > span',{yPercent:45,opacity:0,duration:.8,stagger:.1},'-=.3')
      .from('.hero-lede',{y:14,opacity:0,duration:.6},'-=.45')
      .from('.cta > *',{y:14,opacity:0,duration:.5,stagger:.08,clearProps:'opacity'},'-=.4')
      .from('.hero-ill',{opacity:0,x:18,duration:.7},'-=.5');
  });
  return<>
    <section className="hero-card" ref={hero}>
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="hero-eyebrow">Interactive computer science notes</p>
          <h1><span className="ln"><span><em>{AUTHOR}’s</em></span></span>{' '}<span className="ln"><span>notes.</span></span></h1>
          <p className="hero-lede">Step-by-step explanations, animated visual figures, and past-paper priority maps — built to see how code and systems actually work.</p>
          <div className="cta">
            <Magnetic><button className="btn" onClick={()=>scrollTo_('subjects')}>Browse subjects →</button></Magnetic>
            <Magnetic><button className="btn glass" onClick={open}><Search className="w-4 h-4"/> Search <kbd>Ctrl K</kbd></button></Magnetic>
          </div>
        </div>
        <HeroDiagram/>
      </div>
      {py&&nextPy&&<div className="start-strip">
        <div className="start-info">
          <p className="start-eyebrow">Start here · Interactive Python Track</p>
          <h2>{py.emoji} {py.name} — {nextPy.title}</h2>
          <div className="start-prog"><SegBar units={pyUnits} slug={py.slug} done={done} currentKey={nextPy.key}/><span>{pyDone} of {pyUnits.length} lessons completed</span></div>
        </div>
        <div className="start-actions">
          <Go to={`${py.slug}/${nextPy.key}`} className="btn">Start lesson →</Go>
          <Go to={py.slug} className="btn glass">Outline</Go>
        </div>
      </div>}
    </section>

    <section className="sec" id="subjects">
      <div className="lab"><i>01</i><span>Curriculum &amp; Subjects</span></div>
      <InView className="g2" each={.08}>{subjects.map((s,i)=><SubjectCard key={s.slug} s={s} i={i} done={done}/>)}</InView>
    </section>
  </>;
}

const rowV={hidden:{opacity:0,y:20},visible:{opacity:1,y:0,transition:{duration:.5,ease:EASE,staggerChildren:.02}}};
const chipV={hidden:{opacity:0,y:6},visible:{opacity:1,y:0,transition:{duration:.3,ease:EASE}}};

function Subject({s,done}){
  const[f,setF]=useState('all'),all=allTopics(s),c=tally(all),ok=ready(s),d=ok.filter(u=>done.includes(s.slug+'/'+u.key)).length;
  const nextUnit=ok.find(u=>!done.includes(s.slug+'/'+u.key))||ok[0];
  return<div className="sub">
    <motion.div className="head" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:.5,ease:EASE}}>
      <div className="crumbs"><Go to="">Home</Go> <span>/</span> <b>{s.name}</b></div>
      <div className="sub-head-row">
        <div>
          <h1 className="title">{s.emoji} {s.name}</h1>
          <p className="meta">{s.code&&s.code+' · '}{ok.length} lessons · {all.length} topics · {d}/{ok.length} completed</p>
        </div>
        {nextUnit&&<Go to={`${s.slug}/${nextUnit.key}`} className="btn">{d>0?'Continue':'Start'}: {nextUnit.title} →</Go>}
      </div>
      <div className="mt-4 max-w-md"><SegBar units={ok} slug={s.slug} done={done} interactive/></div>
      <Stack topics={all}/>
      <div className="chips">
        {[['all',`All topics · ${all.length}`],['red',`Past-paper / Critical · ${c.red}`],['yellow',`Important · ${c.yellow}`],['black',`Core · ${c.black}`]].map(([k,l])=>(
          <button key={k} className={(f===k?'on ':'')+k} onClick={()=>setF(k)}>
            {f===k&&<motion.span layoutId="chip" className={'chip-on '+k} transition={{type:'spring',stiffness:420,damping:32}}/>}
            <span>{l}</span>
          </button>
        ))}
      </div>
    </motion.div>

    <div className="rows">{s.units.map(u=>{
      const ts=u.topics.filter(t=>f==='all'||t.priority===f);
      if(f!=='all'&&!ts.length)return null;
      const id=s.slug+'/'+u.key,isDone=done.includes(id);
      return<motion.div layout key={u.key}>
        <motion.div className={'row'+(u.missing?' soon':'')+(isDone?' is-done':'')} variants={rowV} initial="hidden" whileInView="visible" viewport={{once:true,amount:.15}}>
          <div className="num">{pad(u.n)}</div>
          <div className="rb">
            <h3>{u.missing?u.title:<Go to={id}>{u.title}</Go>}{isDone&&<span className="tick">✓ Complete</span>}</h3>
            {u.missing?<div className="meta">Notes not added yet</div>:<>
              <div className="meta mt-1">{u.topics.length} topics</div>
              <Stack topics={u.topics}/>
              <div className="tchips">{ts.map(t=><MGo key={t.id} href={`#/${id}/${t.id}`} className={'tc '+t.priority} variants={chipV} whileHover={{y:-1}}>{t.title}</MGo>)}</div>
            </>}
          </div>
          {!u.missing&&<Go to={id} className="open">Open →</Go>}
        </motion.div>
      </motion.div>;
    })}</div>

    {s.extras?.length>0&&<>
      <h2 className="h2s">Exam &amp; Reference Resources</h2>
      <InView className="g2">{s.extras.map(e=><MGo key={e.key} href={'#/'+s.slug+'/'+e.key} className="card" variants={rise} whileHover={{y:-3}}><span className="tile-no">RESOURCE</span><h3 className="mt-1">📝 {e.title}</h3><span className="go">Open resource →</span></MGo>)}</InView>
    </>}
  </div>;
}

const scopeCss=css=>css.replace(/:root/g,':host').replace(/(^|[\s,{}])html(?=[\s,{:.\\[])/g,'$1:host').replace(/(^|[\s,{}])body(?=[\s,{:.\\[])/g,'$1.nb-body');
const loadStylesheets=links=>{for(const href of links||[])if(!document.querySelector(`link[href="${href}"]`)){const l=document.createElement('link');l.rel='stylesheet';l.href=href;document.head.appendChild(l)}};
const anchorJump=(root,api,topic)=>{
  const jump=(id,smooth)=>{const el=id&&root.getElementById(decodeURIComponent(id));el&&el.scrollIntoView({behavior:smooth?'smooth':'auto',block:'start'})};
  jump.root=root;api.current=jump;
  root.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(a){e.preventDefault();jump(a.getAttribute('href').slice(1),true)}});
  setTimeout(()=>jump(topic),80);
};

const LSD_BRIDGE_CSS=`[id]{scroll-margin-top:max(88px,var(--reader-toolbar,72px))}`;

function NoteView({url,topic,api}){
  const host=useRef(),[err,setErr]=useState(null),[ready,setReady]=useState(false);
  useEffect(()=>{
    let dead=false,root=null,ctx=null;
    fetch(url).then(r=>{if(!r.ok)throw 0;return r.json()}).then(note=>{
      if(dead)return;
      loadStylesheets(note.links);
      const isLsd=(note.css||'').includes('lsd-note');
      const sr=host.current.shadowRoot||host.current.attachShadow({mode:'open'}),mount=document.createElement('div');
      sr.replaceChildren(mount);
      root=createRoot(mount);
      flushSync(()=>root.render(<>
        <style dangerouslySetInnerHTML={{__html:scopeCss(note.css||'')}}/>
        <NoteTemplate note={note}/>
        <style dangerouslySetInnerHTML={{__html:isLsd?LSD_BRIDGE_CSS:NOTE_CSS}}/>
      </>));
      ctx=gsap.context(()=>{
        const els=[...sr.querySelectorAll('.nb-body > * > *')].filter(el=>el.offsetParent||el.getBoundingClientRect().width).slice(0,120);
        if(reducedMotion()||!els.length)return;
        const before=els.map(el=>el.getAttribute('style'));
        gsap.from(els,{opacity:0,y:16,duration:.55,ease:'power3.out',stagger:{each:.04,amount:.35},clearProps:'transform,opacity',
          onComplete(){els.forEach((el,i)=>{before[i]===null?el.removeAttribute('style'):el.setAttribute('style',before[i])})}});
      },sr);
      anchorJump(sr,api,topic);setReady(true);
    }).catch(()=>{if(!dead)setErr(true)});
    return()=>{dead=true;ctx?.revert();if(root)setTimeout(()=>root.unmount())};
  },[url]);
  return err?<div className="sub">Could not load these notes.</div>:<motion.div ref={host} className="block max-w-full overflow-x-clip [scrollbar-width:none]" initial={{opacity:0}} animate={{opacity:ready?1:0}} transition={{duration:.35,ease:'easeOut'}}/>;
}

function TopicTree({s,k,act,onPick}){
  const units=ready(s).filter(u=>u.topics?.length),
    items=[...units.map(u=>({label:`${u.n}. ${u.title}`,children:u.topics.map(t=>({value:u.key+'/'+t.id,label:t.title.replace(/^(Topic\s*)?\d+[.:—-]?\s*/i,''),icon:<i className={'dot '+t.priority} style={{margin:0,width:8,height:8}}/>}))})),
     ...(s.extras||[]).map(e=>({label:e.title,value:'x/'+e.key}))],
    cur=units.findIndex(u=>u.key===k),first=units[cur]?.topics?.[0];
  return<BranchedMenu key={s.slug+k} items={items} width={310} rowHeight={34} indent={30} fontSize={13.5} color="#f5f5f4" accentColor="#f08a3c" lineColor="#44403c"
   defaultOpen={cur>=0?cur:-1} defaultActive={cur>=0?k+'/'+(act||first?.id):''} active={act&&cur>=0?k+'/'+act:undefined} onSelect={v=>{const[a,b]=v.split('/');onPick(a==='x'?{extra:b}:{unit:a,topic:b})}}/>;
}

const useWide=()=>{
  const q='(min-width:1200px)',[w,set]=useState(()=>matchMedia(q).matches);
  useEffect(()=>{const m=matchMedia(q),f=()=>set(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);
  return w;
};

function Reader({s,k,topic,done,setDone}){
  const api=useRef(),toolbar=useRef(),[toolbarHeight,setToolbarHeight]=useState(72),[act,setAct]=useState(null),wide=useWide(),[tree,setTree]=useState(()=>innerWidth>=1200);
  const okUnits=ready(s),all=[...okUnits,...(s.extras||[])],i=all.findIndex(u=>u.key===k),u=all[i],id=s.slug+'/'+k;
  const unitIdx=okUnits.findIndex(x=>x.key===k);
  const{scrollY,scrollYProgress}=useScroll(),readerScroll=useSpring(scrollY,{stiffness:400,damping:40}),prog=useSpring(scrollYProgress,{stiffness:180,damping:30,restDelta:.001});
  useEffect(()=>{const el=toolbar.current;if(!el)return;const measure=()=>setToolbarHeight(el.offsetHeight);measure();const observer=new ResizeObserver(measure);observer.observe(el);return()=>observer.disconnect()},[u?.key]);
  useEffect(()=>{setAct(null);const f=()=>{const R=api.current&&api.current.root;if(R&&u&&u.topics){let a=null;for(const t of u.topics){const el=R.getElementById(t.id);if(el&&el.getBoundingClientRect().top<180)a=t.id}setAct(a)}};addEventListener('scroll',f);return()=>removeEventListener('scroll',f)},[k]);
  useEffect(()=>{setTree(wide)},[wide]);
  useEffect(()=>{if(!tree||wide)return;const fn=e=>e.key==='Escape'&&setTree(false);addEventListener('keydown',fn);return()=>removeEventListener('keydown',fn)},[tree,wide]);
  if(!u)return<div className="sub"><h2>Not found</h2><Go to={s.slug}>Back</Go></div>;
  const prev=all[i-1],next=all[i+1],isDone=done.includes(id);
  const toggleDone=()=>setDone(isDone?done.filter(x=>x!==id):[...done,id]);
  const pick=({unit,topic:t,extra})=>{if(!wide)setTree(false);if(extra)location.hash='#/'+s.slug+'/'+extra;else if(unit===k&&api.current)api.current(t,true);else location.hash='#/'+s.slug+'/'+unit+'/'+t};
  return<>
   <AnimatePresence>{tree&&!wide&&<motion.div className="tscrim" onClick={()=>setTree(false)} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.2}}/>}</AnimatePresence>
   <motion.div ref={toolbar} className={'rtool'+(tree&&wide?' dk':'')+(tree&&!wide?' topics-open':'')} initial={{y:-24,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:.45,ease:EASE}}>
    <Go to="" className="logo"><motion.span className="inline-flex w-7 h-7 rounded bg-black text-stone-50 items-center justify-center" whileHover={{rotate:90}} transition={spin}><Diamond/></motion.span></Go>
    <Go to="" className="homebtn">Home</Go>
    <Go to={s.slug} className="csub">{s.name}</Go>
    <b className="ctitle">{u.n?`${u.n}. `:''}{u.title}</b>
    {unitIdx>=0&&<div className="rtool-pips"><span className="pips-count">{unitIdx+1}/{okUnits.length}</span><SegBar units={okUnits} slug={s.slug} done={done} currentKey={k} interactive/></div>}
    <span className="sp"/>
    <button className={'tbtn'+(tree?' on':'')} onClick={()=>setTree(t=>!t)} aria-expanded={tree}>☰ Outline</button>
    {u.n&&<button className={'done-btn'+(isDone?' on':'')} onClick={toggleDone}>{isDone?<><Check className="w-3.5 h-3.5 inline mr-1"/>Completed</>:'Mark complete'}</button>}
    {prev&&<Go to={s.slug+'/'+prev.key} className="arrow" title={`Previous: ${prev.title}`}>←</Go>}
    {next&&<Go to={s.slug+'/'+next.key} className="arrow" title={`Next: ${next.title}`}>→</Go>}
    <motion.i className="prog" style={{scaleX:prog}}/>
   </motion.div>

   <div className={'rwrap'+(tree&&wide?' dk':'')+(tree&&!wide?' topics-open':'')}>
    <AnimatePresence>{tree&&<motion.aside className={'tree'+(wide?' docked':'')} aria-label="Lesson Outline" initial={{x:wide?-28:'-100%',opacity:wide?0:1}} animate={{x:0,opacity:1}} exit={{x:wide?-28:'-100%',opacity:wide?0:1}} transition={{type:'spring',stiffness:320,damping:32}}>
      <div className="treeh"><b>{s.emoji} {s.name}</b><button onClick={()=>setTree(false)} aria-label="Close outline">×</button></div>
      <div className="tscroll"><TopicTree s={s} k={k} act={act} onPick={pick}/></div>
    </motion.aside>}</AnimatePresence>

    <div className="rbody" style={{'--reader-toolbar':(toolbarHeight+8)+'px'}}>
      <NoteView key={k} url={noteUrl(s.slug,u)} topic={topic} api={api}/>
      <div className="lesson-foot-wrap">
        <div className="lesson-foot">
          <div className="flex items-center gap-2 flex-wrap">
            <Go to={s.slug} className="btn glass">← {s.name} overview</Go>
            {prev&&<Go to={s.slug+'/'+prev.key} className="btn glass">Prev: {prev.title}</Go>}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {u.n&&<button type="button" className={'btn '+(isDone?'done-state':'glass')} onClick={toggleDone}>{isDone?'✓ Lesson completed':'Mark lesson complete'}</button>}
            {next&&<Go to={s.slug+'/'+next.key} className="btn">Next: {next.title} →</Go>}
          </div>
        </div>
        <div className="rfoot">Designed &amp; developed by <b>{AUTHOR}</b> · Progress saved in your browser</div>
      </div>
    </div>
   </div>
   <AnimatePresence>{!tree&&<motion.button className="tfab" onClick={()=>setTree(true)} initial={{scale:.7,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:.7,opacity:0}} whileHover={{scale:1.04}} whileTap={{scale:.95}}>☰ Outline</motion.button>}</AnimatePresence>
  </>;
}

export default function App(){
  const r=useRoute(),[subjects,setSubjects]=useState(null),[done,setDone]=useLocal('done',[]),[pal,setPal]=useState(false);
  useEffect(()=>{fetch(API_SUBJECTS).then(x=>x.json()).then(setSubjects)},[]);
  useEffect(()=>{const k=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setPal(true)}};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
  const s=subjects?.find(x=>x.slug===r[0]),reading=s&&r[1];
  return<MotionConfig reducedMotion="user">
    <ScrollProgress show={!reading}/>
    <AnimatePresence>{pal&&<Palette onClose={()=>setPal(false)}/>}</AnimatePresence>
    {!subjects?<div className="paper"><div className="sub py-16 text-center text-stone-500">Loading curriculum…</div></div>
     :<AnimatePresence mode="wait" initial={false}>{reading
      ?<motion.div key={'read:'+s.slug} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.22,ease:'easeOut'}}><Reader s={s} k={r[1]} topic={r[2]} done={done} setDone={setDone}/></motion.div>
      :<motion.div key={s?'sub:'+s.slug:'home'} className={'paper'+(s?'':' home')} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.28,ease:EASE}}>
        <Nav subjects={subjects} open={()=>setPal(true)}/>
        {s?<Subject key={s.slug} s={s} done={done}/>:<Home subjects={subjects} done={done} open={()=>setPal(true)}/>}
        <Foot subjects={subjects}/>
       </motion.div>}
     </AnimatePresence>}
  </MotionConfig>;
}
