// Shared sample data and language rules for the three taste variations (A, B, C).
// Same seeded generator as the other dashboard pages, so the numbers agree everywhere.
var TK=(function(){
 const M={revenue:{n:'Revenue',u:'₹K',t:120,f:v=>'₹'+Math.round(v)+'K',re:/revenue|sales figures|money|income/},
  tickets:{n:'Tickets solved',u:'tickets',t:40,f:v=>Math.round(v)+'',re:/ticket|solved|resolved/},
  response:{n:'Response time',u:'min',t:30,low:1,f:v=>Math.round(v)+' min',re:/respon|reply|speed|slow/},
  csat:{n:'Satisfaction',u:'/ 5',t:4.2,f:v=>v.toFixed(1),re:/csat|satisf|happy|happiness/}};
 const TEAMS={Sales:['Aarav','Meera','Kabir','Zoya'],Support:['Priya','Rohan','Isha','Dev'],Product:['Anika','Farhan','Leela','Omar'],Marketing:['Tara','Nikhil','Sana','Vikram']};
 const T=Object.keys(TEAMS),P=T.flatMap(t=>TEAMS[t]),ORG='Whole org',W=12;
 let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,D={};
 for(const m in M)for(const p of P){const base=.93+rnd()*.17,sl=(rnd()-.45)*.014,team=T.find(t=>TEAMS[t].includes(p));
  D[m+p]=Array.from({length:W},(_,w)=>{let r=base+sl*w+(rnd()-.5)*.13;if(team==='Support'&&m==='response'&&w>5&&w<9)r-=.2;if(p==='Priya')r+=.05+w*.008;
   let bad=rnd()<.025;if(team==='Support'&&m==='response'&&(w===9||w===10)&&p!=='Priya')bad=true;
   if(m==='csat')r=1+(r-1)*.5;return bad?null:M[m].low?M[m].t/r:M[m].t*r})}
 const teamOf=p=>T.find(t=>TEAMS[t].includes(p));
 const members=e=>e===ORG?P:TEAMS[e]||[e];
 const kids=e=>e===ORG?T:TEAMS[e]?TEAMS[e]:[];
 function pt(m,e,w){const a=members(e).map(p=>D[m+p][w]),ok=a.filter(v=>v!=null),v=ok.length?ok.reduce((x,y)=>x+y)/ok.length:null,f=a.length-ok.length;
  const pct=v==null?null:(M[m].low?M[m].t/v:v/M[m].t);return{e,w,v,pct,f,n:a.length,s:f?'err':pct>=1?'pos':'neg'}}
 const series=(m,e)=>Array.from({length:W},(_,w)=>pt(m,e,w));
 const pc=x=>{const v=Math.abs(Math.round((x-1)*100));return v?v+'%':'<1%'};
 const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
 const LENS={all:'All weeks',pos:'Met target',neg:'Missed target',err:'Failed readings'};
 // one sentence about a series, used as the headline finding
 function finding(m,e,lens){const s=series(m,e),last=s[W-1],K=M[m],nm=K.n.toLowerCase();
  const errs=s.filter(p=>p.s==='err'),neg=s.filter(p=>p.s==='neg'),pos=s.filter(p=>p.s==='pos');
  if(lens==='err')return errs.length?`${e} had failed ${nm} readings in ${errs.length} of 12 weeks, last in W${errs.at(-1).w+1}.`:`${e} had no failed ${nm} readings in 12 weeks.`;
  if(lens==='neg')return neg.length?`${e} missed the ${nm} target in ${neg.length} of 12 weeks. The worst was W${neg.reduce((a,b)=>a.pct<b.pct?a:b).w+1}.`:`${e} never missed the ${nm} target.`;
  if(lens==='pos')return pos.length?`${e} met the ${nm} target in ${pos.length} of 12 weeks. The best was W${pos.reduce((a,b)=>a.pct>b.pct?a:b).w+1}.`:`${e} did not meet the ${nm} target in any week.`;
  if(last.s==='err')return `${e}'s ${nm} for W12 is incomplete: ${last.f} of ${last.n} readings failed.`;
  return `${e}'s ${nm} is ${pc(last.pct)} ${last.pct>=1?'better':'worse'} than target in W12.`}
 // plain-language questions -> a change of view. Scripted rules, not a live model.
 function understand(t){const s=t.toLowerCase(),c={};
  for(const k in M)if(M[k].re.test(s)||s.includes(M[k].n.toLowerCase()))c.metric=k;
  for(const e of T)if(new RegExp('\\b'+e.toLowerCase()+'\\b').test(s))c.who=e;
  for(const p of P)if(new RegExp('\\b'+p.toLowerCase()+'\\b').test(s))c.who=p;
  if(/\b(org|company|everyone|whole|all teams)\b/.test(s))c.who=ORG;
  if(/fail|error|missing|broken|gap/.test(s))c.lens='err';else if(/below|miss|negative|bad|worse|drop|slow/.test(s))c.lens='neg';else if(/above|positive|good|met|hit|best|win/.test(s))c.lens='pos';else if(/\ball weeks\b|everything|reset/.test(s))c.lens='all';
  if(/\bbars?\b|column/.test(s))c.chart='bars';else if(/\bline\b/.test(s))c.chart='line';else if(/\bdots?\b|scatter|points/.test(s))c.chart='dots';else if(/\barea\b/.test(s))c.chart='area';
  const w=s.match(/\b(?:week|w)\s?(\d{1,2})\b/);if(w&&+w[1]>=1&&+w[1]<=12)c.week=+w[1]-1;return c}
 function said(c,S){const bits=[];if(c.metric)bits.push(M[S.metric].n.toLowerCase());if(c.who)bits.push(S.who);if(c.lens)bits.push(LENS[S.lens].toLowerCase());if(c.week!=null)bits.push('W'+(S.week+1));if(c.chart)bits.push(S.chart+' chart');return bits.length?'Showing '+bits.join(', ')+'.':''}
 const HELP='Try a metric (revenue, tickets, response time, satisfaction), a team or person, a week, a chart type, or “failed”, “below” or “above”.';
 const $=i=>document.getElementById(i),mk=(t,txt,c)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(c)e.className=c;return e};
 const NS='http://www.w3.org/2000/svg',sv=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e};
 // restore the last view between visits
 const save=(k,S)=>{try{localStorage.setItem(k,JSON.stringify(S))}catch(e){}},load=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch(e){return d}};
 const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 return{M,TEAMS,T,P,ORG,W,D,teamOf,members,kids,pt,series,pc,and,LENS,finding,understand,said,HELP,$,mk,sv,save,load,calm};
})();
