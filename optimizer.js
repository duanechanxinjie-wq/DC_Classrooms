function tokens(v){return new Set(String(v||"").split(/[,;]+/).map(x=>x.trim().toLowerCase()).filter(Boolean))}
function meta(s){
  const t=(s.traits||"").toLowerCase()+" "+(s.strengths||"").toLowerCase()+" "+(s.specialNeeds||"").toLowerCase();
  const conduct=(s.conduct||"").toLowerCase();
  return {
    result:Number.isFinite(Number(s.result))?Number(s.result):null,
    higher:s.academic==="Higher Ability",
    middle:s.academic==="Middle Ability",
    lower:s.academic==="Lower Ability",
    support:s.peerRole==="Needs peer support" || /support|weak|struggle/.test(t),
    leader:/leader|leadership|responsible/.test(t),
    helper:s.peerRole==="Strong peer mentor" || s.peerRole==="Can support others" || /helpful|peer helper|mentor|kind/.test(t),
    talkative:s.behaviour==="Talkative" || s.behaviour==="Easily distracted" || s.behaviour==="Behaviour monitoring needed" || /talkative|chatty|easily distracted|restless|disrupt/.test(t) || conduct==="fair" || conduct==="poor",
    nearTeacher:s.seatNeed==="nearTeacher"||s.seatNeed==="front",
    lowDistraction:s.seatNeed==="lowDistraction",
    back:s.seatNeed==="back",
    friends:tokens(s.friends),avoid:tokens(s.avoid),worksWith:tokens(s.worksWith)
  };
}
function matches(set,s){return set.has(String(s.index).toLowerCase())||set.has(String(s.name).toLowerCase())}
function pairFlag(a,b,k){let ma=meta(a),mb=meta(b);return matches(ma[k],b)||matches(mb[k],a)}
export function smartGroups(students,count){
  const groups=Array.from({length:count},(_,i)=>({id:crypto.randomUUID(),name:`Squad ${i+1}`,threshold:50,reward:"Classroom privilege",members:[]}));
  const max=Math.ceil(students.length/count);
  const ordered=[...students].sort((a,b)=>{
    const ma=meta(a),mb=meta(b);
    const score=m=>(m.avoid.size*6)+(m.support?5:0)+(m.talkative?4:0)+(m.leader?3:0)+(m.higher?3:0)+(m.lower?3:0);
    return score(mb)-score(ma);
  });
  for(const s of ordered){
    const m=meta(s);let best=null,bestScore=Infinity;
    for(const g of groups){
      let score=g.members.length*7+(g.members.length>=max?100:0);
      const gm=g.members.map(meta);
      score+=(m.higher?gm.filter(x=>x.higher).length*10:0);
      score+=(m.middle?gm.filter(x=>x.middle).length*4:0);
      score+=(m.lower?gm.filter(x=>x.lower).length*10:0);
      score+=(m.support?gm.filter(x=>x.support).length*10:0);
      score+=(m.leader?gm.filter(x=>x.leader).length*7:0);
      score+=(m.helper?gm.filter(x=>x.helper).length*5:0);
      score+=(m.talkative?gm.filter(x=>x.talkative).length*12:0);
      for(const o of g.members){
        if(pairFlag(s,o,"avoid"))score+=70;
        if(pairFlag(s,o,"friends"))score+=14;
        const om=meta(o);
        if(m.talkative&&om.talkative)score+=16;
        if(m.support&&(om.helper||om.higher))score-=10;
        if(m.lower&&om.higher)score-=5;
        if(m.worksWith.size&&matches(m.worksWith,o))score-=4;
      }
      score+=Math.random();
      if(score<bestScore){bestScore=score;best=g}
    }
    best.members.push(s);
  }
  return groups;
}
export function smartSeats(students,tables){
  const slots=[];
  tables.forEach((t,ti)=>{for(let p=0;p<4;p++)slots.push({tableId:t.id,pos:p,table:t,ti})});
  const assigned=[],used=new Set();
  const ordered=[...students].sort((a,b)=>{
    const ma=meta(a),mb=meta(b),score=m=>(m.nearTeacher?12:0)+(m.lowDistraction?8:0)+(m.avoid.size*7)+(m.support?5:0)+(m.talkative?4:0);
    return score(mb)-score(ma);
  });
  const nearScore=t=>t.y;
  for(const s of ordered){
    const m=meta(s);let best=null,bestPenalty=Infinity;
    for(const slot of slots){
      const key=slot.tableId+":"+slot.pos;if(used.has(key))continue;
      let p=0;
      if(m.nearTeacher)p+=nearScore(slot.table)*.45;
      if(m.back)p+=(100-nearScore(slot.table))*.35;
      if(m.lowDistraction)p+=slot.table.x>55?3:0;
      for(const a of assigned){
        const o=a.student,om=meta(o);
        const sameTable=a.tableId===slot.tableId;
        if(sameTable){
          if(pairFlag(s,o,"avoid"))p+=120;
          if(pairFlag(s,o,"friends"))p+=22;
          if(m.talkative&&om.talkative)p+=24;
          if(m.support&&om.support)p+=12;
          if(m.support&&(om.higher||om.helper))p-=12;
          if(m.lower&&om.higher)p-=5;
          if(m.worksWith.size&&matches(m.worksWith,o))p-=6;
        }
      }
      p+=Math.random()*1.5;
      if(p<bestPenalty){bestPenalty=p;best=slot}
    }
    if(best){used.add(best.tableId+":"+best.pos);assigned.push({student:s,tableId:best.tableId,pos:best.pos})}
  }
  return assigned;
}
export function describeGroup(g){
  const ms=g.members.map(meta);
  return {size:g.members.length,higher:ms.filter(x=>x.higher).length,middle:ms.filter(x=>x.middle).length,lower:ms.filter(x=>x.lower).length,support:ms.filter(x=>x.support).length,leaders:ms.filter(x=>x.leader).length,helpers:ms.filter(x=>x.helper).length,talkative:ms.filter(x=>x.talkative).length}
}
