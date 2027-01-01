'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const names=['悠介',...residents.map(r=>r.name),'麦',...IdleSprites.extras,...IdleSprites.enemies];
  const rigs=['hero',...residents.map(r=>'w'+(r.id+1)),'child',...ScenarioMotion.supporting,
    ...Array.from({length:24},(_,i)=>'q'+i),...Array.from({length:19},(_,i)=>'e'+i).filter(IdleSprites.canFace)];
  const groups=[['全員',0,names.length],['悠介・住民・麦',0,32],['モブ・脇役・衣装',32,104],['裏山の敵',104,128],['敵・別形態',128,142]];
  const number=row=>String(row).padStart(3,'0');
  const labels={
    normal:'通常待機',battle:'戦闘待機',back:'背面待機',battleBack:'背面戦闘待機',
    walk:'歩行',run:'走行',walkBack:'背面歩行',runBack:'背面走行',
    ...ActorPoses.labels,...Object.fromEntries(Object.entries(ScenarioMotion.gestures).map(([k,v])=>[k,v.label])),
    startled:'驚く',stepBack:'一歩下がる',brace:'身構える',lunge:'踏み込む',strike:'攻撃',recoil:'のけぞる',
    cryOut:'叫ぶ',phone:'電話を持つ',deepBow:'深く礼をする',holdBow:'礼を保つ',endBow:'顔を上げる',shout:'口開け・通常',shoutBattle:'口開け・戦闘'
  };
  const special=['deepBow','holdBow','endBow','phone'];
  const sections=[['待機',0,4],['移動',4,8],['姿勢',8,14],['しぐさ・感情',14,20],['反応・戦闘',20,26]]
    .map(([name,a,b])=>[name,SpriteCycles.keys.slice(a,b)]);
  sections.push(['専用差分',[...special,'shout','shoutBattle','cryOut']]);
  // Keep inspection at the approved cadence even if the user changed the game clock.
  const baseline=()=>SpriteCycles.configure({frameCount:4,durationMs:800,individual:false},false);
  baseline();
  window.addEventListener('storage',baseline);
  function cell(row,key,col){
    if(key==='cryOut')return row===31?IdleSprites.cryCell(col):null;
    if(key==='shout'||key==='shoutBattle'){
      const c=IdleSprites.source(row,{phase:col/4,fightPhase:col/4,mouthOpen:true},key==='shoutBattle');
      return c?.mouthOpen?c:null;
    }
    const line=special.indexOf(key);
    if(line>=0)return row===(line===3?0:2)?IdleSprites.heldCell(line,col):null;
    return SpriteCycles.cell(row,key,col);
  }
  const actors=names.map((name,row)=>({row,name,rig:rigs[row],keys:sections.flatMap(([,keys])=>keys.filter(k=>cell(row,k,0)))}));
  const perPage=12;
  let row=0,kind='normal',phase=0,playing=true,speed=1,compare=false,flipped=false,page=0;
  let matches=actors,targets=[],generation=0,ready=false;
  const frame=()=>SpriteCycles.drawing(phase/SpriteCycles.durationMs);
  const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
  const keyName=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  const back=()=>kind==='back'||kind.endsWith('Back');
  function button(name,click){
    const el=document.createElement('button');
    el.textContent=name;
    el.onclick=click;
    return el;
  }
  function option(container,name,value){
    const o=new Option(name,value);
    container.append(o);
    return o;
  }
  function thumb(el){
    const canvas=document.createElement('canvas');
    const mat=document.createElement('div');
    mat.className='mat';
    mat.append(canvas);
    el.prepend(mat);
    return canvas;
  }
  // Both the web and standalone versions load the original WebPs on demand.
  const assets={},loading=new Map();
  function sheet(key){
    if(!loading.has(key)){
      const data=$('sheet-'+key);
      const url=data?'data:image/webp;base64,'+data.textContent:'assets/'+key+'.webp';
      loading.set(key,IdleSprites.request(key,url).then(image=>assets[key]=image).catch(err=>{
        loading.delete(key);
        throw err;
      }));
    }
    return loading.get(key);
  }
  function draw(canvas,c,mirror=false){
    const ratio=Math.min(2,window.devicePixelRatio||1);
    const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
    if(!w||!h)return;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const g=canvas.getContext('2d');
    g.clearRect(0,0,w,h);
    // One baseline and reference height throughout a loop. Leave room for the hero's authored offsets.
    const height=Math.min(h*.67,w*.64);
    const floor=(h+height)/2;
    canvas.parentElement.style.setProperty('--floor',floor/h*100+'%');
    SpriteCycles.draw(g,assets,c,w/2,floor,height,mirror,0);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target:canvas,isIntersecting} of entries)if(isIntersecting){
      observer.unobserve(canvas);
      const c=cell(+canvas.dataset.row,'normal',0);
      sheet(c.key).then(()=>draw(canvas,c)).catch(()=>canvas.title='画像を読み込めませんでした');
    }
  },{root:$('list'),rootMargin:'100px'});
  const cards=actors.map(a=>{
    const b=button(a.name,()=>select(a.row,kind,false));
    const canvas=document.createElement('canvas');
    canvas.dataset.row=a.row;
    b.prepend(canvas);
    const id=document.createElement('small');
    id.textContent=number(a.row);
    b.append(id);
    b.title=a.name+' / '+a.rig;
    b.dataset.row=a.row;
    $('list').append(b);
    observer.observe(canvas);
    return b;
  });
  groups.forEach(([name,start,end],i)=>option($('group'),name+'  ('+(end-start)+')',i));
  groups.slice(1).forEach(([label,start,end])=>{
    const group=document.createElement('optgroup');
    group.label=label;
    actors.slice(start,end).forEach(a=>option(group,number(a.row)+' '+a.name,a.row));
    $('who').append(group);
  });
  function filter(){
    const [,start,end]=groups[+$('group').value],query=keyName($('search').value);
    matches=actors.filter(a=>{
      const show=a.row>=start&&a.row<end&&keyName(number(a.row)+' '+a.name+' '+a.rig).includes(query);
      cards[a.row].hidden=!show;
      return show;
    });
    $('total').textContent=matches.length+' / '+names.length;
    $('list').scrollTop=0;
    $('none').hidden=!!matches.length;
    page=0;
    if(compare)refresh();
  }
  const none=document.createElement('p');
  none.id='none';none.textContent='該当する人物がいません';
  $('list').append(none);
  $('search').oninput=$('group').onchange=filter;
  $('who').onchange=()=>select(+$('who').value,kind,false);
  $('what').onchange=()=>setAction($('what').value);
  $('search').onkeydown=e=>{
    if(e.key==='Enter'&&matches.length)select(matches[0].row,kind,false);
  };
  function select(id,key,all){
    row=id;
    compare=all;
    const keys=actors[row].keys;
    kind=keys.includes(key)?key:'normal';
    $('who').value=row;
    cards.forEach((b,i)=>pressed(b,i===row&&!compare));
    if(!compare&&!cards[row].hidden)cards[row].scrollIntoView({block:'nearest'});
    $('motion').replaceChildren();
    $('what').replaceChildren();
    for(const [label,items] of sections){
      const visible=items.filter(k=>keys.includes(k));
      if(!visible.length)continue;
      const section=document.createElement('section'),h=document.createElement('h3');
      h.textContent=label;section.append(h);
      const group=document.createElement('optgroup');
      group.label=label;
      for(const k of visible){
        const b=button(labels[k],()=>setAction(k));
        b.dataset.kind=k;
        b.title=k;
        section.append(b);
        option(group,labels[k],k);
      }
      $('motion').append(section);
      $('what').append(group);
    }
    $('kinds').textContent=keys.length+' 種';
    refresh();
  }
  function setAction(key){
    kind=key;
    page=0;
    refresh();
  }
  const strips=Array.from({length:4},(_,i)=>{
    const b=button('',()=>stopAt(i));
    b.innerHTML='<span class="caption"><b>0'+(i+1)+'</b><small>'+(i*SpriteCycles.frameMs)+' ms</small></span>';
    b.title=(i+1)+'コマ目で停止';
    $('frames').append(b);
    return thumb(b);
  });
  function status(message){
    $('status').textContent=message;
    $('status').hidden=!message;
  }
  function refresh(){
    const token=++generation;
    ready=false;
    $('save').disabled=true;
    pressed($('solo'),!compare);pressed($('compare'),compare);
    $('stage').hidden=$('frames').hidden=compare;
    $('save').style.visibility=compare?'hidden':'visible';
    $('gallery').hidden=$('pages').hidden=!compare;
    $('flip').disabled=back();
    pressed($('flip'),flipped&&!back());
    $('what').value=kind;
    for(const b of $('motion').querySelectorAll('button'))pressed(b,b.dataset.kind===kind);
    $('subject').textContent=compare?labels[kind]:names[row];
    const detail=document.createElement('span');
    detail.textContent=compare?'一覧比較':labels[kind];
    $('subject').append(detail);
    $('hint').textContent=compare?'人物を選ぶと、同じ動作を個別に表示します。':
      (window.innerWidth<=940?'各コマをタップして停止':'コマを選んで停止　｜　← → コマ送り　　↑ ↓ 人物　　スペース 再生・停止');
    $('gallery').replaceChildren();
    targets=[];
    if(compare){
      const eligible=matches.filter(a=>a.keys.includes(kind));
      const start=page*perPage;
      const slice=eligible.slice(start,start+perPage);
      $('before').disabled=page===0;
      $('after').disabled=start+perPage>=eligible.length;
      $('page').textContent=(slice.length?(start+1)+' – '+(start+slice.length):'0')+' / '+eligible.length;
      for(const a of slice){
        const b=button('',()=>select(a.row,kind,false));
        const caption=document.createElement('span');
        caption.className='caption';
        caption.textContent=number(a.row)+' '+a.name;
        b.title=caption.textContent;
        b.append(caption);
        $('gallery').append(b);
        targets.push({row:a.row,canvas:thumb(b)});
      }
      if(!slice.length)return status('この動作に該当する人物がいません');
    }else targets.push({row,canvas:$('big')});
    status('');
    const keys=new Set(targets.map(t=>cell(t.row,kind,0).key));
    if([...keys].every(k=>assets[k]))return show();
    if(!compare)for(const canvas of strips)canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
    status('読み込み中…');
    Promise.all([...keys].map(sheet)).then(show).catch(()=>{
      if(token===generation)status('読み込めませんでした。動作を選び直してください。');
    });
    function show(){
      if(token!==generation)return;
      ready=true;
      status('');
      $('save').disabled=compare;
      render(true);
    }
  }
  function render(all=false){
    const f=frame(),mirror=flipped&&!back();
    $('count').textContent=(f+1)+' / 4';
    for(const [i,canvas] of strips.entries()){
      pressed(canvas.parentElement.parentElement,i===f);
      if(all&&ready&&!compare)draw(canvas,cell(row,kind,i),mirror);
    }
    if(ready)for(const t of targets)draw(t.canvas,cell(t.row,kind,f),mirror);
  }
  $('compare').onclick=()=>{
    const i=matches.filter(a=>a.keys.includes(kind)).findIndex(a=>a.row===row);
    page=Math.max(0,Math.floor(i/perPage));
    select(row,kind,true);
  };
  $('solo').onclick=()=>select(row,kind,false);
  $('before').onclick=()=>{page--;refresh()};
  $('after').onclick=()=>{page++;refresh()};
  $('flip').onclick=()=>{flipped=!flipped;pressed($('flip'),flipped);render(true)};
  for(const [id,cls] of [['grid','grid'],['bg','dark']]){
    $(id).onclick=()=>pressed($(id),document.body.classList.toggle(cls));
  }
  $('save').onclick=()=>{
    const c=cell(row,kind,0),canvas=document.createElement('canvas');
    canvas.width=c.w*4;canvas.height=c.h;
    const g=canvas.getContext('2d');
    for(let i=0;i<4;i++){
      const f=cell(row,kind,i);
      g.drawImage(assets[f.key],f.x,f.y,f.w,f.h,i*f.w,0,f.w,f.h);
    }
    const link=document.createElement('a');
    link.download=number(row)+'-'+names[row]+'-'+kind+'.png';
    try{
      link.href=canvas.toDataURL();
      link.click();
    }catch{
      $('hint').textContent='PNG保存には単体版か、ウェブサーバー上の確認ページをお使いください。';
    }
  };
  function play(on){
    playing=on;
    $('play').textContent=on?'一時停止':'再生';
  }
  function stopAt(i){
    play(false);
    phase=((i+4)%4)*SpriteCycles.frameMs;
    render();
  }
  $('play').onclick=()=>play(!playing);
  $('prev').onclick=()=>stopAt(frame()-1);
  $('next').onclick=()=>stopAt(frame()+1);
  $('speed').onchange=()=>{
    speed=+$('speed').value;
    $('time').textContent='4コマ / '+SpriteCycles.durationMs/speed/1000+'秒';
  };
  document.addEventListener('keydown',e=>{
    if(e.target.matches('select,input')||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.code==='Space')play(!playing);
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')stopAt(frame()+(e.key==='ArrowLeft'?-1:1));
    else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      const dir=e.key==='ArrowUp'?-1:1;
      if(compare)$(dir===1?'after':'before').click();
      else if(matches.length){
        const i=matches.findIndex(a=>a.row===row);
        select(matches[i<0?0:(i+dir+matches.length)%matches.length].row,kind,false);
      }
    }else return;
    e.preventDefault();
  });
  filter();
  $('speed').onchange();
  select(row,kind,false);
  new ResizeObserver(()=>render(true)).observe($('display'));
  let last;
  function tick(now){
    if(playing&&ready&&last!==undefined){
      const prev=frame();
      phase=(phase+(now-last)*speed)%SpriteCycles.durationMs;
      if(frame()!==prev)render();
    }
    last=now;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
