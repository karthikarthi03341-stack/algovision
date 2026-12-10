import { useEffect, useMemo, useRef, useState } from 'react';
import { Route, Switch, Link, useLocation } from 'wouter';
import {
  Activity, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BarChart3, Bookmark,
  BookOpen, Check, ChevronDown, CircleHelp, Clock3, Code2, Compass, GitBranch,
  Github, Layers3, ListFilter, Menu, Moon, Play, Plus, RotateCcw, Search, SkipBack,
  SkipForward, SlidersHorizontal, Sparkles, Sun, Target, Trophy, X, Zap,
} from 'lucide-react';
import { buildSortTrace, buildSearchTrace, isSorted, type SortId, type SortFrame, type SearchId, type SearchFrame } from './algorithms';
import { buildBfsTrace, buildDfsTrace, buildDijkstraTrace, type GraphDefinition } from '@/graphAlgorithms';
import { createBST, deleteBST, insertBST, searchBST, traverseBST, type BSTNode, type TraversalOrder } from '@/dataStructures';

type Topic = { id: string; title: string; kind: string; route: string; level: string; time: string; description: string };
const topics: Topic[] = [
  { id:'bubble',title:'Bubble sort',kind:'Sorting',route:'/visualizer?sort=bubble',level:'Beginner',time:'6 min',description:'Watch adjacent values drift into order, one comparison at a time.' },
  { id:'selection',title:'Selection sort',kind:'Sorting',route:'/visualizer?sort=selection',level:'Beginner',time:'7 min',description:'Find the smallest remaining value and put it in its place.' },
  { id:'insertion',title:'Insertion sort',kind:'Sorting',route:'/visualizer?sort=insertion',level:'Beginner',time:'7 min',description:'Grow a sorted prefix by inserting each new value.' },
  { id:'merge',title:'Merge sort',kind:'Sorting',route:'/visualizer?sort=merge',level:'Intermediate',time:'9 min',description:'Split the problem, then merge sorted halves with care.' },
  { id:'quick',title:'Quick sort',kind:'Sorting',route:'/visualizer?sort=quick',level:'Intermediate',time:'9 min',description:'Partition around a pivot to narrow the work.' },
  { id:'heap',title:'Heap sort',kind:'Sorting',route:'/visualizer?sort=heap',level:'Advanced',time:'10 min',description:'Turn the array into a heap and repeatedly extract its root.' },
  { id:'linear',title:'Linear search',kind:'Search',route:'/visualizer?search=linear',level:'Beginner',time:'5 min',description:'Check each item in sequence until the target is found.' },
  { id:'binary',title:'Binary search',kind:'Search',route:'/visualizer?search=binary',level:'Beginner',time:'6 min',description:'Halve a sorted search space with every comparison.' },
  { id:'bfs',title:'Breadth-first search',kind:'Graphs',route:'/graphs?algo=bfs',level:'Beginner',time:'8 min',description:'Explore a graph layer by layer using a queue.' },
  { id:'dfs',title:'Depth-first search',kind:'Graphs',route:'/graphs?algo=dfs',level:'Beginner',time:'8 min',description:'Follow one branch deeply before backtracking.' },
  { id:'dijkstra',title:'Dijkstra’s algorithm',kind:'Graphs',route:'/graphs?algo=dijkstra',level:'Intermediate',time:'11 min',description:'Find shortest paths by settling the nearest known vertex.' },
  { id:'stack',title:'Stack',kind:'Structures',route:'/structures?type=stack',level:'Beginner',time:'5 min',description:'Last in, first out: push, peek, and pop.' },
  { id:'queue',title:'Queue',kind:'Structures',route:'/structures?type=queue',level:'Beginner',time:'5 min',description:'First in, first out: enqueue at the back, dequeue at the front.' },
  { id:'linked-list',title:'Linked list',kind:'Structures',route:'/structures?type=linked-list',level:'Intermediate',time:'7 min',description:'Follow links through a chain of nodes.' },
  { id:'bst',title:'Binary search tree',kind:'Structures',route:'/structures?type=bst',level:'Intermediate',time:'9 min',description:'Use ordered branches to find values efficiently.' },
];
const sortNames: Record<SortId,string> = { bubble:'Bubble sort',selection:'Selection sort',insertion:'Insertion sort',merge:'Merge sort',quick:'Quick sort',heap:'Heap sort' };
const topicComplexities:Record<string,string> = {
  bubble:'O(n²) average · O(1) space',selection:'O(n²) · O(1) space',insertion:'O(n²) average · O(1) space',
  merge:'O(n log n) · O(n) space',quick:'O(n log n) average · O(n²) worst',heap:'O(n log n) · O(1) space',
  linear:'O(n) worst',binary:'O(log n) worst',bfs:'O(V + E)',dfs:'O(V + E)',dijkstra:'O(V² + E)',
  stack:'O(1) push / pop',queue:'O(1) enqueue / dequeue','linked-list':'O(n) search',bst:'O(h) per operation',
};
const navItems = [
  { href:'/',label:'Overview',icon:Compass }, { href:'/visualizer',label:'Visualizer',icon:Activity },
  { href:'/graphs',label:'Graphs',icon:GitBranch }, { href:'/structures',label:'Structures',icon:Layers3 },
  { href:'/library',label:'Topic library',icon:BookOpen }, { href:'/learn',label:'Learn',icon:Target },
  { href:'/complexity',label:'Complexity',icon:BarChart3 }, { href:'/dashboard',label:'My progress',icon:Trophy },
];
function readStore<T>(key:string,fallback:T):T {
  try {
    const raw=localStorage.getItem(key);
    if(!raw)return fallback;
    const value:unknown=JSON.parse(raw);
    if(Array.isArray(fallback)) {
      if(!Array.isArray(value))return fallback;
      if(fallback.length===0&&['av-bookmarks','av-recent','av-completed'].includes(key)&&!value.every(item=>typeof item==='string'))return fallback;
      return value as T;
    }
    if(fallback&&typeof fallback==='object')return value&&typeof value==='object'&&!Array.isArray(value)?value as T:fallback;
    return typeof value===typeof fallback?value as T:fallback;
  } catch { return fallback; }
}
function useStored<T>(key:string,fallback:T):[T,(next:T|((prev:T)=>T))=>void] {
  const [value,setValue]=useState<T>(()=>readStore(key,fallback));
  useEffect(()=>{ try { localStorage.setItem(key,JSON.stringify(value)); } catch { /* storage can be unavailable */ } },[key,value]);
  return [value,setValue];
}
function useActivity(topicId?:string) {
  const [,setRecent]=useStored<string[]>('av-recent',[]);
  useEffect(()=>{ if(topicId) setRecent(old=>[topicId,...old.filter(x=>x!==topicId)].slice(0,8)); },[topicId,setRecent]);
}
function PageTitle({kicker,title,description,action}:{kicker:string;title:string;description:string;action?:React.ReactNode}) {
  return <div className="page-title fade-up" style={{display:'flex',justifyContent:'space-between',alignItems:'end',gap:20,marginBottom:30,flexWrap:'wrap'}}><div><div className="eyebrow" style={{marginBottom:10}}>{kicker}</div><h1 className="display" style={{fontSize:'clamp(32px,4vw,48px)',lineHeight:1.04,margin:'0 0 10px'}}>{title}</h1><p style={{margin:0,color:'hsl(var(--muted-foreground))',fontSize:14,maxWidth:630,lineHeight:1.65}}>{description}</p></div>{action}</div>;
}
function App() {
  const [dark,setDark]=useStored('av-dark-v2',true);
  useEffect(()=>{document.documentElement.classList.toggle('dark',dark);},[dark]);
  const [path]=useLocation();
  const current=path.split('?')[0];
  const pageName=navItems.find(n=>n.href===current)?.label ?? 'AlgoVision';
  return <div className="app-shell">
    <aside className="sidebar">
      <Link href="/" className="brand-wrap" style={{display:'flex',alignItems:'center',gap:11,textDecoration:'none',color:'inherit',padding:'1px 8px 28px'}}>
        <div style={{width:36,height:36,borderRadius:11,display:'grid',placeItems:'center',background:'hsl(var(--sidebar-primary))',color:'hsl(var(--sidebar-primary-foreground))'}}><Activity size={19}/></div>
        <div className="brand-word"><strong style={{fontFamily:'var(--app-font-serif)',fontSize:18,letterSpacing:'-.04em'}}>AlgoVision</strong><div style={{fontSize:10,color:'hsl(var(--sidebar-foreground)/.5)',letterSpacing:'.08em',textTransform:'uppercase'}}>Learn by seeing</div></div>
      </Link>
      <div className="nav-section eyebrow" style={{color:'hsl(var(--sidebar-foreground)/.4)',padding:'0 12px 9px'}}>Workshop</div>
      <nav style={{display:'grid',gap:4}}>{navItems.map(item=>{const Icon=item.icon;return <Link key={item.href} href={item.href} aria-label={item.label} aria-current={current===item.href?'page':undefined} title={item.label} className={`nav-link ${current===item.href?'active':''}`} data-testid={`link-nav-${item.label.toLowerCase().replaceAll(' ','-')}`}><Icon size={17}/><span className="nav-label">{item.label}</span></Link>;})}</nav>
      <div className="side-foot" style={{marginTop:'auto',padding:'15px 12px 0',borderTop:'1px solid hsl(var(--sidebar-border))'}}>
        <div style={{fontSize:11,color:'hsl(var(--sidebar-foreground)/.5)',marginBottom:10}}>A calmer way to crack the code.</div>
        <Link href="/about" className="nav-link" style={{paddingLeft:0,fontSize:12}}><CircleHelp size={15}/><span className="nav-label">About AlgoVision</span></Link>
        <a href="https://github.com/karthikarthi03341-stack" target="_blank" rel="noopener noreferrer" className="nav-link" aria-label="GitHub profile" title="GitHub profile" style={{paddingLeft:0,fontSize:12}}><Github size={15}/><span className="nav-label">GitHub profile</span></a>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div style={{display:'flex',alignItems:'center',gap:10,flexShrink:0}}><span className="eyebrow topbar-crumb" style={{color:'hsl(var(--muted-foreground))'}}>Workshop /</span><span style={{fontSize:13,fontWeight:700}}>{pageName}</span></div><GlobalSearch/><div style={{display:'flex',alignItems:'center',gap:9,flexShrink:0}}><span className="eyebrow desktop-note" style={{fontSize:10}}>Built for curious minds</span><button className="btn ghost" aria-label="Toggle theme" data-testid="button-theme-toggle" onClick={()=>setDark(!dark)} style={{width:38,padding:0}}>{dark?<Sun size={16}/>:<Moon size={16}/>}</button></div></header>
      <div className="page-wrap"><Switch>
        <Route path="/" component={HomePage}/><Route path="/visualizer" component={VisualizerPage}/><Route path="/graphs" component={GraphsPage}/>
        <Route path="/structures" component={StructuresPage}/><Route path="/library" component={LibraryPage}/><Route path="/learn" component={LearnPage}/>
        <Route path="/complexity" component={ComplexityPage}/><Route path="/dashboard" component={DashboardPage}/><Route path="/about" component={AboutPage}/>
        <Route><NotFound/></Route>
      </Switch>
        <footer className="app-footer"><span>AlgoVision · learn by seeing</span><nav aria-label="Footer">{[['Overview','/'],['Visualizer','/visualizer'],['Topic library','/library'],['Learning center','/learn'],['About','/about']].map(([label,href])=><Link key={href} href={href}>{label}</Link>)}</nav></footer>
      </div>
    </main>
  </div>;
}
function TopicCard({topic,bookmark,bookmarked,onBookmark}:{topic:Topic;bookmark?:boolean;bookmarked?:boolean;onBookmark?:()=>void}) {
  return <article className="panel" style={{padding:18,display:'flex',flexDirection:'column',minHeight:190,transition:'transform .18s,border .18s'}} data-testid={`card-topic-${topic.id}`}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><span className="tag">{topic.kind}</span>{bookmark&&<button aria-label={bookmarked?'Remove bookmark':'Bookmark topic'} data-testid={`button-bookmark-${topic.id}`} className="btn ghost" onClick={onBookmark} style={{padding:6,minHeight:30}}><Bookmark size={15} fill={bookmarked?'currentColor':'none'} color={bookmarked?'hsl(var(--primary))':undefined}/></button>}</div>
    <h3 className="display" style={{fontSize:21,margin:'17px 0 6px',letterSpacing:'-.04em'}}>{topic.title}</h3><p style={{fontSize:12,color:'hsl(var(--muted-foreground))',lineHeight:1.55,margin:'0 0 10px'}}>{topic.description}</p><span className="eyebrow" style={{fontSize:9,marginBottom:14}}>Time · {topicComplexities[topic.id]??'depends on input'}</span>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:'auto'}}><span className="eyebrow" style={{fontSize:9}}>{topic.level} · {topic.time}</span><Link href={topic.route} className="btn ghost" style={{fontSize:12,padding:'0 6px',minHeight:30}}>Explore <ArrowRight size={14}/></Link></div>
  </article>;
}
function HomePage() {
  const [bookmarks,setBookmarks]=useStored<string[]>('av-bookmarks',[]);
  const [recent]=useStored<string[]>('av-recent',[]);
  const toggle=(id:string)=>setBookmarks(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
  const recently=recent.map(id=>topics.find(topic=>topic.id===id)).filter((topic):topic is Topic=>Boolean(topic)).slice(0,4);
  return <div className="fade-up">
    <section style={{display:'grid',gridTemplateColumns:'minmax(0,1.3fr) minmax(250px,.7fr)',gap:22,alignItems:'stretch',marginBottom:30}} className="hero-grid">
      <div style={{padding:'clamp(26px,5vw,54px)',borderRadius:20,background:'hsl(var(--sidebar))',color:'hsl(var(--sidebar-foreground))',position:'relative',overflow:'hidden',minHeight:330}}>
        <div style={{position:'absolute',right:-40,top:-50,width:270,height:270,borderRadius:'50%',border:'1px solid hsl(var(--sidebar-foreground)/.09)'}}/><div style={{position:'absolute',right:8,top:8,width:185,height:185,borderRadius:'50%',border:'1px solid hsl(var(--sidebar-foreground)/.08)'}}/>
        <div className="eyebrow" style={{color:'hsl(var(--sidebar-primary))',marginBottom:20}}>THE ALGORITHM WORKSHOP</div>
        <h1 className="display" style={{fontSize:'clamp(38px,5.3vw,66px)',lineHeight:.99,maxWidth:600,margin:'0 0 20px'}}>Make the invisible<br/><span style={{color:'hsl(var(--sidebar-primary))'}}>make sense.</span></h1>
        <p style={{fontSize:14,lineHeight:1.7,color:'hsl(var(--sidebar-foreground)/.68)',maxWidth:450,margin:'0 0 28px'}}>Step through algorithms at your own pace. Every comparison, branch, and decision—made visible.</p>
        <Link href="/visualizer" className="btn primary" style={{background:'hsl(var(--sidebar-primary))',color:'hsl(var(--sidebar-primary-foreground))',borderColor:'hsl(var(--sidebar-primary))'}}>Start exploring <ArrowRight size={15}/></Link>
      </div>
      <div className="panel" style={{padding:24,display:'flex',flexDirection:'column',justifyContent:'space-between',background:'hsl(var(--card))'}}>
        <div><div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><span className="eyebrow">A good place to begin</span><Sparkles size={17} color="hsl(var(--accent))"/></div><h2 className="display" style={{fontSize:30,lineHeight:1.05,margin:'21px 0 11px'}}>Sorting, in<br/>plain sight.</h2><p style={{fontSize:13,color:'hsl(var(--muted-foreground))',lineHeight:1.6}}>Watch values move. Change the input. Ask why. Then try a different approach.</p></div>
        <div style={{height:84,display:'flex',alignItems:'end',gap:7,padding:'8px 0 0'}}>{[38,68,47,82,56,95,31,72,45,62].map((v,i)=><div key={i} style={{height:`${v}%`,flex:1,borderRadius:'5px 5px 1px 1px',background:i===5?'hsl(var(--accent))':i===2?'hsl(var(--primary))':'hsl(var(--primary)/.23)'}}/>)}</div>
        <Link href="/visualizer" style={{fontSize:12,fontWeight:700,color:'hsl(var(--primary))',textDecoration:'none',marginTop:10}}>Open sorting visualizer <ArrowRight size={13} style={{verticalAlign:'middle',marginLeft:5}}/></Link>
      </div>
    </section>
    <section style={{display:'flex',justifyContent:'space-between',alignItems:'end',margin:'35px 0 16px',gap:12}}><div><div className="eyebrow">Pick up a thread</div><h2 className="display" style={{fontSize:28,margin:'6px 0 0'}}>A few good starting points</h2></div><Link href="/library" className="btn">All topics <ArrowRight size={14}/></Link></section>
    <div className="topic-grid" style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:14}}>{topics.slice(0,3).map(t=><TopicCard key={t.id} topic={t} bookmark bookmarked={bookmarks.includes(t.id)} onBookmark={()=>toggle(t.id)}/>)}</div>
    <section style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginTop:18}} className="below-grid">
      <Link href="/graphs" className="panel" style={{padding:22,textDecoration:'none',color:'inherit',display:'flex',justifyContent:'space-between',alignItems:'center'}}><div><div className="eyebrow">Beyond arrays</div><h3 className="display" style={{fontSize:23,margin:'9px 0 5px'}}>Find your way through a graph</h3><span style={{fontSize:12,color:'hsl(var(--muted-foreground))'}}>BFS · DFS · Dijkstra</span></div><GitBranch color="hsl(var(--primary))" size={28}/></Link>
      <Link href="/complexity" className="panel" style={{padding:22,textDecoration:'none',color:'inherit',display:'flex',justifyContent:'space-between',alignItems:'center'}}><div><div className="eyebrow">The bigger picture</div><h3 className="display" style={{fontSize:23,margin:'9px 0 5px'}}>Understand Big O by shape</h3><span style={{fontSize:12,color:'hsl(var(--muted-foreground))'}}>Growth, not just notation</span></div><BarChart3 color="hsl(var(--accent))" size={28}/></Link>
    </section>
    <section style={{marginTop:36}}>
      <div className="eyebrow">Explore by subject</div><h2 className="display" style={{fontSize:28,margin:'6px 0 15px'}}>Choose your next question</h2>
      <div className="category-grid" style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:11}}>{[
        {title:'Sorting',desc:'Put values in order',href:'/visualizer'},
        {title:'Searching',desc:'Find a value efficiently',href:'/visualizer?search=linear'},
        {title:'Graphs',desc:'Trace routes and connections',href:'/graphs'},
        {title:'Data structures',desc:'See how values are organized',href:'/structures'},
      ].map((item,i)=><Link key={item.title} href={item.href} className="panel" style={{padding:17,textDecoration:'none',color:'inherit'}}><span className="eyebrow">0{i+1}</span><h3 className="display" style={{fontSize:19,margin:'9px 0 4px'}}>{item.title}</h3><span style={{fontSize:11,color:'hsl(var(--muted-foreground))'}}>{item.desc}</span></Link>)}</div>
    </section>
    <section style={{marginTop:36}}><div className="eyebrow">A simple learning loop</div><h2 className="display" style={{fontSize:28,margin:'6px 0 15px'}}>See it. Try it. Understand it.</h2>
      <div className="how-grid" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12}}>{[
        ['01','Watch a step','Follow each comparison, branch, and change in order.'],
        ['02','Change the input','Try new values, targets, graph starts, or structures.'],
        ['03','Explain the choice','Use the trace and short lesson to understand why it works.'],
      ].map(([number,title,description])=><article className="panel" key={number} style={{padding:19}}><div className="eyebrow">{number} / WORKSHOP</div><h3 className="display" style={{fontSize:20,margin:'10px 0 6px'}}>{title}</h3><p style={{fontSize:12,color:'hsl(var(--muted-foreground))',lineHeight:1.55,margin:0}}>{description}</p></article>)}</div>
    </section>
    <section className="home-learning" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginTop:20}}>
      <article className="panel" style={{padding:22}}><div className="eyebrow">Why visual learning?</div><h3 className="display" style={{fontSize:22,margin:'9px 0 7px'}}>The next step is the explanation.</h3><p style={{fontSize:12,color:'hsl(var(--muted-foreground))',lineHeight:1.65,margin:0}}>Every workshop pairs a changing picture with the operation, counters, and plain-language reason behind it. Learn the mechanism—not just a definition.</p></article>
      <article className="panel" style={{padding:22,display:'flex',flexDirection:'column',alignItems:'flex-start'}}><div className="eyebrow">Short lessons / quick checks</div><h3 className="display" style={{fontSize:22,margin:'9px 0 7px'}}>Build the mental model</h3><p style={{fontSize:12,color:'hsl(var(--muted-foreground))',lineHeight:1.65,margin:'0 0 14px'}}>Read a concise explanation, follow its steps, then check what stuck with a short quiz.</p><Link href="/learn" className="btn">Visit the learning center <ArrowRight size={14}/></Link></article>
    </section>
    {recently.length>0&&<section style={{marginTop:35}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'end',gap:12,marginBottom:13}}><div><div className="eyebrow">Continue where you left off</div><h2 className="display" style={{fontSize:25,margin:'6px 0 0'}}>Recently explored</h2></div><Link href="/dashboard" className="btn">Progress <ArrowRight size={14}/></Link></div><div className="recent-home" style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:9}}>{recently.map(topic=><Link key={topic.id} href={topic.route} className="panel" style={{padding:14,textDecoration:'none',color:'inherit',fontSize:12,fontWeight:700}}>{topic.title}<div className="eyebrow" style={{marginTop:6}}>{topic.kind}</div></Link>)}</div></section>}
    <section className="panel" style={{padding:'clamp(22px,4vw,34px)',marginTop:35,background:'hsl(var(--sidebar))',color:'hsl(var(--sidebar-foreground))',display:'flex',justifyContent:'space-between',alignItems:'center',gap:20,flexWrap:'wrap'}}><div><div className="eyebrow" style={{color:'hsl(var(--sidebar-primary))'}}>NO RUSH. NO GATEKEEPING.</div><h2 className="display" style={{fontSize:27,margin:'7px 0'}}>Start with one step.</h2><p style={{fontSize:12,color:'hsl(var(--sidebar-foreground)/.68)',margin:0}}>Pick a workshop, follow the trace, and keep learning at your own pace.</p></div><Link href="/library" className="btn primary" style={{background:'hsl(var(--sidebar-primary))',color:'hsl(var(--sidebar-primary-foreground))',borderColor:'hsl(var(--sidebar-primary))'}}>Browse all topics <ArrowRight size={14}/></Link></section>
    <style>{`.hero-grid{grid-template-columns:minmax(0,1.3fr) minmax(250px,.7fr)} @media(max-width:760px){.hero-grid,.below-grid,.home-learning{grid-template-columns:1fr!important}.topic-grid{grid-template-columns:1fr!important}.category-grid,.how-grid,.recent-home{grid-template-columns:repeat(2,minmax(0,1fr))!important}} @media(max-width:520px){.topic-grid,.category-grid,.how-grid,.recent-home{grid-template-columns:1fr!important}} @media(min-width:620px) and (max-width:980px){.topic-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}`}</style>
  </div>;
}
const defaultArray=[38,12,71,25,59,44,83,16,66,31];
const pseudocode:Record<SortId,string[]> = {
 bubble:['for end from n − 1 down to 1','  for i from 0 to end − 1','    compare A[i] and A[i + 1]','    swap if out of order','  mark final position sorted'],
 selection:['for i from 0 to n − 2','  minIndex ← i','  for j from i + 1 to n − 1','    if A[j] < A[minIndex]','      minIndex ← j','  swap A[i] and A[minIndex]'],
 insertion:['for i from 1 to n − 1','  key ← A[i]','  j ← i − 1','  while j ≥ 0 and A[j] > key','    shift A[j] right','  place key at j + 1'],
 merge:['split array into halves','sort left half recursively','sort right half recursively','compare first unmerged values','copy smaller value to output','continue until merged'],
 quick:['choose a pivot value','partition values around pivot','values less than pivot → left','values greater than pivot → right','repeat on each partition'],
 heap:['build a max heap','swap root with last item','shrink the heap boundary','sift the new root downward','restore the heap property','mark the former root sorted'],
};
const searchPseudocode:Record<SearchId,string[]> = {
  linear:['initialize index i at 0','advance to the next index','compare A[i] with target','if equal, return the index','return not found after the final index'],
  binary:['set low and high to the full range','the range must be sorted','inspect the midpoint','on match, remember it and check left','if midpoint is low, discard the lower half','if midpoint is high, discard the upper half','return the first match or not found'],
};
type AlgorithmGuideData={best:string;average:string;worst:string;space:string;example:string;output:string;use:string;mistake:string};
const algorithmGuides:Record<string,AlgorithmGuideData> = {
  bubble:{best:'O(n)',average:'O(n²)',worst:'O(n²)',space:'O(1)',example:'[4, 1, 3]',output:'[1, 3, 4]',use:'A small or nearly sorted list when simplicity matters.',mistake:'Assuming it stays fast on large, reversed inputs.'},
  selection:{best:'O(n²)',average:'O(n²)',worst:'O(n²)',space:'O(1)',example:'[4, 1, 3]',output:'[1, 3, 4]',use:'Small lists when minimizing swaps is useful.',mistake:'Expecting an already sorted list to reduce its comparisons.'},
  insertion:{best:'O(n)',average:'O(n²)',worst:'O(n²)',space:'O(1)',example:'[4, 1, 3]',output:'[1, 3, 4]',use:'Small or nearly sorted sequences, including incremental input.',mistake:'Forgetting to shift larger values before placing the key.'},
  merge:{best:'O(n log n)',average:'O(n log n)',worst:'O(n log n)',space:'O(n)',example:'[4, 1, 3]',output:'[1, 3, 4]',use:'Reliable sorting when predictable time matters.',mistake:'Merging without preserving the order of each sorted half.'},
  quick:{best:'O(n log n)',average:'O(n log n)',worst:'O(n²)',space:'O(log n) average; O(n) worst',example:'[4, 1, 3]',output:'[1, 3, 4]',use:'Fast in-memory sorting for typical inputs.',mistake:'Assuming every pivot produces balanced partitions.'},
  heap:{best:'O(n log n)',average:'O(n log n)',worst:'O(n log n)',space:'O(1)',example:'[4, 1, 3]',output:'[1, 3, 4]',use:'In-place sorting with a guaranteed time bound.',mistake:'Forgetting to restore the heap after moving its root.'},
  linear:{best:'O(1)',average:'O(n)',worst:'O(n)',space:'O(1)',example:'[4, 1, 3], target 1',output:'index 1',use:'Unsorted data or very small collections.',mistake:'Assuming the input must be sorted.'},
  binary:{best:'O(1)',average:'O(log n)',worst:'O(log n)',space:'O(1)',example:'[1, 3, 5, 7], target 5',output:'first matching index 2',use:'Repeated lookups in data kept sorted.',mistake:'Running it on unsorted values; duplicates return the first matching index.'},
  bfs:{best:'O(V + E)',average:'O(V + E)',worst:'O(V + E)',space:'O(V)',example:'A—B—C, start A',output:'A, then B, then C',use:'Finding the fewest-edge path in an unweighted graph.',mistake:'Marking nodes only when dequeued, which can enqueue duplicates.'},
  dfs:{best:'O(V + E)',average:'O(V + E)',worst:'O(V + E)',space:'O(V)',example:'A—B—C, start A',output:'A, then follow B to C',use:'Reachability, component discovery, and exploring branches.',mistake:'Forgetting a visited set when cycles are possible.'},
  dijkstra:{best:'O(V² + E)',average:'O(V² + E)',worst:'O(V² + E)',space:'O(V)',example:'A—B (2), B—C (3), start A',output:'distance to C is 5 via B',use:'Shortest paths when all edge weights are non-negative.',mistake:'Using negative edge weights or treating tentative distances as final too early.'},
};
function AlgorithmReference({id}:{id:string}) {
  const guide=algorithmGuides[id];
  if(!guide)return null;
  return <details className="algorithm-reference" style={{borderTop:'1px solid hsl(var(--border))',marginTop:12,paddingTop:10}}>
    <summary style={{cursor:'pointer',fontSize:11,fontWeight:700}}>Algorithm reference</summary>
    <div style={{display:'grid',gridTemplateColumns:'auto 1fr',gap:'5px 12px',fontSize:10,marginTop:11}}>
      <b>Best</b><span>{guide.best}</span><b>Average</b><span>{guide.average}</span><b>Worst</b><span>{guide.worst}</span><b>Space</b><span>{guide.space}</span>
      <b>Example</b><span>{guide.example} → {guide.output}</span><b>Useful for</b><span>{guide.use}</span><b>Common mistake</b><span>{guide.mistake}</span>
    </div>
  </details>;
}
function VisualizerPage() {
  const [location,setLocation]=useLocation();
  const params=new URLSearchParams(window.location.search); const initial=params.get('search')?'search': 'sort';
  const [mode,setMode]=useState<'sort'|'search'>(initial as 'sort'|'search'); const [sort,setSort]=useState<SortId>((params.get('sort') as SortId)||'bubble');
  const [search,setSearch]=useState<SearchId>((params.get('search') as SearchId)||'linear');const [input,setInput]=useState(defaultArray.join(', '));const [arraySize,setArraySize]=useState('10');const [order,setOrder]=useState<'asc'|'desc'>('asc');const [target,setTarget]=useState('59');
  const [trace,setTrace]=useState<SortFrame[]>(()=>buildSortTrace(defaultArray,'bubble','asc')); const [searchTrace,setSearchTrace]=useState<SearchFrame[]>([]);const [step,setStep]=useState(0);const [speed,setSpeed]=useState(1);const [playing,setPlaying]=useState(false);const [showExplanation,setShowExplanation]=useState(true);
  useEffect(()=>{const query=new URLSearchParams(window.location.search);const sortId=query.get('sort');const searchId=query.get('search');if(searchId==='linear'||searchId==='binary'){setMode('search');setSearch(searchId);}else if(sortId&&['bubble','selection','insertion','merge','quick','heap'].includes(sortId)){setMode('sort');setSort(sortId as SortId);}else if(!sortId&&!searchId){setMode('sort');setSort('bubble');setSearch('linear');}},[location]);
  const parsed=useMemo(()=>{
    const trimmed=input.trim();
    if(!trimmed)return {values:[] as number[],error:'Enter at least one integer.'};
    const tokens=trimmed.split(/[,\s]+/);
    if(tokens.length>100)return {values:[] as number[],error:'Use no more than 100 values.'};
    const invalid=tokens.find(token=>!/^[-+]?\d+$/.test(token)||!Number.isSafeInteger(Number(token)));
    if(invalid!==undefined)return {values:[] as number[],error:`“${invalid}” is not a valid whole number.`};
    return {values:tokens.map(Number),error:''};
  },[input]);
  const nums=parsed.values;
  const targetValid=target.trim()!==''&&Number.isSafeInteger(Number(target));
  const sizeValid=/^\d+$/.test(arraySize)&&Number(arraySize)>=5&&Number(arraySize)<=100;
  useActivity(mode==='sort'?sort:search);
  const binaryUnsorted=mode==='search'&&search==='binary'&&!isSorted(nums);
  useEffect(()=>{setPlaying(false);setStep(0);if(mode==='sort')setTrace(buildSortTrace(nums,sort,order));else setSearchTrace(binaryUnsorted||!targetValid?[]:buildSearchTrace(nums,Number(target),search));},[input,nums,sort,search,order,target,mode,binaryUnsorted,targetValid]);
  const frames=mode==='sort'?trace:searchTrace;const frame=frames[step] as SortFrame&SearchFrame|undefined;
  useEffect(()=>{if(!playing)return;const timer=window.setInterval(()=>setStep(s=>{if(s>=frames.length-1){setPlaying(false);return s;}return s+1;}),Math.max(120,650/speed));return()=>window.clearInterval(timer);},[playing,frames.length,speed]);
  useEffect(()=>{if(frames.length&&step===frames.length-1&&frame?.done)setPlaying(false);},[step,frames.length,frame?.done]);
  const reset=()=>{setPlaying(false);setStep(0);};
  const sortFrame=frame as SortFrame|undefined; const searchFrame=frame as SearchFrame|undefined;
  const heights=mode==='sort'?(sortFrame?.array??nums):((searchFrame?.array??nums));
  const minValue=heights.length?Math.min(...heights):0;
  const maxValue=heights.length?Math.max(...heights):1;
  const valueRange=maxValue-minValue;
  const activeLine=mode==='sort'?sortFrame?.line:searchFrame?.line;
  const invalid=Boolean(parsed.error)||nums.length<1;
  const playbackUnavailable=invalid||(mode==='search'&&(!targetValid||binaryUnsorted));
  const randomValues=()=>Array.from({length:Number(arraySize)},()=>Math.floor(Math.random()*101)-50);
  return <div>
    <PageTitle kicker="Interactive lab / arrays" title="Sorting & search" description="One operation at a time. Change the input, follow the code, and notice what the algorithm is actually doing." action={<span className="tag"><Activity size={12} style={{marginRight:5}}/> Step-through mode</span>}/>
    <div style={{display:'flex',gap:7,marginBottom:16}}><button className={`btn ${mode==='sort'?'primary':''}`} data-testid="button-mode-sort" onClick={()=>{setMode('sort');reset();setLocation(`/visualizer?sort=${sort}`);}}>Sorting</button><button className={`btn ${mode==='search'?'primary':''}`} data-testid="button-mode-search" onClick={()=>{setMode('search');reset();setLocation(`/visualizer?search=${search}`);}}>Searching</button></div>
    <div className="panel" style={{padding:18,marginBottom:16}}>
      <div className="controls-grid" style={{display:'grid',gridTemplateColumns:'minmax(180px,1.5fr) minmax(100px,.65fr) repeat(2,minmax(120px,1fr)) minmax(112px,.85fr)',gap:12,alignItems:'end'}}>
        <label><span className="eyebrow" style={{display:'block',marginBottom:7}}>Your values · up to 100</span><input className="field mono" aria-label="Array values" data-testid="input-array" value={input} onChange={e=>setInput(e.target.value)} placeholder="12, 38, 59, 71"/></label>
        <label><span className="eyebrow" style={{display:'block',marginBottom:7}}>Array size</span><input className="field mono" aria-label="New array size" data-testid="input-array-size" value={arraySize} onChange={e=>setArraySize(e.target.value)} type="number" min="5" max="100" step="1"/></label>
        {mode==='sort'?<><label><span className="eyebrow" style={{display:'block',marginBottom:7}}>Algorithm</span><select className="field" value={sort} data-testid="select-sort" onChange={e=>{setSort(e.target.value as SortId);setLocation(`/visualizer?sort=${e.target.value}`);}}>{Object.entries(sortNames).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><label><span className="eyebrow" style={{display:'block',marginBottom:7}}>Order</span><select className="field" value={order} data-testid="select-order" onChange={e=>setOrder(e.target.value as 'asc'|'desc')}><option value="asc">Ascending</option><option value="desc">Descending</option></select></label></>:<><label><span className="eyebrow" style={{display:'block',marginBottom:7}}>Algorithm</span><select className="field" value={search} data-testid="select-search" onChange={e=>{setSearch(e.target.value as SearchId);setLocation(`/visualizer?search=${e.target.value}`);}}><option value="linear">Linear search</option><option value="binary">Binary search</option></select></label><label><span className="eyebrow" style={{display:'block',marginBottom:7}}>Target</span><input className="field mono" aria-label="Search target" data-testid="input-target" value={target} onChange={e=>setTarget(e.target.value)} type="number"/></label></>}
        <button className="btn" data-testid="button-shuffle" disabled={!sizeValid} onClick={()=>{setInput(randomValues().join(', '));reset();}}>New values <RotateCcw size={14}/></button>
      </div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap',marginTop:10}}>
        <p aria-live="polite" style={{color:parsed.error||!targetValid&&mode==='search'||!sizeValid?'hsl(var(--destructive))':'hsl(var(--muted-foreground))',fontSize:11,margin:0}}>{parsed.error||(!sizeValid?'Choose an array size between 5 and 100 for new values.':!targetValid&&mode==='search'?'Enter a whole-number search target.':nums.length===1?'A single value is already sorted.':'Custom arrays may contain duplicates, zero, or negative integers.')}</p>
        <button className="btn ghost" data-testid="button-restore-array" onClick={()=>{setInput(defaultArray.join(', '));setArraySize('10');reset();}}>Restore sample array</button>
      </div>
    </div>
    <div className="visualizer-grid" style={{display:'grid',gridTemplateColumns:'minmax(0,1.75fr) minmax(260px,.85fr)',gap:16,alignItems:'stretch'}}>
      <section className="panel" style={{padding:22,minHeight:330,display:'flex',flexDirection:'column'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}}><div><div className="eyebrow">{mode==='sort'?sortNames[sort]:search==='linear'?'Linear search':'Binary search'}</div><h2 className="display" style={{fontSize:24,margin:'5px 0'}}>Array in motion</h2></div><span className="tag mono">step {step} / {Math.max(0,frames.length-1)}</span></div>
        <div style={{height:210,overflowX:'auto',paddingTop:22,borderBottom:'1px solid hsl(var(--border))',marginTop:14}}>
          <div style={{height:'100%',minWidth:heights.length>24?`${heights.length*28}px`:'100%',display:'flex',alignItems:'end',gap:6,padding:'0 5px'}}>
          {heights.map((n,i)=>{const sf=sortFrame;const qf=searchFrame;const sorted=mode==='sort'&&sf?.sorted.includes(i);const pivot=mode==='sort'&&sf?.pivot===i;const swapped=mode==='sort'&&sf?.swapped.includes(i);const active=mode==='sort'&&sf?.active.includes(i);const merging=mode==='sort'&&sort==='merge'&&Boolean(active)&&/merge/i.test(sf?.operation??'');const compared=mode==='sort'&&sf?.compared.includes(i);const found=mode==='search'&&qf?.foundIndex===i;const current=mode==='search'&&qf?.current===i;const eliminated=mode==='search'&&qf?.eliminated.includes(i);const pointerText=mode==='search'&&search==='binary'?[(qf?.low===i?'L':null),(qf?.mid===i?'M':null),(qf?.high===i?'H':null)].filter(Boolean).join('·'):'';const color=mode==='sort'?(sorted?'hsl(var(--primary))':pivot?'hsl(var(--destructive))':swapped?'hsl(var(--accent))':merging?'hsl(var(--chart-4))':active?'hsl(var(--chart-3))':compared?'hsl(var(--chart-4))':'hsl(var(--primary)/.24)'):(found?'hsl(var(--primary))':current?'hsl(var(--accent))':eliminated?'hsl(var(--muted-foreground)/.18)':qf?.visited.includes(i)?'hsl(var(--chart-3))':'hsl(var(--primary)/.24)');const status=mode==='sort'?(sorted?'sorted':pivot?'pivot':swapped?'swapping':merging?'merging':active?'active element':compared?'comparison':'unsorted'):(found?'found':current?'current index':eliminated?'eliminated':qf?.visited.includes(i)?'visited':'unvisited');const border=swapped||current?'2px dashed hsl(var(--foreground))':sorted||found?'2px double hsl(var(--foreground)/.8)':pivot?'2px solid hsl(var(--destructive))':active||compared?'2px solid hsl(var(--foreground)/.8)':'1px solid transparent';const barHeight=valueRange===0?36:Math.max(9,10+((n-minValue)/valueRange)*72);return <div key={i} style={{flex:'1 0 22px',minWidth:22,height:'100%',display:'flex',flexDirection:'column',justifyContent:'end',alignItems:'center',gap:7}}>{pointerText&&<span className="mono" aria-label={`Binary search pointer ${pointerText}`} style={{fontSize:9,lineHeight:1,color:'hsl(var(--primary))',fontWeight:800}}>{pointerText}</span>}<div className="bar" role="img" aria-label={`Value ${n}, ${status}`} title={`Index ${i}: ${n} (${status})`} style={{height:`${barHeight}%`,background:color,border}}/><span className="mono" style={{fontSize:heights.length>40?8:10,color:'hsl(var(--muted-foreground))'}}>{n}</span></div>;})}
          </div>
        </div>
        <div style={{display:'flex',flexWrap:'wrap',gap:12,marginTop:14,fontSize:10,color:'hsl(var(--muted-foreground))'}}>{(mode==='sort'?[['hsl(var(--primary))','Sorted'],['hsl(var(--chart-3))','Active'],['hsl(var(--chart-4))','Compare'],['hsl(var(--accent))','Swap'],['hsl(var(--destructive))','Pivot']]:[['hsl(var(--primary))','Found'],['hsl(var(--accent))','Current'],['hsl(var(--chart-3))','Visited'],['hsl(var(--muted-foreground)/.28)','Eliminated']]).map(([c,t])=><span key={t} style={{display:'flex',alignItems:'center',gap:5}}><i style={{width:8,height:8,borderRadius:2,background:c}}/>{t}</span>)}</div>
        {binaryUnsorted&&<div style={{marginTop:13,padding:12,borderRadius:9,background:'hsl(var(--accent)/.1)',fontSize:12,lineHeight:1.55}}><b>Binary search needs sorted values.</b> Arrange the values in ascending order first. <button className="btn" data-testid="button-sort-for-search" style={{marginLeft:8,minHeight:30,fontSize:11}} onClick={()=>setInput([...nums].sort((a,b)=>a-b).join(', '))}>Sort values <ArrowUp size={12}/></button></div>}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,marginTop:'auto',paddingTop:18,flexWrap:'wrap'}}>
          <div style={{display:'flex',gap:6}}><button className="btn" aria-label="Reset" data-testid="button-reset" onClick={reset}><RotateCcw size={14}/></button><button className="btn" aria-label="Previous step" data-testid="button-previous" onClick={()=>{setPlaying(false);setStep(s=>Math.max(0,s-1));}} disabled={step===0}><SkipBack size={14}/></button><button className="btn primary" data-testid="button-play" disabled={playbackUnavailable} onClick={()=>step>=frames.length-1?reset():setPlaying(!playing)}>{playing?'Pause':step>=frames.length-1?'Replay':<><Play size={13} fill="currentColor"/> Play</>}</button><button className="btn" aria-label="Next step" data-testid="button-next" onClick={()=>{setPlaying(false);setStep(s=>Math.min(frames.length-1,s+1));}} disabled={step>=frames.length-1||playbackUnavailable}><SkipForward size={14}/></button></div>
          <label style={{display:'flex',alignItems:'center',gap:8,fontSize:11,color:'hsl(var(--muted-foreground))'}}>Speed <select className="field" value={speed} aria-label="Playback speed" data-testid="select-speed" onChange={e=>setSpeed(Number(e.target.value))} style={{width:88,minHeight:34}}>{[0.25,0.5,1,2,4].map(value=><option key={value} value={value}>{value}×</option>)}</select></label>
        </div>
      </section>
      <section className="panel" style={{padding:18,display:'flex',flexDirection:'column',minHeight:330}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginBottom:12}}><div style={{display:'flex',alignItems:'center',gap:8}}><Code2 size={16} color="hsl(var(--primary))"/><div><div className="eyebrow">Pseudocode</div><strong style={{fontSize:14}}>Follow the instruction</strong></div></div><button className="btn ghost" type="button" aria-expanded={showExplanation} data-testid="button-toggle-explanation" onClick={()=>setShowExplanation(value=>!value)} style={{fontSize:10,padding:'0 7px',minHeight:30}}>{showExplanation?'Hide':'Show'} explanation <ChevronDown size={13} style={{transform:showExplanation?'rotate(180deg)':'none'}}/></button></div>
        <div style={{background:'hsl(var(--background))',borderRadius:10,padding:8,flex:1}}>{(mode==='sort'?pseudocode[sort]:searchPseudocode[search]).map((line,i)=><div className={`code-line ${activeLine===i?'current':''}`} key={i}><span style={{opacity:.45,marginRight:12}}>{String(i+1).padStart(2,'0')}</span>{line}</div>)}</div>
        <div style={{padding:'14px 4px 0'}}>{showExplanation&&<><span className="eyebrow">What’s happening</span><p style={{fontSize:12,lineHeight:1.55,minHeight:37,margin:'6px 0 11px'}} data-testid="text-explanation">{frame?.explanation??'Set up the array, then take the first step.'}</p></>}
          <div style={{display:'flex',gap:16,borderTop:'1px solid hsl(var(--border))',paddingTop:11,fontSize:11}}><span><b className="mono">{mode==='sort'?sortFrame?.comparisons??0:searchFrame?.comparisons??0}</b> comparisons</span>{mode==='sort'&&<span><b className="mono">{sortFrame?.moves??0}</b> moves</span>}<span style={{marginLeft:'auto',color:'hsl(var(--primary))'}}>{frame?.operation??'Ready'}</span></div></div>
        <AlgorithmReference id={mode==='sort'?sort:search}/>
      </section>
    </div>
    <style>{`@media(max-width:850px){.visualizer-grid{grid-template-columns:1fr!important}.controls-grid{grid-template-columns:1fr 1fr!important}} @media(max-width:520px){.controls-grid{grid-template-columns:1fr!important}}`}</style>
  </div>;
}
type Edge=[number,number,number];
const graphPoints=[{x:90,y:75},{x:215,y:42},{x:335,y:85},{x:350,y:220},{x:210,y:245},{x:75,y:205},{x:220,y:143}];
const graphEdges:Edge[]=[[0,1,4],[0,5,2],[0,6,5],[1,2,3],[1,6,2],[2,3,5],[2,6,1],[3,4,2],[3,6,4],[4,5,3],[4,6,2],[5,6,1]];
const graphPseudocode:Record<string,string[]> = {
  bfs:['initialize queue with start','mark start discovered','dequeue and visit next node','inspect an undiscovered neighbor','mark neighbor and enqueue it'],
  dfs:['initialize traversal at start','mark current node discovered','visit the current node','follow an unvisited neighbor','backtrack when a branch ends'],
  dijkstra:['set start distance to zero','mark all nodes unsettled','choose unsettled node with minimum distance','inspect each weighted edge','relax edge and record predecessor'],
};
function GraphsPage() {
  const [location,setLocation]=useLocation();
  const params=new URLSearchParams(window.location.search);
  const [algo,setAlgo]=useState(params.get('algo')||'bfs');const [start,setStart]=useState('A');const [destination,setDestination]=useState('G');const [step,setStep]=useState(0);const [playing,setPlaying]=useState(false);
  useEffect(()=>{const requested=new URLSearchParams(window.location.search).get('algo');setAlgo(requested==='bfs'||requested==='dfs'||requested==='dijkstra'?requested:'bfs');},[location]);
  const graph:GraphDefinition=useMemo(()=>({nodes:['A','B','C','D','E','F','G'],edges:graphEdges.map(([a,b,weight])=>({from:String.fromCharCode(65+a),to:String.fromCharCode(65+b),weight}))}),[]);
  const run=useMemo(()=>algo==='bfs'?buildBfsTrace(graph,start):algo==='dfs'?buildDfsTrace(graph,start):buildDijkstraTrace(graph,start,destination),[algo,graph,start,destination]);
  useActivity(algo);
  useEffect(()=>{setStep(0);setPlaying(false);},[run]);
  useEffect(()=>{if(!playing)return;const id=window.setInterval(()=>setStep(s=>{if(s>=run.length-1){setPlaying(false);return s;}return s+1;}),800);return()=>clearInterval(id);},[playing,run.length]);
  const frame=run[Math.min(step,run.length-1)];const title=algo==='bfs'?'Breadth-first search':algo==='dfs'?'Depth-first search':'Dijkstra’s algorithm';
  return <div>
    <PageTitle kicker="Interactive lab / graphs" title="Follow the connections" description="Explore a small weighted graph. Choose a traversal, pick a starting node, and watch the frontier change in real time."/>
    <div className="toolbar panel" style={{padding:15,display:'flex',gap:12,alignItems:'end',flexWrap:'wrap',marginBottom:16}}>
      <label style={{minWidth:190}}><span className="eyebrow" style={{display:'block',marginBottom:6}}>Algorithm</span><select className="field" value={algo} data-testid="select-graph-algorithm" onChange={e=>{setAlgo(e.target.value);setLocation(`/graphs?algo=${e.target.value}`);}}><option value="bfs">Breadth-first search</option><option value="dfs">Depth-first search</option><option value="dijkstra">Dijkstra’s algorithm</option></select></label>
      <label style={{minWidth:140}}><span className="eyebrow" style={{display:'block',marginBottom:6}}>Start node</span><select className="field" value={start} data-testid="select-graph-start" onChange={e=>setStart(e.target.value)}>{graph.nodes.map(node=><option key={node} value={node}>Node {node}</option>)}</select></label>
      {algo==='dijkstra'&&<label style={{minWidth:140}}><span className="eyebrow" style={{display:'block',marginBottom:6}}>Destination</span><select className="field" value={destination} data-testid="select-graph-destination" onChange={e=>setDestination(e.target.value)}>{graph.nodes.map(node=><option key={node} value={node}>Node {node}</option>)}</select></label>}
      <div style={{display:'flex',gap:7,marginLeft:'auto'}}><button className="btn" data-testid="button-graph-reset" onClick={()=>{setStep(0);setPlaying(false);}}><RotateCcw size={14}/> Reset</button><button className="btn primary" data-testid="button-graph-step" onClick={()=>step>=run.length-1?setStep(0):setStep(step+1)}>{step>=run.length-1?'Replay':'Next step'} <ArrowRight size={14}/></button><button className="btn" data-testid="button-graph-play" onClick={()=>step>=run.length-1?setStep(0):setPlaying(!playing)}>{playing?'Pause':<><Play size={13} fill="currentColor"/> Play</>}</button></div>
    </div>
    <div className="graph-grid" style={{display:'grid',gridTemplateColumns:'minmax(0,1.5fr) minmax(260px,.7fr)',gap:16}}>
      <section className="panel" style={{padding:18}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><div><div className="eyebrow">{title}</div><h2 className="display" style={{fontSize:22,margin:'5px 0'}}>Undirected weighted graph</h2></div><span className="tag mono">{step+1} / {run.length}</span></div>
        <svg viewBox="0 0 430 290" role="img" aria-label="Interactive graph visualization" style={{width:'100%',height:'auto',maxHeight:390,marginTop:10}}>
          {graphEdges.map(([a,b,w])=>{const from=String.fromCharCode(65+a),to=String.fromCharCode(65+b);const p=graphPoints[a],q=graphPoints[b];const edgeActive=frame?.activeEdge?.[0]===from&&frame.activeEdge[1]===to||frame?.activeEdge?.[0]===to&&frame.activeEdge[1]===from;const pathEdge=frame?.shortestPath.some((node,index)=>index<frame.shortestPath.length-1&&((node===from&&frame.shortestPath[index+1]===to)||(node===to&&frame.shortestPath[index+1]===from)));return <g key={`${a}-${b}`}><line x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={`graph-edge ${edgeActive||pathEdge?'active':''}`}/><text x={(p.x+q.x)/2} y={(p.y+q.y)/2-7} textAnchor="middle" fontSize="11" fill="hsl(var(--muted-foreground))" fontFamily="var(--app-font-mono)">{w}</text></g>;})}
          {graphPoints.map((p,i)=>{const node=String.fromCharCode(65+i);const visited=frame?.visited.includes(node),current=frame?.current===node;return <g key={node}><circle cx={p.x} cy={p.y} r="23" className={`graph-node ${visited?'visited':''} ${current?'current':''}`}/><text x={p.x} y={p.y+5} textAnchor="middle" fill={visited||current?'hsl(var(--primary-foreground))':'hsl(var(--foreground))'} fontWeight="700" fontSize="14">{node}</text>{algo==='dijkstra'&&<text x={p.x} y={p.y+38} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="var(--app-font-mono)">{frame?.distances[node]??'∞'}{frame?.predecessors[node]?` ←${frame.predecessors[node]}`:''}</text>}</g>;})}
        </svg>
        <div style={{display:'flex',gap:15,flexWrap:'wrap',fontSize:11,color:'hsl(var(--muted-foreground))'}}><span><i style={{display:'inline-block',width:8,height:8,borderRadius:'50%',background:'hsl(var(--primary))',marginRight:5}}/>Visited</span><span><i style={{display:'inline-block',width:8,height:8,borderRadius:'50%',background:'hsl(var(--accent))',marginRight:5}}/>Current</span><span><i style={{display:'inline-block',width:8,height:8,borderRadius:'50%',background:'hsl(var(--border))',marginRight:5}}/>Unexplored</span></div>
      </section>
      <section className="panel" style={{padding:20}}>
        <div className="eyebrow">Traversal log</div><h3 className="display" style={{fontSize:22,margin:'6px 0 14px'}}>One node at a time</h3>
        <p style={{fontSize:13,lineHeight:1.65,color:'hsl(var(--muted-foreground))'}}>{algo==='bfs'?'BFS uses a queue, so it visits every neighbor before going farther away.':algo==='dfs'?'DFS follows a branch as far as it can, then returns to explore another path.':'Dijkstra chooses the unsettled node with the smallest known distance, then relaxes its edges. This implementation scans the remaining vertices for the next node.'}</p>
        <div aria-label={`${title} pseudocode`} style={{display:'grid',gap:3,margin:'13px 0'}}>{graphPseudocode[algo].map((line,index)=><div key={line} className={`code-line ${frame?.line===index?'current':''}`}><span style={{display:'inline-block',width:22,opacity:.55}}>{index+1}</span>{line}</div>)}</div>
        <span className="tag mono" style={{marginBottom:2}}>Time · {algo==='dijkstra'?'O(V² + E)':'O(V + E)'}</span>
        <div style={{borderTop:'1px solid hsl(var(--border))',paddingTop:13,marginTop:16}}><div className="eyebrow" style={{marginBottom:9}}>Traversal order</div><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{frame?.traversalOrder.map((v,i)=><span className="tag mono" key={`${v}-${i}`} data-testid={`text-visited-${v}-${i}`}>{v}</span>)}{!frame?.traversalOrder.length&&<span style={{fontSize:12,color:'hsl(var(--muted-foreground))'}}>The first node is ready to visit.</span>}</div></div>
        <div style={{borderTop:'1px solid hsl(var(--border))',paddingTop:13,marginTop:16}}><div className="eyebrow" style={{marginBottom:9}}>Frontier</div><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{(frame?.frontier??[]).map((v,i)=><span key={`${v}-${i}`} className="tag" style={{background:'hsl(var(--accent)/.15)',color:'hsl(var(--accent))'}}>{v}</span>)}{!frame?.frontier.length&&<span style={{fontSize:12,color:'hsl(var(--muted-foreground))'}}>No queued nodes.</span>}</div></div>
        {algo==='dijkstra'&&<div style={{borderTop:'1px solid hsl(var(--border))',paddingTop:13,marginTop:16}}><div className="eyebrow" style={{marginBottom:7}}>Shortest path · {start} → {destination}</div><div className="mono" style={{fontSize:13,color:'hsl(var(--primary))'}}>{frame?.shortestPath.length?frame.shortestPath.join(' → '):frame?.done?'No path to this destination.':'Path is being explored'}</div></div>}
        <div style={{background:'hsl(var(--background))',padding:13,borderRadius:10,marginTop:19,fontSize:12,lineHeight:1.6}}><b>{frame?.operation}</b><br/>{frame?.explanation}</div>
        <AlgorithmReference id={algo}/>
      </section>
    </div>
    <style>{`@media(max-width:820px){.graph-grid{grid-template-columns:1fr!important}}`}</style>
  </div>;
}
function StructuresPage() {
  const [location,setLocation]=useLocation();
  const params=new URLSearchParams(window.location.search);const requestedType=params.get('type')??'stack';const [type,setType]=useState(['stack','queue','linked-list','bst'].includes(requestedType)?requestedType:'stack');const [items,setItems]=useState<number[]>([18,42,27]);const [root,setRoot]=useState<BSTNode|null>(()=>createBST([42,25,67,14,33,58,79]));const [value,setValue]=useState('');const [position,setPosition]=useState('');const [message,setMessage]=useState('');
  useActivity(type);
  useEffect(()=>{const requested=new URLSearchParams(window.location.search).get('type');if(['stack','queue','linked-list','bst'].includes(requested??''))setType(requested!);},[location]);
  useEffect(()=>{setItems(type==='bst'?[]:[18,42,27]);setRoot(type==='bst'?createBST([42,25,67,14,33,58,79]):null);setMessage('');setValue('');setPosition('');},[type]);
  const numeric=Number(value);
  const validValue=value.trim()!==''&&Number.isSafeInteger(numeric);
  const structureCount=type==='bst'?traverseBST(root,'inorder').length:items.length;
  const add=()=>{if(!validValue){setMessage('Enter a whole number first.');return;}if(type==='bst'){const result=insertBST(root,numeric);setRoot(result.root);setMessage(result.inserted?`${numeric} inserted in its ordered position.`:`${numeric} is already in the tree; duplicate values are ignored.`);}else{setItems(prev=>[...prev,numeric]);setMessage(type==='linked-list'?`${numeric} inserted at the end of the list.`:`${numeric} added to the ${type}.`);}setValue('');};
  const remove=()=>{if(!items.length){setMessage(`The ${type} is empty.`);return;}const removed=type==='queue'?items[0]:items[items.length-1];setItems(prev=>type==='queue'?prev.slice(1):prev.slice(0,-1));setMessage(`${removed} removed from the ${type}.`);};
  const title=type==='linked-list'?'Singly linked list':type==='bst'?'Binary search tree':type.charAt(0).toUpperCase()+type.slice(1);
  const clear=()=>{if(type==='bst')setRoot(null);else setItems([]);setMessage(`${title} cleared.`);};
  const resetExample=()=>{if(type==='bst')setRoot(createBST([42,25,67,14,33,58,79]));else setItems([18,42,27]);setMessage('Structure restored to its starting state.');};
  const peek=()=>{const item=type==='queue'?items[0]:items.at(-1);setMessage(item===undefined?`The ${type} is empty.`:`${type==='queue'?'Front':'Top'} value is ${item}; it remains in the structure.`);};
  const insertBeginning=()=>{if(!validValue){setMessage('Enter a whole number first.');return;}setItems(prev=>[numeric,...prev]);setMessage(`${numeric} inserted at the head of the list.`);setValue('');};
  const insertAtPosition=()=>{const index=Number(position);if(!validValue){setMessage('Enter a whole number to insert.');return;}if(position.trim()===''||!Number.isInteger(index)||index<0||index>items.length){setMessage(`Choose a position from 0 to ${items.length}.`);return;}setItems(prev=>[...prev.slice(0,index),numeric,...prev.slice(index)]);setMessage(`${numeric} inserted at position ${index}.`);setValue('');};
  const deleteAtPosition=()=>{const index=Number(position);if(position.trim()===''||!Number.isInteger(index)||index<0||index>=items.length){setMessage(`Choose an existing position from 0 to ${items.length-1}.`);return;}const removed=items[index];setItems(prev=>prev.filter((_,i)=>i!==index));setMessage(`Removed ${removed} from position ${index}.`);};
  const deleteByValue=()=>{if(!validValue){setMessage('Enter a whole number to delete.');return;}const index=items.indexOf(numeric);if(index<0){setMessage(`${numeric} is not in the list.`);return;}setItems(prev=>prev.filter((_,i)=>i!==index));setMessage(`Removed the first ${numeric} from the list.`);setValue('');};
  const searchValue=()=>{if(!validValue){setMessage('Enter a whole number to search for.');return;}if(type==='bst')setMessage(searchBST(root,numeric)?`${numeric} is in the tree.`:`${numeric} is not in the tree.`);else{const index=items.indexOf(numeric);setMessage(index<0?`${numeric} is not in the list.`:`Found ${numeric} at position ${index}.`);}};
  const runTraversal=(order:TraversalOrder)=>setMessage(`${order[0].toUpperCase()+order.slice(1)}: ${traverseBST(root,order).join(' → ')||'the tree is empty'}.`);
  return <div>
    <PageTitle kicker="Interactive lab / structures" title="Choose a container" description="Structures are choices about how values relate—and what becomes easy or expensive. Make a change and see the shape update."/>
    <div className="structure-tabs" style={{display:'flex',gap:7,flexWrap:'wrap',marginBottom:16}}>{[['stack','Stack'],['queue','Queue'],['linked-list','Linked list'],['bst','Binary search tree']].map(([id,name])=><button key={id} className={`btn ${type===id?'primary':''}`} data-testid={`button-structure-${id}`} onClick={()=>{setType(id);setLocation(`/structures?type=${id}`);}}>{name}</button>)}</div>
    <div className="structure-grid" style={{display:'grid',gridTemplateColumns:'minmax(0,1.4fr) minmax(270px,.7fr)',gap:16}}>
      <section className="panel" style={{padding:22,minHeight:350}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><div><div className="eyebrow">Live structure</div><h2 className="display" style={{fontSize:25,margin:'5px 0'}}>{title}</h2></div><span className="tag mono">{structureCount} {structureCount===1?'value':'values'}</span></div>
        {type==='bst'?<TreeView root={root}/>:<div style={{minHeight:230,display:'flex',alignItems:type==='queue'?'center':'end',justifyContent:'center',padding:'30px 10px'}}><div style={{display:'flex',flexDirection:type==='stack'?'column-reverse':'row',gap:8,alignItems:'center',maxWidth:'100%',overflowX:'auto'}}>{items.map((v,i)=><div key={`${v}-${i}`} className="fade-up" style={{width:type==='stack'?170:74,height:type==='stack'?49:62,flex:'0 0 auto',border:`1px solid ${i===(type==='queue'?0:items.length-1)?'hsl(var(--primary))':'hsl(var(--border))'}`,borderRadius:10,background:i===(type==='queue'?0:items.length-1)?'hsl(var(--primary)/.11)':'hsl(var(--background))',display:'flex',justifyContent:'center',alignItems:'center',fontFamily:'var(--app-font-mono)',fontWeight:700,position:'relative'}}>{v}{type==='linked-list'&&i<items.length-1&&<ArrowRight size={16} style={{position:'absolute',right:-22,color:'hsl(var(--primary))'}}/>}</div>)}</div></div>}
        <div style={{display:'flex',justifyContent:'space-between',fontSize:10,color:'hsl(var(--muted-foreground))',fontFamily:'var(--app-font-mono)'}}>{type==='stack'?<><span>BASE</span><span>TOP</span></>:type==='queue'?<><span>FRONT</span><span>BACK</span></>:type==='linked-list'?<><span>HEAD</span><span>NULL</span></>:<><span>ROOT</span><span>ORDERED BY VALUE</span></>}</div>
      </section>
      <section className="panel" style={{padding:20}}>
        <div className="eyebrow">Try an operation</div><h3 className="display" style={{fontSize:23,margin:'6px 0 8px'}}>Change the structure</h3><p style={{fontSize:12,color:'hsl(var(--muted-foreground))',lineHeight:1.6}}>Operations are applied directly to this local example. Start over any time.</p>
        <label style={{display:'block',margin:'18px 0 11px'}}><span className="eyebrow" style={{display:'block',marginBottom:6}}>Value</span><input className="field mono" type="number" value={value} data-testid="input-structure-value" onChange={e=>setValue(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()} placeholder="e.g. 36"/></label>
        {type==='linked-list'&&<label style={{display:'block',marginBottom:10}}><span className="eyebrow" style={{display:'block',marginBottom:6}}>Position · zero based</span><input className="field mono" type="number" min="0" value={position} data-testid="input-list-position" onChange={e=>setPosition(e.target.value)} placeholder={`0 to ${items.length}`}/></label>}
        {type==='bst'?<div style={{display:'flex',gap:7,flexWrap:'wrap'}}><button className="btn primary" data-testid="button-structure-add" onClick={add}><Plus size={14}/> Insert</button><button className="btn" data-testid="button-bst-search" onClick={searchValue}>Search value</button><button className="btn" data-testid="button-bst-delete" onClick={()=>{if(!validValue){setMessage('Enter a whole number to delete.');return;}const result=deleteBST(root,numeric);setRoot(result.root);setMessage(result.deleted?`${numeric} deleted while preserving tree order.`:`${numeric} is not in the tree.`);setValue('');}}>Delete value</button><button className="btn" data-testid="button-bst-inorder" onClick={()=>runTraversal('inorder')}>Inorder</button><button className="btn" data-testid="button-bst-preorder" onClick={()=>runTraversal('preorder')}>Preorder</button><button className="btn" data-testid="button-bst-postorder" onClick={()=>runTraversal('postorder')}>Postorder</button><button className="btn" data-testid="button-structure-clear" onClick={clear}>Clear</button></div>:type==='linked-list'?<div style={{display:'flex',gap:7,flexWrap:'wrap'}}><button className="btn primary" data-testid="button-list-insert-beginning" onClick={insertBeginning}>Insert beginning</button><button className="btn" data-testid="button-list-insert-end" onClick={add}>Insert end</button><button className="btn" data-testid="button-list-insert-position" onClick={insertAtPosition}>Insert at position</button><button className="btn" data-testid="button-list-delete-value" onClick={deleteByValue}>Delete value</button><button className="btn" data-testid="button-list-delete-position" onClick={deleteAtPosition}>Delete position</button><button className="btn" data-testid="button-list-search" onClick={searchValue}>Search</button><button className="btn" data-testid="button-structure-clear" onClick={clear}>Clear</button></div>:<div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="btn primary" data-testid="button-structure-add" onClick={add}><Plus size={14}/>{type==='queue'?'Enqueue':'Push'}</button><button className="btn" data-testid="button-structure-remove" onClick={remove}>{type==='queue'?'Dequeue':'Pop'}</button><button className="btn" data-testid="button-structure-peek" onClick={peek}>{type==='queue'?'Front':'Peek'}</button><button className="btn" data-testid="button-structure-clear" onClick={clear}>Clear</button></div>}
        <button className="btn ghost" style={{marginTop:9,paddingLeft:0}} data-testid="button-structure-reset" onClick={resetExample}>Reset example</button>
        <div aria-live="polite" style={{minHeight:38,fontSize:12,color:'hsl(var(--primary))',marginTop:9}}>{message}</div>
        <div style={{borderTop:'1px solid hsl(var(--border))',paddingTop:13,marginTop:9}}><div className="eyebrow">Core idea</div><p style={{fontSize:12,lineHeight:1.6,marginBottom:0}}>{type==='stack'?'Last in, first out. The most recently pushed value is the first one popped.':type==='queue'?'First in, first out. Values leave in the same order they arrived.':type==='linked-list'?'Each node stores a value and a reference to the next node; following links is sequential.': 'For each node, smaller values belong on the left and larger values belong on the right. Duplicate insertions are ignored.'}</p></div>
      </section>
    </div><style>{`@media(max-width:820px){.structure-grid{grid-template-columns:1fr!important}}`}</style>
  </div>;
}
function TreeView({root}:{root:BSTNode|null}) {
  const layout=useMemo(()=>{
    const positioned:Array<{node:BSTNode;x:number;y:number}>=[];const coordinates=new Map<BSTNode,{x:number;y:number}>();let index=0;let maxDepth=0;
    const count=traverseBST(root,'inorder').length;
    const position=(node:BSTNode|null,depth:number):void=>{
      if(!node)return;
      maxDepth=Math.max(maxDepth,depth);
      position(node.left,depth+1);
      const point={x:34+(index++/Math.max(1,count-1))*432,y:34+depth*58};
      positioned.push({node,...point});coordinates.set(node,point);
      position(node.right,depth+1);
    };
    position(root,0);
    const edges:Array<{from:{x:number;y:number};to:{x:number;y:number}}>=[];const connect=(node:BSTNode|null):void=>{if(!node)return;const from=coordinates.get(node)!;for(const child of [node.left,node.right])if(child){edges.push({from,to:coordinates.get(child)!});connect(child);}};
    connect(root);
    const height=Math.max(230,70+maxDepth*58);
    return {positioned,edges,height};
  },[root]);
  return <svg viewBox={`0 0 500 ${layout.height}`} style={{width:'100%',height:230,overflow:'auto'}} aria-label="Binary search tree diagram" role="img">
    {layout.edges.map((edge,index)=><line key={index} x1={edge.from.x} y1={edge.from.y} x2={edge.to.x} y2={edge.to.y} stroke="hsl(var(--border))" strokeWidth="2"/>)}
    {layout.positioned.map(({node,x,y})=><g key={node.value}><circle cx={x} cy={y} r="21" fill="hsl(var(--primary)/.15)" stroke="hsl(var(--primary))" strokeWidth="2"/><text x={x} y={y+4} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="12" fontFamily="var(--app-font-mono)" fontWeight="700">{node.value}</text></g>)}
    {!root&&<text x="250" y="120" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="13">Empty tree</text>}
  </svg>;
}
function LibraryPage() {
  const [search,setSearch]=useState('');const [kind,setKind]=useState('All');const [level,setLevel]=useState('All');const [bookmarks,setBookmarks]=useStored<string[]>('av-bookmarks',[]);
  const filtered=topics.filter(t=>(kind==='All'||t.kind===kind)&&(level==='All'||t.level===level)&&`${t.title} ${t.description}`.toLowerCase().includes(search.toLowerCase()));
  const toggle=(id:string)=>setBookmarks(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
  return <div><PageTitle kicker="The collection" title="Topic library" description="Find a concept, pick a path, and move at your own pace. Every topic opens a hands-on workshop." action={<span className="tag">{topics.length} guided topics</span>}/>
    <div className="panel" style={{padding:14,display:'grid',gridTemplateColumns:'minmax(180px,1fr) auto auto',gap:9,marginBottom:18}}>
      <div style={{position:'relative'}}><Search size={16} style={{position:'absolute',left:12,top:12,color:'hsl(var(--muted-foreground))'}}/><input className="field" style={{paddingLeft:36}} placeholder="Search topics or concepts…" value={search} data-testid="input-library-search" onChange={e=>setSearch(e.target.value)}/></div>
      <select className="field" style={{width:140}} value={kind} data-testid="select-library-category" onChange={e=>setKind(e.target.value)}><option>All</option>{['Sorting','Search','Graphs','Structures'].map(x=><option key={x}>{x}</option>)}</select>
      <select className="field" style={{width:155}} value={level} data-testid="select-library-level" onChange={e=>setLevel(e.target.value)}><option>All</option>{['Beginner','Intermediate','Advanced'].map(x=><option key={x}>{x}</option>)}</select>
    </div>
    {filtered.length?<div className="library-grid" style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:14}}>{filtered.map(t=><TopicCard key={t.id} topic={t} bookmark bookmarked={bookmarks.includes(t.id)} onBookmark={()=>toggle(t.id)}/>)}</div>:<div className="panel" style={{padding:48,textAlign:'center'}}><ListFilter size={25} color="hsl(var(--muted-foreground))"/><h3 className="display">Nothing in this slice</h3><p style={{color:'hsl(var(--muted-foreground))',fontSize:13}}>Try another search or clear a filter.</p><button className="btn" onClick={()=>{setSearch('');setKind('All');setLevel('All');}}>Clear filters</button></div>}
    <style>{`@media(max-width:900px){.library-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}} @media(max-width:620px){.library-grid{grid-template-columns:1fr!important}.panel[style*="grid-template-columns"]{grid-template-columns:1fr!important}.panel[style*="grid-template-columns"] select{width:100%!important}}`}</style>
  </div>;
}
const lessonData:Record<string,{title:string;intro:string;steps:string[];question:string;choices:string[];answer:number;why:string;topic:string}> = {
 bubble:{title:'Bubble sort',intro:'Bubble sort repeatedly looks at neighbors. If they’re out of order, it swaps them. After each pass, the largest unsorted value has drifted to the end.',steps:['Start at the left edge of the unsorted region.','Compare two neighboring values.','Swap them only when they are in the wrong order.','Move right; the sorted suffix grows after a full pass.'],question:'After one complete left-to-right pass in ascending order, what can you say?',choices:['The smallest value is at index 0.','The largest value is at the end.','Every value is sorted.'],answer:1,why:'Each adjacent comparison moves the larger value rightward, so the maximum reaches the final position.',topic:'bubble'},
 binary:{title:'Binary search',intro:'Binary search works only when values are ordered. Each comparison tells us which half can be discarded, shrinking the remaining search space dramatically.',steps:['Set low and high to the search interval.','Inspect the middle value.','If it is too small, move low past the middle.','If it is too large, move high before the middle.'],question:'What must be true before binary search can be used correctly?',choices:['The array must contain unique values.','The array must be sorted.','The target must be near the center.'],answer:1,why:'The direction of each comparison only tells us which half to discard when the array is sorted.',topic:'binary'},
 bfs:{title:'Breadth-first search',intro:'Breadth-first search explores the graph in waves. A queue holds discovered nodes that still need to be visited, preserving their discovery order.',steps:['Add the start node to a queue.','Remove the front node and visit it.','Enqueue its unvisited neighbors.','Repeat until the queue is empty.'],question:'Which structure naturally supports BFS’s visit order?',choices:['A stack','A queue','A max heap'],answer:1,why:'A queue is first-in, first-out, so nodes discovered earlier are explored first.',topic:'bfs'},
 dfs:{title:'Depth-first search',intro:'Depth-first search follows one branch until it cannot continue, then backtracks. A stack—explicit or supplied by recursion—keeps track of where to return.',steps:['Mark the start as discovered.','Choose an undiscovered neighbor.','Continue deeper from that neighbor.','Backtrack when no undiscovered neighbor remains.'],question:'What does DFS do when a branch has no undiscovered neighbors?',choices:['Backtracks to an earlier node.','Restarts at the same node forever.','Sorts the neighbors by weight.'],answer:0,why:'Backtracking returns to the most recent node with another unexplored branch.',topic:'dfs'},
 stack:{title:'Stacks',intro:'A stack gives access to its newest item first. That simple last-in, first-out rule is useful for nested work, undo history, and function calls.',steps:['Push puts a value on top.','Peek reads the top without removing it.','Pop removes the top value.','The newest value is always the next one out.'],question:'A stack receives A, then B. What does the next pop return?',choices:['A','B','Either one'],answer:1,why:'B was the last value pushed, so it sits at the top and is popped first.',topic:'stack'},
 dijkstra:{title:'Dijkstra’s algorithm',intro:'Dijkstra’s algorithm maintains the best known distance to every node. It repeatedly settles the unsettled node with the smallest distance and relaxes its outgoing edges.',steps:['Give the start distance 0; others are infinity.','Choose the unsettled node with the smallest distance.','Check whether each neighbor gets a shorter route through it.','Settle the node; repeat.'],question:'For which edge weights does standard Dijkstra’s algorithm work?',choices:['Non-negative weights','Any negative weights','Only weights of 1'],answer:0,why:'With non-negative weights, a settled shortest distance can never later be improved through another path.',topic:'dijkstra'},
 merge:{title:'Merge sort',intro:'Merge sort divides a sequence until the pieces are small, then combines them in sorted order. Its regular splitting gives it reliable performance.',steps:['Split the array into two halves.','Keep splitting until each part has one item.','Compare the front of each sorted half.','Append the smaller front and continue.'],question:'What is the key operation during the combine phase?',choices:['Random pivot partitioning','Merging sorted halves','Repeatedly selecting the maximum'],answer:1,why:'The merge step compares the fronts of two sorted halves to build one sorted result.',topic:'merge'},
 quick:{title:'Quick sort',intro:'Quick sort chooses a pivot and partitions values around it. Smaller values go to one side, larger values to the other, and the process repeats on each side.',steps:['Choose a pivot from the current segment.','Partition values on either side of the pivot.','The pivot reaches its final sorted position.','Repeat for the left and right segments.'],question:'What does partitioning establish about the pivot?',choices:['It is in its final sorted position.','It is the smallest item in the full array.','The entire array is sorted.'],answer:0,why:'After partitioning, items are on the appropriate side of the pivot; that pivot no longer needs to move.',topic:'quick'},
 selection:{title:'Selection sort',intro:'Selection sort divides the array into a sorted prefix and unsorted suffix. Each round finds the smallest remaining value and swaps it into the next position.',steps:['Start at the first unsorted position.','Scan the remaining suffix for its minimum.','Swap that minimum into the boundary position.','Move the boundary one position right.'],question:'How does selection sort choose the next value for the prefix?',choices:['It finds the minimum in the unsorted suffix.','It takes the final array value.','It randomly chooses a neighbor.'],answer:0,why:'Selection sort scans the remaining suffix and selects its minimum for the next sorted position.',topic:'selection'},
 insertion:{title:'Insertion sort',intro:'Insertion sort grows a sorted region from left to right. For each new item, it shifts larger values aside until the item fits.',steps:['Treat the first item as a sorted prefix.','Take the next item as the key.','Shift larger prefix values one position right.','Place the key into the gap.'],question:'What happens to prefix values larger than the key?',choices:['They are deleted.','They shift right to make room.','They move to the end.'],answer:1,why:'Shifting larger values creates a gap where the key can be inserted without disturbing the order.',topic:'insertion'},
 heap:{title:'Heap sort',intro:'Heap sort uses a binary heap to keep an extremum at the root. By swapping that root to the boundary and restoring the heap, it sorts in place.',steps:['Build a heap from the array.','Swap the root with the last unsorted item.','Shrink the heap boundary.','Sift the new root to restore the heap.'],question:'What is moved to the sorted boundary each round in ascending heap sort?',choices:['The heap root (maximum)','The leftmost leaf','A random node'],answer:0,why:'A max heap places the largest remaining value at its root, ready to move to the end.',topic:'heap'},
 linear:{title:'Linear search',intro:'Linear search checks values one by one. It makes no assumption about order and stops as soon as it finds the target—or reaches the end.',steps:['Begin at the first item.','Compare it with the target.','Move to the next item if it differs.','Stop on a match or after the final item.'],question:'What is the worst-case number of checks for n values?',choices:['1','log₂ n','n'],answer:2,why:'The target may be last—or absent—so every one of the n values may need checking.',topic:'linear'},
 'linked-list':{title:'Linked lists',intro:'A linked list stores each value in a node with a reference to the next node. Unlike an array, neighboring nodes need not be adjacent in memory.',steps:['Start at the head reference.','Read the current node’s value.','Follow its next reference.','Stop at the target or when next is null.'],question:'How do you reach the fifth node in a singly linked list?',choices:['Jump directly by index.','Follow next links from the head.','Read an array offset.'],answer:1,why:'A singly linked list is traversed sequentially by following each node’s next reference.',topic:'linked-list'},
 bst:{title:'Binary search trees',intro:'A binary search tree arranges values so left descendants are smaller and right descendants are larger. Searching follows one branch at a time.',steps:['Compare the target with the current node.','Go left if the target is smaller.','Go right if the target is larger.','Stop when matched or when the branch ends.'],question:'For a balanced BST, where does a smaller value belong?',choices:['In the left subtree','In the right subtree','At the root only'],answer:0,why:'BST ordering places smaller keys in the left subtree and larger keys in the right subtree.',topic:'bst'},
 algorithms:{title:'What is an algorithm?',intro:'An algorithm is a finite, ordered set of instructions that transforms input into a result. It is precise enough that the same rules can be followed consistently.',steps:['Identify the input and desired output.','Break the work into small decisions.','Specify what happens for every case.','Stop when the result is complete.'],question:'What makes a procedure an algorithm?',choices:['It has clear steps and a defined result.','It always uses a computer.','It must be the fastest possible method.'],answer:0,why:'An algorithm is a precise procedure; it does not have to run on a computer or be the fastest choice.',topic:'algorithms'},
 'data-structures':{title:'Data structures fundamentals',intro:'A data structure organizes values so common operations are practical. Choosing one affects how information is stored, accessed, and changed.',steps:['Name the operations your task needs.','Choose a structure that supports them.','Track the relationships between values.','Compare the cost of operations as data grows.'],question:'Why choose one data structure over another?',choices:['Different structures make different operations convenient.','Every structure has the same performance.','A structure changes the algorithm’s result.'],answer:0,why:'Arrays, lists, stacks, queues, trees, and graphs organize data differently, which changes how operations work.',topic:'data-structures'},
 arrays:{title:'Arrays',intro:'An array stores values in indexed order. Reading a known position is direct, while inserting near the beginning may require shifting later values.',steps:['Choose an index from zero to length minus one.','Read or update that position directly.','For insertion, make space in the sequence.','Keep indexes within the current bounds.'],question:'What is the usual cost of reading a known array index?',choices:['O(1)','O(n)','O(n²)'],answer:0,why:'Array indexing accesses a position directly, so it is constant time in the standard model.',topic:'arrays'},
 queues:{title:'Queues',intro:'A queue processes values in arrival order: new values join the rear and the oldest value leaves from the front.',steps:['Enqueue a value at the rear.','Keep earlier values ahead of newer ones.','Dequeue from the front.','Repeat while the queue is not empty.'],question:'Which value leaves first after A, B, then C are enqueued?',choices:['A','B','C'],answer:0,why:'A queue is first-in, first-out, so the earliest enqueued value leaves first.',topic:'queues'},
 trees:{title:'Trees',intro:'A tree represents hierarchy through parent and child relationships. Rooted trees have one starting node, and each child belongs below its parent.',steps:['Start at the root.','Follow a child relationship.','Use ordering rules when the tree has them.','Stop at a matching node or an empty branch.'],question:'In a rooted tree, where does traversal usually begin?',choices:['At the root','At any leaf','At the last inserted node'],answer:0,why:'The root is the topmost node and the standard starting point for rooted-tree traversal.',topic:'trees'},
 graphs:{title:'Graphs',intro:'A graph models relationships using vertices and edges. Edges may be directed, weighted, or unweighted depending on what the relationships mean.',steps:['Choose a starting vertex.','Track which vertices have been discovered.','Follow edges to neighboring vertices.','Use a queue, stack, or priority rule to choose what comes next.'],question:'What does an edge represent in a graph?',choices:['A relationship between vertices','A sorted array index','A recursion depth only'],answer:0,why:'Edges encode relationships or connections between pairs of vertices.',topic:'graphs'},
 'big-o':{title:'Big O notation',intro:'Big O describes how an algorithm’s resource use grows with input size, ignoring constant factors and lower-order terms. It is a model, not a stopwatch.',steps:['Identify the input-size variable n.','Count the dominant operations as n grows.','Keep the fastest-growing term.','Compare algorithms under similar assumptions.'],question:'What does Big O primarily describe?',choices:['How resource use scales as input grows','The exact runtime in milliseconds','The number of lines in the source code'],answer:0,why:'Big O is about growth with input size; real elapsed time also depends on hardware, data, and implementation.',topic:'big-o'},
 'time-complexity':{title:'Time complexity',intro:'Time complexity counts how an algorithm’s basic operations grow with input size. It helps compare approaches independently of a particular machine’s clock.',steps:['Choose the input-size variable.','Identify the repeated or dominant operations.','Describe their growth as the input expands.','Compare implementations under the same assumptions.'],question:'What does time complexity estimate?',choices:['How operation count scales with input size','Exact seconds on every computer','How many lines of code are used'],answer:0,why:'Time complexity models growth in operations, not a universal wall-clock runtime.',topic:'big-o'},
 'space-complexity':{title:'Space complexity',intro:'Space complexity describes how extra memory use grows with input size. Some algorithms reuse the input; others allocate temporary arrays, stacks, or tables.',steps:['Separate input storage from extra working memory.','Track memory that grows with input size.','Include recursion or auxiliary structures.','State the growth using Big O.'],question:'Which sort typically needs O(n) extra array space?',choices:['Merge sort','Heap sort','Selection sort'],answer:0,why:'A standard merge sort uses auxiliary storage to combine its halves; heap and selection sort can be in-place.',topic:'big-o'},
 sorting:{title:'Sorting fundamentals',intro:'Sorting rearranges values according to an order. Algorithms differ in how they compare, move, and divide the values they need to order.',steps:['Choose ascending or descending order.','Compare values or groups.','Move values to positions justified by those comparisons.','Stop when every position is final.'],question:'What does a correct sort guarantee?',choices:['Every value is in the requested order.','The array contains no duplicates.','The array always has the same length as another array.'],answer:0,why:'Sorting orders the existing values; it does not remove duplicates or change the array length.',topic:'sorting'},
 searching:{title:'Searching',intro:'Searching asks whether a target exists and where it appears. The right strategy depends on whether the input has useful structure, such as sorted order.',steps:['Choose a target value.','Inspect a position or narrow a range.','Use each comparison to decide what to inspect next.','Return a matching index or report that the target is absent.'],question:'Which search can discard half the range after each comparison?',choices:['Linear search','Binary search','Depth-first search'],answer:1,why:'Binary search halves a sorted interval after each comparison; linear search checks positions in sequence.',topic:'searching'},
 'shortest-path':{title:'Shortest paths',intro:'A shortest-path algorithm finds a route with minimum total edge weight. Dijkstra’s algorithm is appropriate when all edge weights are non-negative.',steps:['Set the start distance to zero.','Treat other tentative distances as infinity.','Choose the unsettled node with the smallest distance.','Relax its edges and keep predecessor links.'],question:'What restriction does Dijkstra’s algorithm place on edge weights?',choices:['They must be non-negative.','They must all be identical.','They must be negative.'],answer:0,why:'Negative weights can improve an already settled path, so standard Dijkstra cannot safely use them.',topic:'shortest-path'},
};
const lessonRoutes:Record<string,string> = {
  bubble:'/visualizer?sort=bubble',selection:'/visualizer?sort=selection',insertion:'/visualizer?sort=insertion',
  merge:'/visualizer?sort=merge',quick:'/visualizer?sort=quick',heap:'/visualizer?sort=heap',
  linear:'/visualizer?search=linear',binary:'/visualizer?search=binary',bfs:'/graphs?algo=bfs',dfs:'/graphs?algo=dfs',
  dijkstra:'/graphs?algo=dijkstra','shortest-path':'/graphs?algo=dijkstra',stack:'/structures?type=stack',
  queues:'/structures?type=queue','linked-list':'/structures?type=linked-list',bst:'/structures?type=bst',
  trees:'/structures?type=bst',graphs:'/graphs','data-structures':'/structures',
  arrays:'/visualizer',sorting:'/visualizer',searching:'/visualizer?search=linear',
  'big-o':'/complexity','time-complexity':'/complexity','space-complexity':'/complexity',algorithms:'/library',
};
type SearchEntry={id:string;title:string;kind:string;route:string;description:string};
const searchEntries:SearchEntry[]=[
  ...topics,
  ...Object.entries(lessonData).map(([id,lesson])=>({id:`lesson-${id}`,title:`${lesson.title} lesson`,kind:'Learning',route:`/learn?topic=${id}`,description:lesson.intro})),
  {id:'big-o-reference',title:'Big O complexity analysis',kind:'Complexity',route:'/complexity',description:'Compare constant, logarithmic, linear, n log n, quadratic, and exponential growth.'},
];
function GlobalSearch() {
  const [query,setQuery]=useState('');
  const [open,setOpen]=useState(false);
  const [active,setActive]=useState(0);
  const inputRef=useRef<HTMLInputElement>(null);
  const rootRef=useRef<HTMLDivElement>(null);
  const [,setLocation]=useLocation();
  const results=useMemo(()=>{
    const term=query.trim().toLowerCase();
    const matching=term?searchEntries.filter(entry=>`${entry.title} ${entry.kind} ${entry.description}`.toLowerCase().includes(term)):searchEntries.slice(0,5);
    return matching.slice(0,8);
  },[query]);
  useEffect(()=>{setActive(0);},[query]);
  useEffect(()=>{
    const shortcut=(event:KeyboardEvent)=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();inputRef.current?.focus();setOpen(true);}};
    const outside=(event:MouseEvent)=>{if(!rootRef.current?.contains(event.target as Node))setOpen(false);};
    document.addEventListener('keydown',shortcut);document.addEventListener('mousedown',outside);
    return()=>{document.removeEventListener('keydown',shortcut);document.removeEventListener('mousedown',outside);};
  },[]);
  const select=(entry:SearchEntry)=>{setLocation(entry.route);setQuery('');setOpen(false);inputRef.current?.blur();};
  return <div className="global-search" ref={rootRef}>
    <Search size={15} className="global-search-icon" aria-hidden="true"/>
    <input ref={inputRef} className="global-search-input" type="search" role="combobox" aria-label="Search algorithms and lessons" aria-expanded={open} aria-controls="global-search-results" aria-activedescendant={open&&results[active]?`global-result-${results[active].id}`:undefined} placeholder="Search…" value={query} data-testid="input-global-search" onFocus={()=>setOpen(true)} onChange={event=>{setQuery(event.target.value);setOpen(true);}} onKeyDown={event=>{
      if(event.key==='Escape'){setOpen(false);inputRef.current?.blur();}
      else if(event.key==='ArrowDown'&&results.length){event.preventDefault();setActive(index=>(index+1)%results.length);}
      else if(event.key==='ArrowUp'&&results.length){event.preventDefault();setActive(index=>(index-1+results.length)%results.length);}
      else if(event.key==='Enter'&&results[active]){event.preventDefault();select(results[active]);}
    }}/>
    {query&&<button type="button" className="global-search-clear" aria-label="Clear search" data-testid="button-clear-global-search" onClick={()=>{setQuery('');setOpen(true);inputRef.current?.focus();}}><X size={13}/></button>}
    {!query&&<kbd className="search-shortcut">⌘ K</kbd>}
    {open&&<div className="global-search-results" id="global-search-results" role="listbox" aria-label="Search results">
      {!results.length?<div className="search-empty">No matching algorithms or lessons.</div>:results.map((entry,index)=><button type="button" key={entry.id} id={`global-result-${entry.id}`} role="option" aria-selected={active===index} className={`search-result ${active===index?'selected':''}`} data-testid={`search-result-${entry.id}`} onMouseEnter={()=>setActive(index)} onClick={()=>select(entry)}><span className="search-result-copy"><strong>{entry.title}</strong><small>{entry.description}</small></span><span className="tag">{entry.kind}</span></button>)}
      <div className="search-hint">↑ ↓ to move · Enter to open · Esc to close</div>
    </div>}
  </div>;
}
function LearnPage() {
  const [location,setLocation]=useLocation();
  const [selected,setSelected]=useState(()=>{const id=new URLSearchParams(window.location.search).get('topic')??'bubble';return lessonData[id]?id:'bubble';});const [chosen,setChosen]=useState<number|null>(null);
  const [answers,setAnswers]=useStored<Record<string,{choice:number;correct:boolean}>>('av-quiz-answers',{});
  const [completed,setCompleted]=useStored<string[]>('av-completed',[]);
  const lesson=lessonData[selected];useActivity(selected);
  const answer=(i:number)=>{setChosen(i);const correct=i===lesson.answer;setAnswers(old=>({...old,[selected]:{choice:i,correct}}));if(correct)setCompleted(old=>old.includes(selected)?old:[...old,selected]);};
  useEffect(()=>{const id=new URLSearchParams(window.location.search).get('topic');if(id&&lessonData[id]&&id!==selected)setSelected(id);setChosen(null);},[location]);
  return <div>
    <PageTitle kicker="Short lessons / lasting intuition" title="Learn the shape of it" description="Build a mental model, then check it with a small question. A correct answer is saved as progress on this device." action={<span className="tag"><Check size={12} style={{marginRight:5}}/>{completed.length} lessons understood</span>}/>
    <div className="learn-grid" style={{display:'grid',gridTemplateColumns:'240px minmax(0,1fr)',gap:18,alignItems:'start'}}>
      <aside className="panel" style={{padding:12,position:'sticky',top:88}}><div className="eyebrow" style={{padding:'8px 8px 10px'}}>Choose a lesson</div>{Object.entries(lessonData).map(([id,l])=><button key={id} className="btn ghost" data-testid={`button-lesson-${id}`} onClick={()=>{setSelected(id);setLocation(`/learn?topic=${id}`);}} style={{width:'100%',justifyContent:'space-between',padding:'9px 10px',background:selected===id?'hsl(var(--primary)/.12)':'transparent',color:selected===id?'hsl(var(--primary))':'inherit',borderRadius:8}}><span style={{fontSize:12}}>{l.title}</span>{completed.includes(id)&&<Check size={14}/>}</button>)}</aside>
      <div style={{display:'grid',gap:16}}>
        <article className="panel" style={{padding:'clamp(20px,4vw,34px)'}}><div className="eyebrow">Lesson / {lesson.topic}</div><h2 className="display" style={{fontSize:34,margin:'8px 0 12px'}}>{lesson.title}</h2><p style={{fontSize:14,lineHeight:1.8,color:'hsl(var(--muted-foreground))',maxWidth:720,margin:'0 0 25px'}}>{lesson.intro}</p>
          <div style={{display:'grid',gap:0}}>{lesson.steps.map((s,i)=><div key={s} style={{display:'grid',gridTemplateColumns:'34px 1fr',gap:11,alignItems:'start',padding:'12px 0',borderTop:'1px solid hsl(var(--border))'}}><span className="mono" style={{fontSize:11,color:'hsl(var(--primary))',paddingTop:2}}>0{i+1}</span><span style={{fontSize:13,lineHeight:1.6}}>{s}</span></div>)}</div>
        </article>
        <article className="panel" style={{padding:24}}><div className="eyebrow">Pause & check</div><h3 className="display" style={{fontSize:24,margin:'7px 0 17px'}}>{lesson.question}</h3>
          <div style={{display:'grid',gap:8}}>{lesson.choices.map((choice,i)=>{const selectedAnswer=chosen===i;const showCorrect=chosen!==null&&i===lesson.answer;const showWrong=selectedAnswer&&i!==lesson.answer;return <button key={choice} className="btn" data-testid={`button-quiz-choice-${i}`} onClick={()=>answer(i)} style={{justifyContent:'flex-start',whiteSpace:'normal',height:'auto',minHeight:44,textAlign:'left',borderColor:showCorrect?'hsl(var(--primary))':showWrong?'hsl(var(--destructive))':undefined,background:showCorrect?'hsl(var(--primary)/.1)':showWrong?'hsl(var(--destructive)/.08)':undefined}}><span className="mono" style={{width:22,color:'hsl(var(--muted-foreground))'}}>{String.fromCharCode(65+i)}</span>{choice}{showCorrect&&<Check size={15} style={{marginLeft:'auto',color:'hsl(var(--primary))'}}/>}{showWrong&&<X size={15} style={{marginLeft:'auto',color:'hsl(var(--destructive))'}}/>}</button>;})}</div>
          {chosen!==null&&<div aria-live="polite" data-testid="status-quiz-feedback" style={{marginTop:14,padding:13,borderRadius:9,background:chosen===lesson.answer?'hsl(var(--primary)/.1)':'hsl(var(--accent)/.1)',fontSize:12,lineHeight:1.6}}><b>{chosen===lesson.answer?'That’s it.':'Not quite—keep the model in mind.'}</b> {lesson.why}</div>}
          {answers[selected]&&chosen===null&&<p style={{fontSize:11,color:'hsl(var(--muted-foreground))',marginBottom:0}}>Last attempt saved on this device: {answers[selected].correct?'correct':'another try needed'}.</p>}
        </article>
      </div>
    </div><style>{`@media(max-width:740px){.learn-grid{grid-template-columns:1fr!important}.learn-grid aside{position:static!important;display:flex;overflow:auto;gap:4px}.learn-grid aside .eyebrow{display:none}.learn-grid aside button{width:auto!important;flex:0 0 auto}}`}</style>
  </div>;
}
function ComplexityPage() {
  const [n,setN]=useState(10);
  const curves=[
    {name:'O(1)',color:'hsl(var(--primary))',fn:()=>1,detail:'Constant · work stays the same as input grows.'},
    {name:'O(log n)',color:'hsl(var(--chart-3))',fn:(x:number)=>Math.log2(x+1),detail:'Logarithmic · each step discards a fraction of the remaining work.'},
    {name:'O(n)',color:'hsl(var(--chart-4))',fn:(x:number)=>x,detail:'Linear · work grows in proportion to the input.'},
    {name:'O(n log n)',color:'hsl(var(--accent))',fn:(x:number)=>x*Math.log2(x+1),detail:'Linearithmic · common for efficient comparison sorting.'},
    {name:'O(n²)',color:'hsl(272 37% 61%)',fn:(x:number)=>x*x,detail:'Quadratic · nested passes can compare each pair of positions.'},
    {name:'O(2ⁿ)',color:'hsl(var(--destructive))',fn:(x:number)=>2**x,detail:'Exponential · each added input can roughly double the work.'},
  ];
  const maxLog=Math.log10(Math.max(...curves.map(c=>c.fn(20))));
  return <div><PageTitle kicker="Complexity, made visible" title="How work grows" description="Big O describes how resource use scales as input gets larger. Change n and compare the curves—not just the labels."/>
    <section className="panel" style={{padding:'20px clamp(15px,3vw,30px) 24px'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}><div><div className="eyebrow">Growth comparison</div><h2 className="display" style={{fontSize:23,margin:'5px 0'}}>Same input. Different growth.</h2></div><label style={{display:'flex',alignItems:'center',gap:9,fontSize:12}}>Input size n <input type="range" min="1" max="20" value={n} data-testid="input-complexity-n" aria-label="Input size n" onChange={e=>setN(Number(e.target.value))}/><b className="mono" style={{color:'hsl(var(--primary))'}}>{n}</b></label></div>
      <div className="eyebrow" style={{marginTop:10}}>Log scale · illustrative operation counts · not a runtime guarantee</div>
      <svg viewBox="0 0 760 330" role="img" aria-label="Asymptotic growth chart using a logarithmic vertical scale" style={{width:'100%',marginTop:12,overflow:'visible'}}>
        {[0,1,2,3,4].map(i=>{const y=285-i*62;const exponent=(maxLog*i/4).toFixed(1);return <g key={i}><line x1="48" x2="735" y1={y} y2={y} stroke="hsl(var(--border))" strokeDasharray="3 5"/><text x="38" y={y+4} textAnchor="end" fontSize="10" fill="hsl(var(--muted-foreground))">{i===0?'1':`10^${exponent}`}</text></g>;})}
        <line x1="48" y1="36" x2="48" y2="285" stroke="hsl(var(--border))"/><line x1="48" y1="285" x2="735" y2="285" stroke="hsl(var(--border))"/>
        {[1,5,10,15,20].map(value=>{const x=48+((value-1)/19)*680;return <g key={value}><line x1={x} x2={x} y1="285" y2="290" stroke="hsl(var(--border))"/><text x={x} y="306" textAnchor="middle" fontSize="9" fill="hsl(var(--muted-foreground))">{value}</text></g>;})}
        {curves.map(c=>{const points=Array.from({length:20},(_,i)=>{const x=i+1;const y=Math.log10(Math.max(c.fn(x),1));return `${48+((x-1)/19)*680},${285-(y/maxLog)*230}`;}).join(' ');const currentY=285-(Math.log10(Math.max(c.fn(n),1))/maxLog)*230;return <g key={c.name}><polyline points={points} fill="none" stroke={c.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><circle cx={48+((n-1)/19)*680} cy={currentY} r="5" fill={c.color} stroke="hsl(var(--card))" strokeWidth="2"/></g>;})}
        <text x="390" y="327" textAnchor="middle" fontSize="11" fill="hsl(var(--muted-foreground))" fontFamily="var(--app-font-mono)">INPUT SIZE (n)</text><text x="12" y="160" transform="rotate(-90 12 160)" textAnchor="middle" fontSize="10" fill="hsl(var(--muted-foreground))">LOG₁₀ RELATIVE WORK</text>
      </svg>
      <div className="complexity-legend" style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:8,marginTop:5}}>{curves.map(c=><div key={c.name} style={{fontSize:11}}><div style={{display:'flex',alignItems:'center',gap:6,marginBottom:4}}><i style={{width:9,height:9,borderRadius:3,background:c.color}}/><b className="mono">{c.name}</b></div><span style={{color:'hsl(var(--muted-foreground))',fontSize:10,lineHeight:1.4,display:'block'}}>{c.detail.split(' · ')[0]}</span></div>)}</div>
    </section>
    <section style={{marginTop:26}}><div className="eyebrow">In practice</div><h2 className="display" style={{fontSize:27,margin:'6px 0 15px'}}>Complexity has a context</h2>
      <div className="complexity-cards" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12}}>{[['O(1)','Array index','Read an element at a known array position without scanning earlier values.'],['O(log n)','Binary search','Each comparison cuts a sorted search interval roughly in half.'],['O(n)','Linear search','In the worst case, each value is checked once.'],['O(n log n)','Merge sort','Divide-and-conquer adds a logarithmic number of merge levels.'],['O(n²)','Bubble sort','Nested scans can make roughly n × n comparisons.'],['O(2ⁿ)','Subset search','Trying every subset can double the work with each added item.']].map(([big,name,desc])=><article className="panel" key={name} style={{padding:18}}><div className="eyebrow">{name}</div><h3 className="mono" style={{fontSize:22,color:'hsl(var(--primary))',margin:'9px 0'}}>{big}</h3><p style={{fontSize:12,color:'hsl(var(--muted-foreground))',lineHeight:1.6,margin:0}}>{desc}</p></article>)}</div>
    </section><style>{`@media(max-width:760px){.complexity-legend{grid-template-columns:repeat(2,1fr)!important}.complexity-cards{grid-template-columns:1fr!important}}`}</style>
  </div>;
}
function DashboardPage() {
  const [completed,setCompleted]=useStored<string[]>('av-completed',[]);const [bookmarks,setBookmarks]=useStored<string[]>('av-bookmarks',[]);const [recent,setRecent]=useStored<string[]>('av-recent',[]);const [answers,setAnswers]=useStored<Record<string,{choice:number;correct:boolean}>>('av-quiz-answers',{});
  const bookmarked=bookmarks.map(id=>topics.find(t=>t.id===id)).filter((x):x is Topic=>Boolean(x));
  const recently=recent.map(id=>topics.find(t=>t.id===id)).filter((x):x is Topic=>Boolean(x));
  const completedTopics=completed.map(id=>lessonData[id]).filter(Boolean);
  const unbookmark=(id:string)=>setBookmarks(old=>old.filter(x=>x!==id));
  const clearProgress=()=>{if(!window.confirm('Clear saved lesson answers, bookmarks, and recent topics from this browser?'))return;setCompleted([]);setBookmarks([]);setRecent([]);setAnswers({});};
  const percent=Math.round(completed.filter(id=>Boolean(lessonData[id])).length/Object.keys(lessonData).length*100);
  return <div><PageTitle kicker="Your local workspace" title="Progress, at your pace" description="This page reflects only what you’ve explored and saved in this browser. No account, no made-up streaks." action={<button className="btn" data-testid="button-clear-progress" onClick={clearProgress} disabled={!completed.length&&!bookmarks.length&&!recent.length&&!Object.keys(answers).length}><RotateCcw size={14}/> Clear saved progress</button>}/>
    <div className="dashboard-stats" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:21}}>{[{label:'Lessons understood',value:completed.length,icon:Check},{label:'Topics bookmarked',value:bookmarks.length,icon:Bookmark},{label:'Topics visited',value:recently.length,icon:Clock3}].map(({label,value,icon:Icon})=><div className="panel" key={label} style={{padding:18,display:'flex',alignItems:'center',gap:14}}><span style={{width:40,height:40,borderRadius:12,display:'grid',placeItems:'center',background:'hsl(var(--primary)/.12)',color:'hsl(var(--primary))'}}><Icon size={18}/></span><div><div className="eyebrow">{label}</div><div className="display" style={{fontSize:28,lineHeight:1.2}}>{value}</div></div></div>)}</div>
    <div className="dashboard-content" style={{display:'grid',gridTemplateColumns:'minmax(0,1.3fr) minmax(260px,.7fr)',gap:16}}>
      <section className="panel" style={{padding:21}}><div className="eyebrow">Your learning trail</div><h2 className="display" style={{fontSize:23,margin:'6px 0 13px'}}>Recently opened</h2>{recently.length?<div style={{display:'grid'}}>{recently.map((t,i)=><Link href={t.route} key={`${t.id}-${i}`} style={{textDecoration:'none',color:'inherit',display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,padding:'13px 3px',borderTop:'1px solid hsl(var(--border))'}}><div><div style={{fontSize:13,fontWeight:700}}>{t.title}</div><div style={{fontSize:11,color:'hsl(var(--muted-foreground))',marginTop:3}}>{t.kind} · {t.level}</div></div><ArrowRight size={15} color="hsl(var(--primary))"/></Link>)}</div>:<EmptyBlock title="No recent topics yet" text="Open a workshop or lesson and it’ll appear here." link="/library" label="Browse the library"/>}</section>
      <div style={{display:'grid',gap:16,alignContent:'start'}}>
        <section className="panel" style={{padding:20}}><div className="eyebrow">Lesson progress</div><div style={{display:'flex',alignItems:'end',justifyContent:'space-between',margin:'8px 0 11px'}}><h2 className="display" style={{fontSize:24,margin:0}}>A solid start</h2><span className="mono" style={{color:'hsl(var(--primary))'}}>{percent}%</span></div><div style={{height:7,borderRadius:99,background:'hsl(var(--muted))',overflow:'hidden'}}><div style={{width:`${percent}%`,height:'100%',background:'hsl(var(--primary))',transition:'width .3s'}}/></div><p style={{fontSize:11,color:'hsl(var(--muted-foreground))',lineHeight:1.5,margin:'11px 0 0'}}>{completed.length} of {Object.keys(lessonData).length} lessons marked understood by a correct quiz answer.</p>{completedTopics.length>0&&<div style={{display:'flex',gap:5,flexWrap:'wrap',marginTop:12}}>{completedTopics.slice(0,5).map(l=><span className="tag" key={l.topic}>{l.title}</span>)}</div>}</section>
        <section className="panel" style={{padding:20}}><div className="eyebrow">Saved for later</div><h2 className="display" style={{fontSize:23,margin:'6px 0 12px'}}>Bookmarks</h2>{bookmarked.length?bookmarked.map(t=><div key={t.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'9px 0',borderTop:'1px solid hsl(var(--border))',gap:8}}><Link href={t.route} style={{fontSize:12,fontWeight:700,color:'inherit',textDecoration:'none'}}>{t.title}</Link><button className="btn ghost" aria-label={`Remove ${t.title} bookmark`} data-testid={`button-unbookmark-${t.id}`} onClick={()=>unbookmark(t.id)} style={{padding:5,minHeight:28}}><X size={14}/></button></div>):<EmptyBlock title="Your shelf is empty" text="Save topics from the library to return to them." link="/library" label="Find a topic"/>}</section>
      </div>
    </div><style>{`@media(max-width:760px){.dashboard-stats{grid-template-columns:1fr!important}.dashboard-content{grid-template-columns:1fr!important}}`}</style>
  </div>;
}
function EmptyBlock({title,text,link,label}:{title:string;text:string;link:string;label:string}) { return <div style={{padding:'14px 0 2px'}}><p style={{fontSize:13,fontWeight:700,margin:'0 0 5px'}}>{title}</p><p style={{fontSize:11,color:'hsl(var(--muted-foreground))',lineHeight:1.55,margin:'0 0 11px'}}>{text}</p><Link href={link} className="btn" style={{fontSize:11,minHeight:32}}>{label} <ArrowRight size={13}/></Link></div>; }
function AboutPage() {
  return <div><PageTitle kicker="Why this exists" title="Algorithms are ideas in motion." description="AlgoVision is a focused workshop for seeing how computer science concepts behave—not just memorizing what they’re called."/>
    <section className="panel" style={{padding:'clamp(24px,6vw,58px)',background:'hsl(var(--sidebar))',color:'hsl(var(--sidebar-foreground))',marginBottom:18}}><div className="eyebrow" style={{color:'hsl(var(--sidebar-primary))'}}>THE BELIEF</div><h2 className="display" style={{fontSize:'clamp(30px,4vw,50px)',lineHeight:1.08,maxWidth:760,margin:'15px 0 17px'}}>Understanding happens when you can see the next step.</h2><p style={{maxWidth:650,color:'hsl(var(--sidebar-foreground)/.67)',fontSize:14,lineHeight:1.8,margin:0}}>A textbook can define a traversal. A trace can show why the next node is chosen. We built this space for students, interview learners, and anyone who wants the mechanism—not just the answer.</p></section>
    <div className="about-grid" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:13}}>{[['01 / Observe','Step through','Move forward or back through deterministic operations. The pace stays yours.'],['02 / Question','Read the why','Pseudocode, counters, and explanations stay alongside the visualization.'],['03 / Practice','Make it yours','Change the input and replay. Progress and bookmarks stay in this browser.']].map(([n,t,d])=><article className="panel" key={n} style={{padding:22}}><div className="eyebrow">{n}</div><h3 className="display" style={{fontSize:22,margin:'12px 0 7px'}}>{t}</h3><p style={{fontSize:12,color:'hsl(var(--muted-foreground))',lineHeight:1.65,margin:0}}>{d}</p></article>)}</div>
    <section style={{marginTop:22,padding:'15px 0',borderTop:'1px solid hsl(var(--border))',display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}><span style={{fontSize:12,color:'hsl(var(--muted-foreground))'}}>A learning tool, not a stopwatch. Take the time you need.</span><Link href="/library" className="btn primary">Explore the topics <ArrowRight size={14}/></Link></section>
    <style>{`@media(max-width:740px){.about-grid{grid-template-columns:1fr!important}}`}</style>
  </div>;
}
function NotFound() { return <div className="panel" style={{padding:40,textAlign:'center',maxWidth:520,margin:'10vh auto'}}><div className="eyebrow">404 / off the map</div><h1 className="display" style={{fontSize:38}}>No algorithm here.</h1><p style={{fontSize:13,color:'hsl(var(--muted-foreground))'}}>That route doesn’t lead to a workshop. Head back to the overview.</p><Link href="/" className="btn primary"><ArrowLeft size={14}/> Back to overview</Link></div>; }

export default App;
