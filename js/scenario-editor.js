'use strict';
const ScenarioEditor=(()=>{
  // Temporary buffers live only in this tab, including while looking at the API.
  const drafts=new Map(),imports=[];
  const key=scene=>scene.stage+' '+scene.title;
  const layout=`
    <div class="se-top">
      <h2><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 9h18v11H3zM3 9l-1-4 18-4 1 4zM7 4l3 3m3-4 3 3M10 12l5 2.5-5 2.5z"/></svg>台本エディター</h2>
      <select id="se-person" aria-label="シナリオを選ぶ"></select>
      <select id="se-scene" aria-label="編集する場面"></select>
      <input hidden type="file" id="se-file" multiple accept=".txt,.js,.onsen,.scenario,.json,text/plain">
      <button id="se-open" title="UTF-8の台本を選ぶか、この画面にドロップ">台本を開く</button>
      <span class="se-hint">編集はこのタブだけ</span>
      <button id="se-close" aria-label="エディターを閉じる">閉じる　×</button>
    </div>
    <div class="se-work">
      <section class="se-preview" aria-label="動作プレビュー">
        <div class="se-nav">
          <button id="se-prev" aria-label="前の命令">‹</button>
          <select id="se-cue" aria-label="再生する命令"></select>
          <button id="se-next" aria-label="次の命令">›</button>
        </div>
        <div class="se-film">
          <canvas id="se-stage" width="960" height="456" aria-label="台本の動作"></canvas>
          <div class="se-caption"><b id="se-speaker"></b><span id="se-line"></span></div>
        </div>
        <div class="se-progress">
          <input id="se-time" type="range" min="0" step="1" aria-label="再生位置">
          <output id="se-clock"></output>
        </div>
        <div class="se-controls">
          <button id="se-restart" aria-label="範囲の先頭から再生" title="先頭から再生（Ctrl + Enter）">↺</button>
          <button id="se-play">再生</button>
          <select id="se-scope" aria-label="再生範囲">
            <option value="line">この命令</option><option value="tail">ここから最後まで</option><option value="all">台本全体</option>
          </select>
          <select id="se-rate" aria-label="再生速度"><option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>
          <label><input id="se-loop" type="checkbox" checked> ループ</label>
        </div>
        <div class="se-positions">
          <div class="se-sub"><b>足元の座標</b><span id="se-pointer">画面上で位置を確認</span></div>
          <div id="se-cast"></div>
        </div>
      </section>
      <section class="se-panel" aria-label="台本の編集">
        <div class="se-tools">
          <b id="se-title">スクリプト</b>
          <button id="se-restore">元に戻す</button>
          <button id="se-copy">命令をコピー</button>
          <button id="se-full">全文コピー</button>
        </div>
        <div class="se-pad">
          <div id="se-marker"></div>
          <div id="se-gutter" aria-hidden="true"></div>
          <pre id="se-ink" aria-hidden="true"></pre>
          <textarea id="se-script" aria-label="シナリオスクリプト" wrap="soft" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea>
        </div>
        <div class="se-status">
          <button id="se-error" hidden title="該当の行へ移動"></button>
          <span id="se-info" role="status"></span><span id="se-pos"></span>
        </div>
        <p class="se-note">行を選ぶとその動作を再生。複数行を選択するとまとめて再生できます。<br>Ctrl / ⌘ + Enter で先頭から再生　·　Ctrl / ⌘ + V で貼り付け</p>
      </section>
    </div>`;
  function open(scene=AkanePrologue[0],cue,through,onClose){
    if(document.getElementById('scenarioEditor'))return;
    const dlg=document.createElement('dialog');
    dlg.id='scenarioEditor';dlg.setAttribute('aria-label','台本エディター');
    dlg.innerHTML=layout;
    const $=id=>dlg.querySelector('#se-'+id),box=$('script'),ink=$('ink'),gutter=$('gutter');
    const samples=[ScenarioInspector.practice(0),ScenarioInspector.basics(2),
      ScenarioInspector.entrance(48),ScenarioInspector.ensemble().scene];
    const initial=Scenario.definition(scene).person??(AkanePrologue.includes(scene)?2:0);
    if(!initial&&!samples.some(s=>key(s)===key(scene)))samples.push(scene);
    const pad=n=>String(n).padStart(2,'0');
    residents.forEach(({name},i)=>$('person').add(new Option(pad(i+1)+'　'+name,i+1)));
    $('person').add(new Option('動作サンプル',0));
    const catalog=new Map();
    function group(k){
      if(imports.length&&!$('person').querySelector('[value="-1"]'))$('person').add(new Option('読み込んだ台本',-1));
      $('person').value=String(k);catalog.clear();$('scene').replaceChildren();
      const list=k<0?imports:k?ScenarioPreview.scenes(k):samples;
      for(const [i,s] of list.entries()){
        catalog.set(key(s),s);
        $('scene').add(new Option((k>0?pad(i+1)+'　':'')+s.title,key(s)));
      }
    }
    group(initial);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas=$('stage'),ctx=canvas.getContext('2d');
    // Paint offscreen first so a typo can never replace a valid preview with a partial one.
    const buffer=document.createElement('canvas');
    buffer.width=960;buffer.height=456;
    const pen=buffer.getContext('2d');
    let compiled,original,lines=[],tops=[],from=0,to=0,first=0,last=0,current=-1;
    let running=false,raf=0,stamp=0,idle=0,time=0,span=0,delay=0,composing=false,failed=false;
    let resetTimer=0,toast=0,measuredWidth=0,pasteFrom,revision=0;
    const pretty=ms=>(ms/1000).toFixed(2);
    function say(text,brief=false){
      clearTimeout(toast);
      $('info').textContent=text;
      if(brief)toast=setTimeout(status,2500);
    }
    function status(){
      if(failed)return;
      say((box.value===original?'原稿':'編集中')+'　·　'+compiled.rows.length+' 命令');
    }
    function lineAt(offset){
      let a=0,b=lines.length;
      while(b-a>1){const i=(a+b)>>1;if(lines[i]<=offset)a=i;else b=i}
      return a;
    }
    function sync(){
      ink.scrollTop=gutter.scrollTop=box.scrollTop;
      ink.scrollLeft=box.scrollLeft;
      const top=tops[Number($('marker').dataset.index)]??0;
      $('marker').style.transform='translateY('+(top-box.scrollTop)+'px)';
      $('marker').style.height=(tops[Number($('marker').dataset.end)]-top)+'px';
    }
    function measure(){
      const recenter=measuredWidth&&measuredWidth!==box.clientWidth&&document.activeElement!==box;
      measuredWidth=box.clientWidth;
      ink.style.width=box.clientWidth+'px';
      const nodes=Array.from(ink.children);
      tops=nodes.map(node=>node.offsetTop);
      if(nodes.length)tops.push(tops.at(-1)+nodes.at(-1).offsetHeight);
      gutter.replaceChildren(...nodes.map((_,i)=>{
        const n=document.createElement('div');
        n.textContent=i+1;n.style.height=tops[i+1]-tops[i]+'px';return n;
      }));
      if(recenter&&current>=0&&!failed){
        const row=compiled.rows[current];
        mark(row.from,row.end,true);
      }else sync();
    }
    function highlight(){
      const text=box.value;
      lines=[0];
      for(const m of text.matchAll(/\n/g))lines.push(m.index+1);
      const fragment=document.createDocumentFragment();
      let row=document.createElement('div');fragment.append(row);
      function append(s,cls){
        s.split('\n').forEach((piece,i)=>{
          if(i){row=document.createElement('div');fragment.append(row)}
          if(!piece)return;
          if(!cls){row.append(piece);return}
          const el=document.createElement('span');
          el.className=cls;el.textContent=piece;row.append(el);
        });
      }
      let end=0;
      for(const m of text.matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|s\.\w+|Scenario\.define|\b(?:const|true|false|null)\b|-?(?:\d+\.?\d*|\.\d+)/g)){
        const value=m[0];
        append(text.slice(end,m.index));
        append(value,value[0]==='/'?'se-comment':/^['"]/.test(value)?'se-string':/^[-.\d]/.test(value)?'se-num':'se-fn');
        end=m.index+value.length;
      }
      append(text.slice(end));ink.replaceChildren(fragment);
      measure();
    }
    function mark(a,b=a,center=false){
      const line=lineAt(a),count=lineAt(Math.max(a,b-1))-line+1;
      $('pos').textContent=(line+1)+(count>1?'–'+(line+count):'')+' 行';
      $('marker').dataset.index=line;
      $('marker').dataset.end=line+count;
      if(center){
        box.scrollTop=Math.max(0,tops[line]-box.clientHeight*.36);
        box.scrollLeft=0;
      }
      sync();
    }
    function remember(){
      drafts.set(key(scene),{text:box.value,cue:compiled?.rows[current]?.step.cue});
    }
    function play(on){
      cancelAnimationFrame(raf);raf=0;stamp=0;running=on&&!failed;
      $('play').textContent=running?'Ⅱ 停止':'▶ 再生';
      if(running)raf=requestAnimationFrame(tick);
    }
    function error(e){
      failed=true;play(false);
      const at=e.at??0;
      $('error').hidden=false;
      $('error').textContent=(lineAt(at)+1)+' 行　'+e.message;
      $('error').onclick=()=>{box.focus();box.setSelectionRange(at,at);mark(at,at,true)};
      dlg.classList.add('se-invalid');mark(at);
      say('直前のプレビューを保持中');
    }
    function tick(now){
      if(!running)return;
      const dt=stamp?Math.min(100,now-stamp)*Number($('rate').value):0;
      stamp=now;time+=dt;idle+=dt;
      if(time>=span){
        if($('loop').checked){
          const period=span+(first===last?Math.max(350,1350-span):0);
          if(time>=period)time%=period;
        }
        else {time=span;play(false)}
      }
      paint();
      if(running)raf=requestAnimationFrame(tick);
    }
    function paint(){
      const rows=compiled.rows;
      let i=first,ms=Math.min(time,span);
      while(i<last&&ms>=rows[i].ms)ms-=rows[i++].ms;
      const row=rows[i],{step,beat}=row;
      const duration=beat.step.motion.duration;
      const p=duration&&!step.visit&&!row.meta?Math.min(1,ms/duration):1;
      try{
        pen.reset();
        ScenarioPreview.draw(pen,beat,p,row.meta?6000:ms,idle);
        ctx.drawImage(buffer,0,0);
      }catch(e){
        error({at:row.from,message:'描画できません。背景・姿の名前を確認してください。 '+e.message});return;
      }
      if(current!==i){
        current=i;
        $('cue').value=String(i);
        $('prev').disabled=i===0;$('next').disabled=i===rows.length-1;
        mark(row.from,row.end);
        if(document.activeElement!==box&&first!==last){
          const y=tops[lineAt(row.from)];
          if(y<box.scrollTop||y>box.scrollTop+box.clientHeight-48)mark(row.from,row.end,true);
        }
        $('speaker').textContent=step.who||beat.frame.place||compiled.scene.title;
        $('line').textContent=step.visit?'フィールド移動を省略':step.encounter?'通常戦闘の開始位置のみ表示':
          step.options?[step.body,...step.options.map(o=>o[0])].join('　／　'):
          step.body||step.shot?.title||row.title||ScenarioInspector.labels[step.op]||step.op;
        dlg.querySelector('.se-positions').hidden=beat.person===1;
        $('cast').replaceChildren();
        for(const id of Object.keys(beat.frame.cast)){
          if(step.world&&!Object.hasOwn(step.world.names,id))continue;
          const a=document.createElement('span'),v=document.createElement('code');
          a.append(step.world?step.world.names[id]+' ('+id+') ':id+' ',v);v.dataset.actor=id;
          $('cast').append(a);
        }
      }
      for(const v of $('cast').querySelectorAll('code')){
        const id=v.dataset.actor;
        const at=EpisodeStage.sample(beat.step.motion,id,p,beat.prev.cast[id],beat.frame.cast[id],reduced);
        const pos=at?Math.round(at.x)+', '+Math.round(at.y):'—';
        if(v.textContent!==pos)v.textContent=pos;
      }
      $('time').value=time;
      $('clock').textContent=pretty(Math.min(time,span))+' / '+pretty(span)+' s';
    }
    function start(a,b=a,center=false,auto=true,photo=null){
      if(failed||!compiled)return;
      const rows=compiled.rows;
      from=a;to=b;
      $('scope').options[0].textContent=a===b?'この命令':'選択範囲・'+(b-a+1)+'命令';
      first=$('scope').value==='all'?0:a;
      last=$('scope').value==='line'?b:rows.length-1;
      span=0;
      for(let i=first;i<=last;i++)span+=rows[i].ms;
      $('time').max=span;
      current=-1;
      time=photo!=null&&first===last?photo*rows[a].ms:!auto&&reduced?rows[first].ms:0;
      play(false);paint();
      if(center&&!failed){
        const row=rows[first];
        box.setSelectionRange(row.from,row.from);
        mark(row.from,row.end,true);
      }
      play(auto&&photo==null);
    }
    function seek(i){
      if(!compiled||failed)return;
      if(i<0||i>=compiled.rows.length)return;
      if($('scope').value==='all')$('scope').value='tail';
      start(i,i,true,!reduced);
    }
    function atCursor(force=false,paste){
      if(composing||failed||delay||!compiled)return;
      const {calls,rows}=compiled;
      const a=paste??box.selectionStart,b=box.selectionEnd;
      const picked=calls.filter(c=>c.end>a&&c.from<b);
      if(!picked.length&&a<calls[0].from&&current>=0&&current<rows.length){
        if(force)start(current,current,false,!reduced);
        return;
      }
      const call=picked[0]||calls.find(c=>c.end>=a)||calls.at(-1);
      const begin=call.pos,end=picked.at(-1)?.pos??begin;
      $('copy').textContent=box.selectionStart===b?'命令をコピー':'選択をコピー';
      if(!force&&from===begin&&to===end&&current===begin&&call.op!=='shot')return;
      if($('scope').value==='all'||begin!==end)$('scope').value='line';
      start(begin,end,false,!reduced,call.op==='shot'&&begin===end?rows[begin].step.shot?.progress:null);
    }
    async function update(target){
      const token=++revision;
      if(!delay)highlight();
      clearTimeout(delay);delay=0;
      try{
        const result=ScenarioDraft.compile(box.value,scene.fallback||Scenario.definition(scene),AkanePrologue.indexOf(scene)===1?1:0);
        failed=true;say('背景と人物を準備中…');
        await ScenarioPreview.load(result.person||2);
        if(token!==revision||!dlg.open)return;
        compiled=result;failed=false;
        dlg.classList.remove('se-invalid');$('error').hidden=true;
        $('cue').replaceChildren(...result.rows.map(({step,title},i)=>{
          const text=step.shot?.title||title||step.body||step.place||ScenarioInspector.labels[step.op]||'';
          return new Option((result.person?'':pad(i+1)+'  ')+step.cue+'　'+text,i);
        }));
        status();
        if(target!=null)seek(typeof target==='number'?Math.min(result.rows.length-1,target):Math.max(0,result.rows.findIndex(r=>r.step.cue===target)));
        else atCursor(true,pasteFrom);
      }catch(e){if(token===revision)error(e)}
      finally{if(token===revision)pasteFrom=undefined}
    }
    function cancelReset(){
      clearTimeout(resetTimer);resetTimer=0;$('restore').textContent='原稿に戻す';
    }
    function load(s,id){
      cancelReset();play(false);
      clearTimeout(delay);delay=0;
      scene=s;$('scene').value=key(s);
      const draft=drafts.get(key(s));
      original=s.input??ScenarioDraft.source(s);
      box.value=draft?.text??original;
      box.scrollTop=box.scrollLeft=0;$('scope').value='line';$('copy').textContent='命令をコピー';
      return update(id??draft?.cue??'');
    }
    $('restore').onclick=()=>{
      if(!resetTimer){
        $('restore').textContent='編集を破棄？';resetTimer=setTimeout(cancelReset,3500);return;
      }
      drafts.delete(key(scene));load(scene,compiled?.rows[current]?.step.cue);
    };
    $('scene').onchange=e=>{remember();load(catalog.get(e.target.value))};
    $('person').onchange=()=>{remember();group(Number($('person').value));load(catalog.values().next().value)};
    async function read(files){
      if(!files.length)return;
      const entries=[];
      try{
        const scripts=files.filter(file=>file.name!=='common.json');
        if(!scripts.length)throw Error('プレビューするヒロインの台本を選んでください。');
        for(const file of scripts){
          if(file.size>8000000)throw Error('台本は1ファイル8 MBまでです。');
          const text=(await file.text()).replace(/\r\n?/g,'\n');
          const {pages}=ScenarioBook.split(text);
          const add=(title,input)=>{
            if(!input.trim())throw Error('台本が空です。');
            entries.push({title,stage:'file'+(imports.length+entries.length),input:input.trim(),
              fallback:scene.fallback||Scenario.definition(scene)});
          };
          if(!pages.length)add(file.name,text);
          else for(const page of pages)add(page.name,page.text);
        }
        remember();imports.push(...entries);group(-1);await load(entries[0]);
        if(!failed)say(entries.length+' 場面を読み込みました',true);
      }catch(e){say(e.message,true)}
    }
    $('open').onclick=()=>$('file').click();
    $('file').onchange=()=>{read(Array.from($('file').files));$('file').value=''};
    dlg.ondragover=e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();dlg.classList.add('se-drop')}};
    dlg.ondragleave=e=>{if(!dlg.contains(e.relatedTarget))dlg.classList.remove('se-drop')};
    dlg.ondrop=e=>{
      dlg.classList.remove('se-drop');
      if(e.dataTransfer.files.length){e.preventDefault();read(Array.from(e.dataTransfer.files))}
    };
    $('cue').onchange=e=>seek(Number(e.target.value));
    $('prev').onclick=()=>seek(current-1);$('next').onclick=()=>seek(current+1);
    $('scope').onchange=()=>start(from,to,false,true);
    $('restart').onclick=async()=>{if(delay)await update();if(!failed){time=0;paint();play(true)}};
    $('play').onclick=()=>{
      if(failed)return;
      if(time>=span)time=0;
      play(!running);
    };
    $('time').oninput=e=>{
      if(failed)return;
      play(false);time=Number(e.target.value);paint();
    };
    canvas.onpointermove=canvas.onpointerdown=e=>{
      if(!compiled||current<0)return;
      const rect=canvas.getBoundingClientRect(),{beat}=compiled.rows[current];
      if(beat.person===1)return;
      const [x,y,z]=beat.frame.cam;
      const u=(e.clientX-rect.left)*960/rect.width,v=(e.clientY-rect.top)*456/rect.height;
      const cx=clamp(x,480/z,960-480/z),cy=clamp(y,228/z,536-228/z);
      $('pointer').textContent='x '+Math.round(cx+(u-480)/z)+'　y '+Math.round(cy+(v-228)/z);
    };
    async function copy(all){
      const [a,b]=[box.selectionStart,box.selectionEnd];
      if(delay)await update();
      const row=compiled?.calls.find(c=>c.pos===current&&a>=c.from&&a<=c.end)||
        compiled?.calls.find(c=>c.pos===current);
      const part=all?[0,box.value.length]:a!==b?[a,b]:!failed&&row?[row.from,row.end]:[lines[lineAt(a)],lines[lineAt(a)+1]??box.value.length];
      const text=box.value.slice(...part);
      try{
        await navigator.clipboard.writeText(text);
      }catch{
        const top=box.scrollTop,left=box.scrollLeft;
        box.focus({preventScroll:true});box.setSelectionRange(...part);
        let ok=false;
        try{ok=document.execCommand('copy')}catch{}
        if(!ok){say('選択済みです。Ctrl / ⌘ + C でコピーしてください。');return}
        box.setSelectionRange(a,b);box.scrollTop=top;box.scrollLeft=left;
      }
      say('コピーしました　'+text.length+' 文字',true);
    }
    $('full').onclick=()=>copy(true);$('copy').onclick=()=>copy(false);
    box.onscroll=sync;
    box.onpaste=e=>{
      const text=e.clipboardData?.getData('text/plain');
      if(text&&/^\/\/ @scene[ \t]+/m.test(text)){
        e.preventDefault();read([new File([text],'貼り付けた台本.txt')]);
      }
    };
    box.onbeforeinput=e=>{pasteFrom=e.inputType==='insertFromPaste'?box.selectionStart:undefined};
    box.oncompositionstart=()=>{composing=true;clearTimeout(delay);delay=0;play(false)};
    box.oncompositionend=()=>{composing=false;edit()};
    function edit(){
      revision++;cancelReset();play(false);highlight();
      if(composing)return;
      clearTimeout(delay);delay=setTimeout(()=>update(),220);
    }
    box.oninput=edit;
    box.onclick=()=>atCursor(true);
    box.onkeyup=e=>{if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Home','End','PageUp','PageDown'].includes(e.key))atCursor()};
    box.onselect=()=>{if(document.activeElement===box)$('copy').textContent=box.selectionEnd>box.selectionStart?'選択をコピー':'命令をコピー'};
    dlg.onkeydown=e=>{
      e.stopPropagation();
      if(e.isComposing||composing)return;
      if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){
        e.preventDefault();if(!delay)atCursor(true);$('restart').click();
      }
    };
    dlg.onkeyup=e=>e.stopPropagation();
    const resize=new ResizeObserver(measure);
    dlg.onclose=()=>{
      resize.disconnect();remember();play(false);clearTimeout(delay);clearTimeout(toast);clearTimeout(resetTimer);
      dlg.remove();onClose?.();
    };
    $('close').onclick=()=>dlg.close();
    document.body.append(dlg);dlg.showModal();
    resize.observe(box);
    load(scene,cue).then(()=>{
      if(through&&!failed&&compiled){
        const end=compiled.rows.findIndex(r=>r.step.cue===through);
        if(end>from)start(from,end,true,!reduced);
      }
    });
  }
  return {open};
})();
