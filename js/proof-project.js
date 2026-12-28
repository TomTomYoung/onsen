'use strict';
// PlotNote/1 uses a chapter per resident. A game scene can contain multiple
// independently addressable PlotNote nodes (a branch, a retry, a join...).
const ProofProject=(()=>{
  const pad=n=>String(n).padStart(2,'0');
  const story=k=>'onsen-'+pad(k),sceneId=n=>'s'+pad(n);
  const key=(k,n)=>story(k)+'/'+sceneId(n);
  const format='onsen/theatre/1', patchFormat='onsen/scene-patch/1';
  const json=JSON.stringify, copy=structuredClone;
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const lines=s=>s?s.split(/\r?\n/):[];
  const escape=s=>s.replaceAll('\\','\\\\').replaceAll('\n','\\n');
  const encode=s=>(s.options?'選択文':s.who||'地の文')+'「'+escape(s.body)+'」';
  function decode(text,s){
    const m=/^([^「」]{1,36})「(.+)」$/u.exec(text);
    if(!m||s.options&&m[1]!=='選択文'||!s.options&&m[1]==='選択文')throw Error('話者「本文」の形を確認してください。');
    const body=m[2].replace(/\\([n\\])/g,(_,c)=>c==='n'?'\n':'\\');
    if(!body.trim()||body.length>100||body.split('\n').length>2)throw Error('本文は1～100文字、改行は1回までです。');
    s.body=body;
    if(!s.options)s.who=m[1]==='地の文'?'':m[1];
  }
  function groups(scene,n){
    const blocks=[],labels=new Map();
    let block,split=true;
    scene.steps.forEach((s,i)=>{
      if(split||s.label){
        const id=sceneId(n)+(blocks.length?'_'+(s.label?'L'+s.label:'b'+pad(blocks.length+1)):'');
        block={id,at:i,lines:[]};
        blocks.push(block);
      }
      if(s.label)labels.set(s.label,block.id);
      if(s.body!=null&&!s.film)block.lines.push(i);
      if(s.options)block.ask=i;
      if(s.to||s.restart)block.jump=i;
      split=s.to||s.restart||s.options&&!s.options.every(o=>typeof o[1]==='number');
    });
    if(scene.steps.some(s=>s.options?.some(o=>o[1]===0))||
      scene.route&&!Array.isArray(scene.route)&&typeof scene.route==='object'&&Object.values(scene.route).some(x=>x<=0))
      blocks.push({id:sceneId(n)+'_end',end:true,at:scene.steps.length,lines:[]});
    return {blocks,labels};
  }
  function routes(scene,n,total,group,i){
    const {blocks,labels}=group,b=blocks[i];
    if(b.end)return [];
    const destination=x=>x>0&&x<=total?sceneId(x):'';
    const terminal=sceneId(n)+'_end';
    const edge=(to,label='',when='')=>({to,label,when,weight:'1'});
    const route=scene.route;
    const end=route&&typeof route==='object'&&!Array.isArray(route)?
      Object.entries(route).map(([flag,x])=>edge(destination(x)||terminal,'',flag==='default'?'':flag+' == 1')):
      [edge(destination(typeof route==='number'?route:n+1))].filter(e=>e.to);
    const forward=blocks[i+1]&&!blocks[i+1].end?[edge(blocks[i+1].id)]:end;
    if(b.ask!=null)return scene.steps[b.ask].options.flatMap(([label,target])=>{
      if(typeof target==='number')return [edge(destination(target)||terminal,label)];
      if(target)return [edge(labels.get(target),label)];
      return [edge(forward[0]?.to||'',label)];
    });
    if(b.jump!=null){
      const s=scene.steps[b.jump];
      if(s.restart)return [edge(sceneId(n))];
      if(!s.when)return [edge(labels.get(s.to))];
      const flag=s.when.startsWith('!')?s.when.slice(1)+' == 0':s.when+' == 1';
      return [edge(labels.get(s.to),'',flag),...forward];
    }
    return forward;
  }
  // Preserve every non-text property, including option arity, flags, map data,
  // raw script, and the third element of a field dialogue (the camera cue).
  // To make a real round-trip test possible no displayed line or option label
  // is read from this skeleton during reconstruction.
  function skeleton(scene){
    const base=JSON.parse(json(scene));
    for(const s of base.steps){
      if(s.body!=null&&!s.film){
        s.body='';
        if(own(s,'who'))s.who='';
      }
      if(s.options)for(const row of s.options)row[0]='';
      if(s.q)for(const line of s.q.talk)line[0]=line[1]='';
    }
    return base;
  }
  function syncField(scene){
    scene.steps.forEach((s,i)=>{
      if(s.q)s.q.talk.forEach((row,j)=>{
        const next=scene.steps[i+j];
        if(!next?.q||next.q.talk.length!==s.q.talk.length-j)throw Error('台詞とカメラの対応が崩れています。');
        row[0]=next.who;row[1]=next.body;
      });
    });
    return scene;
  }
  function applyBlock(scene,b,node){
    const rows=lines(node.body);
    if(rows.length!==b.lines.length)throw Error('行の増減があります。演出の位置を保つため、この区間の本文は採用できません。');
    b.lines.forEach((i,j)=>decode(rows[j],scene.steps[i]));
    if(b.ask!=null){
      const opts=scene.steps[b.ask].options;
      if(node.exits.length!==opts.length)throw Error('選択肢の数が変わっています。');
      opts.forEach((o,j)=>{
        const value=node.exits[j].label;
        if(!value.trim()||value.length>32||/[\r\n]/.test(value))throw Error('選択肢は1～32文字の1行で指定します。');
        o[0]=value;
      });
    }
  }
  function restore(base,n,nodes){
    const scene=copy(base),{blocks}=groups(scene,n);
    for(const b of blocks){
      const node=nodes.find(x=>x.id===b.id);
      if(!node)throw Error('区間がありません　'+b.id);
      applyBlock(scene,b,node);
    }
    return syncField(scene);
  }
  function create(){
    const all=new Map(),chapters=[],source={};
    const canvas=document.createElement('canvas');
    canvas.width=960;canvas.height=456;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.beginPath();ctx.clip(); // transforms and actor calls only, no raster output
    residents.forEach(({name},idx)=>{
      const k=idx+1,storyId=story(k),nodes=[];
      const book=k===1?MioTheatre.prepare():k===2?AkaneStory:EpisodeDirector.prepare(EpisodeBooks[k]);
      const chapter={storyId,title:pad(k)+'　'+name,nodes};
      chapters.push(chapter);
      book.forEach((scene,ch)=>{
        const n=ch+1,id=key(k,n),group=groups(scene,n),{blocks}=group;
        const stage=ProofStage.collect(k,ch,scene,ctx);
        const title=scene.title,part=[];
        const flags=new Map();
        for(const s of scene.steps)for(const [,target,flag] of s.options||[]){
          if(typeof target==='string'&&flag)flags.set(group.labels.get(target),flag);
        }
        blocks.forEach((b,i)=>{
          const exits=routes(scene,n,book.length,group,i);
          const steps=b.lines.map(t=>scene.steps[t]);
          const who=[...new Set(steps.map(s=>s.who).filter(Boolean))];
          const place=scene.loc||scene.steps.slice(0,b.at+1).reverse().find(s=>s.place)?.place||'';
          const node={id:b.id,title:pad(n)+'　'+title+(b.end?' ／ ここで終了':i?' ／ '+b.id.split('_')[1]:''),
            kind:b.ask!=null?'選択':exits.length>1?'条件':!exits.length?'結末':steps.length?'会話':'行動',
            x:48+332*(nodes.length%5),y:48+174*Math.floor(nodes.length/5),
            body:steps.map(encode).join('\n'),cast:who.join('、'),place,exits,effects:flags.has(b.id)?flags.get(b.id)+' = 1':'',
            memo:i?'':stage.memo,assets:i?[]:stage.assets};
          nodes.push(node);part.push(node);
        });
        source[id]=skeleton(scene);
        const rebuilt=restore(source[id],n,part);
        if(json(rebuilt)!==json(scene))throw Error('往復変換の不一致　'+id);
        all.set(id,{id,k,n,title,name,chapter,nodes:part,blocks,scene,warnings:stage.warnings});
      });
    });
    const project={format:'PlotNote/1',name:'湯けむり団地・イベント確認',init:'',chapters,
      notes:[{title:'ゲームへ戻すには',body:'章は人物、s番号は場面、末尾は場面内の分岐です。本文を１発話１行で編集し、ファイルからプロジェクトJSONを保存してください。場面先頭のメモには演出を記録しています。分岐フラグ・操作例・素材・演出は照合用です。'}],
      onsen:{format,scope:chapters.map(c=>c.storyId),source}};
    return {project,all};
  }
  function exportFor(model,k){
    const p=model.project;
    if(!k)return copy(p);
    const ch=p.chapters[k-1];
    return copy({...p,name:p.name+'・'+ch.title,chapters:[ch],onsen:{format,scope:[ch.storyId],
      source:Object.fromEntries(Object.entries(p.onsen.source).filter(([id])=>id.startsWith(ch.storyId+'/')))}});
  }
  return {create,exportFor,restore,groups,applyBlock,syncField,format,patchFormat,lines,key,story,sceneId};
})();
