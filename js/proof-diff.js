'use strict';
const ProofDiff=(()=>{
  const P=ProofProject,json=JSON.stringify;
  const types=['台詞','選択肢','分岐先','登退場','立ち位置','動作順','戦闘','カメラ','素材','演出','操作例','場面','区間','章','変換外'];
  const asText=x=>x==null?undefined:typeof x==='string'?x:json(x);
  const bad=message=>{throw Error(message)};
  const checkString=(s,n=150000)=>typeof s==='string'&&s.length<=n;
  function validate(project){
    if(project?.format!=='PlotNote/1'||!Array.isArray(project.chapters)||!project.chapters.length)
      bad('PlotNoteの「プロジェクトを保存（JSON）」で保存した原稿を指定してください。');
    const chapters=new Map();
    let count=0;
    for(const [i,ch] of project.chapters.entries()){
      const id=ch?.storyId??('未対応の章'+(i+1));
      if(!checkString(id,128)||!id||!Array.isArray(ch?.nodes)||chapters.has(id)||!checkString(ch.title??'',256))bad('章IDの重複または不正　'+id);
      const nodes=new Map();
      for(const n of ch.nodes){
        if(++count>5000||!n||!checkString(n.id,128)||!n.id||nodes.has(n.id))bad('場面IDの重複または不正　'+id+'/'+n?.id);
        if(!checkString(n.body,60000)||!checkString(n.memo??'')||!['title','cast','place','kind','effects'].every(f=>checkString(n[f]??'',5000))
          ||![n.assets??[],n.exits??[]].every(v=>Array.isArray(v)&&v.length<=100)
          ||!(n.exits??[]).every(e=>e&&['label','to','when','weight'].every(f=>checkString(e[f]??'',1024)))
          ||!(n.assets??[]).every(a=>a&&['type','name','status'].every(f=>checkString(a[f]??'',2048))))bad('本文・接続・素材の形式を確認してください　'+id+'/'+n.id);
        nodes.set(n.id,{...n,memo:n.memo??'',assets:n.assets??[],exits:n.exits??[]});
      }
      chapters.set(id,{title:ch.title,nodes});
    }
    return chapters;
  }
  // Keep unchanged lines on both sides aligned when an author inserts a line.
  // The left sequence is bounded by the compiled scene, never by the input file.
  function align(left,right){
    if(left.length===right.length)return left.map((_,i)=>[i,i]);
    const d=Array.from({length:left.length+1},()=>new Uint16Array(right.length+1));
    for(let i=left.length-1;i>=0;i--)for(let j=right.length-1;j>=0;j--)
      d[i][j]=left[i]===right[j]?1+d[i+1][j+1]:Math.max(d[i+1][j],d[i][j+1]);
    let i=0,j=0,a=0,b=0;
    const out=[];
    function gap(){
      while(a<i||b<j)out.push([a<i?a++:null,b<j?b++:null]);
    }
    while(i<left.length&&j<right.length){
      if(left[i]===right[j]){gap();out.push([i++,j++]);a=i;b=j}
      else if(d[i+1][j]>=d[i][j+1])i++;
      else j++;
    }
    i=left.length;j=right.length;gap();return out;
  }
  function notes(text){
    const out=new Map();
    for(const s of P.lines(text)){
      const m=/^(\S+) (\d+(?:@\d+)?) (.*)$/.exec(s);
      const type=m&&types.includes(m[1])?m[1]:'変換外';
      const k=type+' '+(m?.[2]||'');
      if(!out.has(k))out.set(k,[]);
      out.get(k).push(m&&type!=='変換外'?m[3]:s);
    }
    return out;
  }
  function describe(n){
    return [n.title,n.body,...(n.exits||[]).map(e=>[e.label,e.to,e.when].join(' → ')),n.memo,...(n.assets||[]).map(a=>a.type+' '+a.name)].filter(Boolean).join('\n');
  }
  function single(model,item,ch,source){
    const {id,k,n,title,name,blocks,nodes}=item;
    const rows=[],warnings=new Set(item.warnings),accepted=[];
    let blocked=false;
    function row(type,where,before,after,apply=false){
      before=asText(before);after=asText(after);
      if(before===undefined&&after===undefined)return;
      const state=before===after?'一致':before===undefined?'原稿のみ':after===undefined?'ゲームのみ':'変更';
      rows.push({type,where,before,after,state,apply});
    }
    if(ch&&ch.title!==item.chapter.title)row('章',P.story(k),item.chapter.title,ch.title);
    const base=model.project.onsen.source[id];
    if(source!=null&&json(source)!==json(base)){
      const a=json(base),b=json(source);let at=0;
      while(at<a.length&&a[at]===b[at])at++;
      row('変換外','変換元の命令 '+(at+1)+'字目',a.slice(Math.max(0,at-20),at+60),b.slice(Math.max(0,at-20),at+60));
      blocked=true;warnings.add('生成元の命令が変わりました。現在のゲームから原稿を作り直し、編集箇所を移してください。');
    }
    const present=nodes.some(node=>ch?.nodes.has(node.id));
    if(!present){
      row('場面',id,nodes.map(describe).join('\n'),undefined);
      blocked=true;
    }else nodes.forEach((node,i)=>{
      const draft=ch.nodes.get(node.id),b=blocks[i],loc=node.id;
      if(!draft){row('区間',loc,describe(node),undefined);blocked=true;return}
      for(const [f,type] of [['title','場面'],['kind','場面'],['cast','登退場'],['place','立ち位置'],['effects','分岐先']])
        if(node[f]!==draft[f])row(type,loc+' '+({kind:'種類',title:'題名',place:'場所',cast:'登場人物',effects:'処理'})[f],node[f],draft[f]);
      const a=P.lines(node.body),d=P.lines(draft.body);
      if(d.length>500)bad(loc+' の本文は500行以内にしてください。');
      const change=draft.body!==node.body||b.ask!=null&&json(draft.exits.map(e=>e.label))!==json(node.exits.map(e=>e.label));
      let apply=true;
      if(change){
        try{
          P.applyBlock(structuredClone(item.scene),b,draft);
          accepted.push({...node,body:draft.body,exits:node.exits.map((e,j)=>({...e,label:b.ask!=null?draft.exits[j].label:e.label}))});
        }catch(e){warnings.add(loc+'　'+e.message);apply=false}
      }
      for(const [x,y] of align(a,d)){
        const text=x!=null?a[x]:d[y];
        row(text.startsWith('選択文「')?'選択肢':'台詞',loc+' 行'+((y??x)+1),x==null?undefined:a[x],y==null?undefined:d[y],apply);
      }
      for(let j=0;j<Math.max(node.exits.length,draft.exits.length);j++){
        const l=node.exits[j],r=draft.exits[j],where=loc+' 接続'+(j+1);
        if(l?.label||r?.label)row('選択肢',where,l?.label,r?.label,apply&&b.ask!=null);
        const dest=e=>e&&[(e.to||'行き先なし'),e.when,e.weight&&e.weight!=='1'?'重み '+e.weight:''].filter(Boolean).join(' ／ ');
        row('分岐先',where,dest(l),dest(r));
        if(r?.to&&!ch.nodes.has(r.to)){
          warnings.add(loc+'　接続先 '+r.to+' が原稿にありません。');
          row('変換外',where+' リンク切れ',undefined,r.to);
        }
      }
      const left=notes(node.memo),right=notes(draft.memo);
      if(left.size===right.size&&[...left.keys()].every(key=>right.has(key))&&json([...left.keys()])!==json([...right.keys()]))
        row('動作順',loc+' 指示の順番',[...left.keys()].join(' → '),[...right.keys()].join(' → '));
      for(const tag of new Set([...left.keys(),...right.keys()])){
        const [type,index]=tag.split(' ');
        row(type,loc+(index?' 指示'+index:''),left.get(tag)?.join('\n'),right.get(tag)?.join('\n'));
      }
      const group=list=>{
        const map=new Map();
        for(const {type,name,status} of list){
          if(!map.has(type))map.set(type,[]);
          map.get(type).push([name,status].filter(Boolean).join('　'));
        }
        return map;
      };
      const x=group(node.assets),y=group(draft.assets);
      for(const slot of new Set([...x.keys(),...y.keys()])){
        const aa=x.get(slot)||[],bb=y.get(slot)||[];
        for(const [l,r] of align(aa,bb))row('素材',loc+' '+slot,l==null?undefined:aa[l],r==null?undefined:bb[r]);
      }
      for(const f of ['analysis','memory','incident','reaction','checks'])
        if(draft[f]!=null&&!(f==='analysis'&&!draft[f]?.enabled))row('変換外',loc+' '+f,undefined,draft[f]);
    });
    const diffs=rows.filter(r=>r.state!=='一致');
    if(blocked)for(const r of rows)r.apply=false;
    const projected=nodes.map(n=>accepted.find(a=>a.id===n.id)||n);
    const changes=diffs.filter(r=>r.apply).length;
    if(diffs.length>changes)warnings.add('「照合のみ」の変更は再生と採用パッチに含めません。元のJSONには残ります。');
    return {item,id,k,n,name,title,rows,diffs,changes,projected,blocked,warnings:[...warnings],
      state:!present?'ゲームのみ':diffs.length?'変更':'一致'};
  }
  function patch(result){
    if(!result.changes||result.blocked)bad('採用できる変更がありません。');
    const {item,id,projected}=result;
    const values=nodes=>nodes.map(n=>({id:n.id,body:n.body,labels:n.exits.map(e=>e.label)}));
    return {format:P.patchFormat,id,before:values(item.nodes),after:values(projected),
      basis:json(item.scene)};
  }
  function loadPatch(model,input){
    const item=model.all.get(input.id);
    if(!item||input.basis!==json(item.scene)||!Array.isArray(input.after)||input.after.length!==item.nodes.length)
      bad('パッチと現在のゲームの場面が一致しません。');
    const ch={storyId:item.chapter.storyId,title:item.chapter.title};
    const edited=item.nodes.map((n,i)=>{
      const e=input.after[i];
      if(e?.id!==n.id||!Array.isArray(e.labels)||e.labels.length!==n.exits.length)bad('パッチの区間が一致しません。');
      return {...n,body:e.body,exits:n.exits.map((o,j)=>({...o,label:e.labels[j]}))};
    });
    const replacements=new Map(edited.map(n=>[n.id,n]));
    ch.nodes=item.chapter.nodes.map(n=>replacements.get(n.id)||n);
    const chapters=validate({format:'PlotNote/1',chapters:[ch]});
    const result=single(model,item,chapters.get(ch.storyId));
    const checked=patch(result);
    if(json(checked.before)!==json(input.before)||json(checked.after)!==json(input.after))bad('パッチの編集前後を検証できません。');
    return [result];
  }
  function compare(model,input){
    if(input?.format===P.patchFormat)return loadPatch(model,input);
    const chapters=validate(input),out=[];
    const meta=input.onsen;
    if(meta&&(meta.format!==P.format||!Array.isArray(meta.scope)||!meta.scope.every(s=>typeof s==='string')))bad('原稿の対応表を読み取れません。');
    const scope=new Set(meta?.scope||model.project.onsen.scope);
    const seen=new Set();
    for(const item of model.all.values()){
      const sid=item.chapter.storyId,ch=chapters.get(sid);
      if(!scope.has(sid)&&!ch)continue;
      const r=single(model,item,ch,meta?.source?.[item.id]);out.push(r);
      for(const n of item.nodes)seen.add(sid+'/'+n.id);
    }
    for(const [sid,ch] of chapters)for(const [id,node] of ch.nodes){
      if(seen.has(sid+'/'+id))continue;
      const k=model.project.chapters.findIndex(c=>c.storyId===sid)+1;
      const rows=[{type:'場面',where:sid+'/'+id,after:describe(node),state:'原稿のみ'}];
      out.push({id:sid+'/'+id,k,n:0,name:ch.title||sid,title:node.title||id,rows,diffs:rows,changes:0,blocked:true,
        state:'原稿のみ',warnings:['対応するゲームの区間がありません。名前や順番から自動で割り当てることはありません。']});
    }
    if(!out.length)bad('照合できる場面がありません。');
    return out;
  }
  function preview(model,r){
    if(!r.item||r.blocked||r.diffs.length&&!r.changes)bad('この場面で採用できる変更はありません。');
    // Reconstruct exclusively from the local game. Imported source, URLs, effect
    // expressions, scripts, flag names and jump destinations are never executed.
    const scene=structuredClone(r.item.scene);
    for(const [i,b] of r.item.blocks.entries())P.applyBlock(scene,b,r.projected[i]);
    return P.syncField(scene);
  }
  return {compare,patch,preview,types};
})();
