'use strict';
// Read-only host. No game save, field, timers, or parallel cast definitions.
const art={},asset=name=>window.ON_ART?.[name]||'assets/'+name+'.webp';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),Commands={heroName:()=>'悠介'};
const ScenarioBoard=(()=>{
  const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,'0');
  const canvas=$('stage'),list=$('list');
  let chapter=0,index=0,all=false,entries=[],reels;
  function caption(step){
    return step.shot?.title||step.body||step.place||step.cue;
  }
  function text(ctx,value,x,y,width,size,color){
    ctx.fillStyle=color;
    ctx.font=size+'px Dot, sans-serif';
    let line='';
    for(const c of value){
      if(ctx.measureText(line+c).width>width&&!/[、。！？」…]/.test(c)){
        ctx.fillText(line,x,y,width);y+=size+7;line='';
      }
      line+=c;
    }
    ctx.fillText(line,x,y,width);
  }
  function paint(canvas,beat,progress=beat.step.shot?.progress??1){
    const ctx=canvas.getContext('2d'),s=beat.step;
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,960,456);ctx.clip();
    ScenarioPlayer.draw(ctx,beat,progress);
    ctx.restore();
    if(canvas.height===456)return;
    const bg=ctx.createLinearGradient(0,456,960,600);
    bg.addColorStop(0,'#202640');bg.addColorStop(1,'#161932');
    ctx.fillStyle=bg;ctx.fillRect(0,456,960,144);
    ctx.fillStyle='#eab572';ctx.fillRect(0,456,960,3);
    const line=ScenarioPlayer.dialogue(s,Commands.heroName());
    if(line){
      text(ctx,line.who,28,493,890,20,'#ffdc92');
      text(ctx,line.body,28,line.who?531:522,894,23,'#fff6df');
    }else if(s.options){
      text(ctx,s.body,28,503,890,20,'#ffdc92');
      text(ctx,s.options.map(([v],i)=>'ＡＳＤＦ'[i]+'　'+v).join('　　 '),28,550,900,20,'#fff6df');
    }
  }
  function redraw(){
    const beat=entries[index],p=Number($('position').value)/100;
    paint(canvas,beat,p);
    $('cue').textContent=beat.step.cue+(beat.step.motion.duration?'　'+Math.round(p*100)+'%':'');
  }
  function select(i){
    if(i<0||i>=entries.length)return;
    index=i;
    const {step,frame}=entries[i];
    $('status').textContent='';
    $('title').textContent=step.shot?.title||frame.place;
    $('place').textContent=frame.place;
    $('count').textContent=pad(i+1)+' / '+pad(entries.length);
    $('prev').disabled=i===0;$('next').disabled=i===entries.length-1;
    $('position').disabled=$('reset').disabled=!step.motion.duration;
    $('position').value=100*(step.shot?.progress??1);
    for(const b of list.children)b.setAttribute('aria-current',String(b===list.children[i]));
    const b=list.children[i],top=b.offsetTop-list.offsetTop;
    if(top<list.scrollTop||top+b.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=top-12;
    redraw();
  }
  function show(ch,full=false,cue){
    chapter=ch;all=full;
    const reel=reels[ch];
    entries=all?reel.beats:reel.shots;
    list.className=all?'all':'';
    list.replaceChildren();
    $('all').textContent=all?'想定図に戻る':'全場面';
    $('all').setAttribute('aria-pressed',String(all));
    [...$('chapters').children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===ch)));
    entries.forEach((beat,i)=>{
      const button=document.createElement('button'),label=document.createElement('span');
      const small=document.createElement('small');
      small.textContent=pad(i+1)+(all?'　'+beat.step.op:'');
      label.append(small,caption(beat.step));
      if(!all){
        const thumb=document.createElement('canvas');
        thumb.width=960;thumb.height=456;
        paint(thumb,beat);button.append(thumb);
      }
      button.append(label);button.onclick=()=>select(i);list.append(button);
    });
    const pos=reel.beats.findIndex(b=>b.step.cue===cue);
    select(Math.max(0,entries.findLastIndex(b=>reel.beats.indexOf(b)<=pos)));
  }
  async function init(){
    await Promise.all([AkaneArt.load(),document.fonts.load('23px Dot')]);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    reels=AkanePrologue.map((scene,i)=>{
      const tab=document.createElement('button');
      tab.textContent=scene.title;
      tab.onclick=()=>show(i);
      $('chapters').append(tab);
      return ScenarioPlayer.rehearse(scene,i,reduced);
    });
    $('prev').onclick=()=>select(index-1);
    $('next').onclick=()=>select(index+1);
    $('reset').onclick=()=>select(index);
    $('position').oninput=redraw;
    $('all').onclick=()=>show(chapter,!all,entries[index].step.cue);
    const local=location.protocol==='file:'&&!window.ON_ART;
    if(local)$('save').textContent='印刷 / PDF';
    $('save').onclick=()=>{
      if(local)return print();
      const a=document.createElement('a');
      a.download='akane-'+(chapter+1)+'-'+entries[index].step.cue+'.png';
      a.href=canvas.toDataURL();a.click();
    };
    document.addEventListener('keydown',e=>{
      if(e.target=== $('position')||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='ArrowLeft')select(index-1);
      if(e.key==='ArrowRight')select(index+1);
    });
    show(0);
    return reels;
  }
  const ready=init();
  ready.catch(e=>{$('status').textContent='想定図を読み込めませんでした。'+e.message;console.error(e)});
  return {ready,paint,show,select};
})();
