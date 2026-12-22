const day=86400000;
const sample=[
 ['Leo','2026-05-06','2026-05-08'],
 ['Zoe','2026-05-15','2026-05-20'],
 ['Maya','2026-05-30','2026-06-02'],
 ['Noah','2026-05-22','2026-05-31'],
 ['Iris','2026-06-03',null]
];
function timestamp(value){
 if(typeof value!=='string'||!/^2026-\d\d-\d\d$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)
   throw Error('Use valid 2026 dates in YYYY-MM-DD format.');
 return Date.parse(value);
}
function analyze(input,limit=7,extend=false,lock=false){
 if(!Array.isArray(input)||!input.length||input.length>500)throw Error('Provide 1–500 rows.');
 const start=timestamp('2026-05-01'),cut=timestamp('2026-06-01'),end=cut+(extend?limit*day:0);
 const seen=new Set();
 const rows=input.map(row=>{
   if(!Array.isArray(row)||row.length!==3)throw Error('Expected [name, signup, activation or null].');
   const [name,a,b]=row;
   if(typeof name!=='string'||!name.trim()||name.length>32||seen.has(name))throw Error('Use unique short aliases.');
   seen.add(name);
   const t=timestamp(a),u=b===null?null:timestamp(b);
   if(u!==null&&u<t)throw Error('Activation cannot precede signup.');
   const days=u===null?null:(u-t)/day;
   const status=t<start||t>=end?'Outside report':lock&&t>=cut?'Outside May':u===null?'No activation':
     days>limit?'Over time limit':u>=end?'Cut off by report':'Converted';
   return {name,a,b,days,status,eligible:!status.startsWith('Outside'),later:t>=cut};
 });
 const cohort=rows.filter(r=>r.eligible);
 const wins=cohort.filter(r=>r.status==='Converted').length;
 const clipped=cohort.filter(r=>r.status==='Cut off by report').length;
 const extra=cohort.filter(r=>r.later).length;
 return {rows,wins,clipped,extra,total:cohort.length,rate:cohort.length?Math.round(wins/cohort.length*100)+'%':'—'};
}
if(typeof module!=='undefined')module.exports={analyze,sample};
