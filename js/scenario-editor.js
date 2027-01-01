'use strict';
const ScenarioEditor=(()=>{
  // One draft per heroine. All navigation uses offsets into that same textarea.
  const drafts=new Map(),imports=[],books=[],trials=new Map();
  const label=(op,step)=>step?.embrace?'麦を抱きしめて離れる':ScenarioInspector.labels[op]||op;
  const key=scene=>scene.stage+' '+scene.title;
  const layout=`
    <div class="se-top">
      <h2><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 9h18v11H3zM3 9l-1-4 18-4 1 4zM7 4l3 3m3-4 3 3M10 12l5 2.5-5 2.5z"/></svg>台本エディター</h2>
      <nav class="se-tabs" aria-label="作業モード">
          <button id="se-live" aria-pressed="true">台本編集</button>
          <button id="se-trial" aria-pressed="false" title="選択中の命令から本編と同じ操作で進める">本編操作</button>
          <button id="se-api" aria-pressed="false">API 実行</button>
      </nav>
      <select id="se-person" aria-label="シナリオを選ぶ"></select>
      <select id="se-scene" aria-label="編集する場面"></select>
      <input hidden type="file" id="se-file" multiple accept=".txt,.js,.onsen,.scenario,.json,text/plain">
      <button id="se-open" title="UTF-8の台本を選ぶか、この画面にドロップ">台本を開く</button>
      <button id="se-close" title="閉じる（Esc）" aria-label="エディターを閉じる"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M4 16L16 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    </div>
    <div class="se-work">
      <section class="se-left" aria-label="動作プレビュー">
        <div id="se-examples" hidden></div>
        <div id="se-player" hidden>
          <div class="se-jump">
            <button id="se-here">選択行から</button>
            <button id="se-head">場面の先頭から</button>
            <select id="se-fights" aria-label="戦闘を選んで開始"></select>
          </div>
          <div id="se-frame"></div>
          <div class="se-readout"><b id="se-state"></b><span id="se-place"></span></div>
          <div id="se-help"></div>
          <p id="se-dirty" hidden>台本を編集中です。「選択行から」または「場面の先頭から」で変更を反映します。</p>
          <p class="se-note">試遊用のデータで進みます。本編のセーブには影響しません。</p>
        </div>
        <div class="se-preview" id="se-preview">
        <div class="se-nav">
          <select id="se-filter" aria-label="API 命令で絞り込み"></select>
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
            <option value="line">この命令</option><option value="page">この場面</option><option value="tail">ここから最後まで</option><option value="all">全場面</option>
          </select>
          <select id="se-rate" aria-label="再生速度"><option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>
          <label><input id="se-loop" type="checkbox" checked> ループ</label>
        </div>
        <div class="se-step">
          <code id="se-method"></code><span id="se-mode"></span>
          <button id="se-before">実行前</button>
          <button id="se-backframe" aria-label="1コマ戻る">−1コマ</button>
          <button id="se-forwardframe" aria-label="1コマ進む">＋1コマ</button>
          <button id="se-after">実行後</button>
        </div>
        <div class="se-positions">
          <div class="se-sub"><b>足元の座標</b><span id="se-pointer">画面上で位置を確認</span></div>
          <div id="se-cast"></div>
        </div>
        </div>
      </section>
      <div id="se-split" class="se-divider" role="separator" aria-label="左右のパネル幅" aria-orientation="vertical" tabindex="0"></div>
      <section id="se-catalogue" hidden aria-label="API 一覧"></section>
      <section class="se-panel" aria-label="台本の編集">
        <div class="se-tools">
          <b id="se-title">スクリプト</b>
          <button id="se-restore">元に戻す</button>
          <button id="se-copy">命令をコピー</button>
          <button id="se-full">全文コピー</button>
          <button id="se-paste" title="クリップボードの全文で置き換え">全文貼り付け</button>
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
        <p class="se-note">行を選ぶとその動作を再生します。複数行を選択するとまとめて再生できます。<br>Ctrl / ⌘ + Enter で再生　·　Ctrl / ⌘ + A で全文選択</p>
      </section>
    </div>`;
  // Store the reader's split ratios on the editor, outside the API fragment.
  // There is no write on input, on playback or when the cast changes.
  function divider(bar,editor,outer){
    const host=bar.parentElement;
    const stacked=matchMedia('(max-width:850px)');
    const lo=outer?32:25,hi=outer?68:76;
    let drag=null,vertical,axis,prop;
    function orient(){
      drag=null;
      vertical=outer&&!stacked.matches;
      axis=vertical?'clientX':'clientY';
      prop=vertical?'--se-left':outer?'--se-top':'--se-list';
      bar.setAttribute('aria-orientation',vertical?'vertical':'horizontal');
      if(outer)bar.setAttribute('aria-label',vertical?'左右のパネル幅':'プレビューと一覧の高さ');
      describe();
    }
    function geometry(){
      const rect=host.getBoundingClientRect(),edge=bar.getBoundingClientRect();
      const size=vertical?rect.width:rect.height;
      const offset=vertical?edge.left-rect.left+edge.width/2:edge.top-rect.top+edge.height/2;
      return {size,percent:100*offset/size};
    }
    function describe(){
      if(bar.offsetWidth)bar.setAttribute('aria-valuenow',Math.round(geometry().percent));
    }
    function change(value){
      if(value==null)editor.style.removeProperty(prop);
      else editor.style.setProperty(prop,Math.max(lo,Math.min(hi,value))+'%');
      describe();
    }
    bar.setAttribute('aria-valuemin',lo);
    bar.setAttribute('aria-valuemax',hi);
    bar.title='ドラッグまたは矢印キーで調整　ダブルクリックで元の比率に戻す';
    bar.onpointerdown=e=>{
      if(e.button!==0||drag)return;
      drag={...geometry(),at:e[axis],id:e.pointerId};
      bar.setPointerCapture(e.pointerId);
      bar.focus({preventScroll:true});
    };
    bar.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      change(drag.percent+100*(e[axis]-drag.at)/drag.size);
    };
    bar.onlostpointercapture=()=>{drag=null};
    bar.ondblclick=()=>change(null);
    bar.onkeydown=e=>{
      const less=vertical?'ArrowLeft':'ArrowUp',more=vertical?'ArrowRight':'ArrowDown';
      if(![less,more,'Home','End','Enter'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      change(e.key==='Enter'?null:e.key==='Home'?lo:e.key==='End'?hi:
        geometry().percent+(e.key===less?-2:2));
    };
    bar.onfocus=describe;
    orient();
    if(outer){
      stacked.addEventListener('change',orient);
      editor.addEventListener('close',()=>stacked.removeEventListener('change',orient),{once:true});
    }
  }
  // The standalone editor is the page. Only an explicit in-context action
  // (in the game or storyboard) needs a dialog and a return callback.
  function open(scene,cue,onClose,inspect){
    mount({scene,cue,onClose,inspect});
  }
  function mount({scene,cue,through,onClose,inspect,page=false}){
    if(document.getElementById('scenarioEditor'))return;
    const dlg=document.createElement(page?'main':'dialog');
    const active=()=>dlg.isConnected&&(page||dlg.open);
    function leave(){
      if(!page)dlg.close();
      else if(detachApi||stopGame){live();$('live').focus({preventScroll:true})}
    }
    dlg.id='scenarioEditor';dlg.setAttribute('aria-label','台本エディター');
    dlg.innerHTML=layout;
    const $=id=>dlg.querySelector('#se-'+id),box=$('script'),ink=$('ink'),gutter=$('gutter');
    const initial=Scenario.definition(scene).person??0;
    if(!initial)trials.set(key(scene),scene);
    const pad=n=>String(n).padStart(2,'0');
    residents.forEach(({name},i)=>$('person').add(new Option(pad(i+1)+'　'+name,i+1)));
    if(trials.size)$('person').add(new Option('読み込んだ場面',0));
    let person=initial,docKey,detachApi=null,visible=[],lastPage=-1;
    const list=()=>person<0?imports:[...trials.values()];
    function registerBook(entry,index){
      $('person').add(new Option('読込 · '+entry.title,-2-index));
    }
    books.forEach(registerBook);
    function group(k){
      if(imports.length&&!$('person').querySelector('[value="-1"]'))$('person').add(new Option('読み込んだ台本',-1));
      person=k;$('person').value=String(k);
      $('scene').replaceChildren();
      const items=k>0?ScenarioPreview.scenes(k):k<-1?[]:list();
      items.forEach((s,i)=>$('scene').add(new Option((k>0?pad(i+1)+'　':'')+s.title,i)));
    }
    group(initial);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas=$('stage'),ctx=canvas.getContext('2d');
    // Paint offscreen first so a typo can never replace a valid preview with a partial one.
    const buffer=document.createElement('canvas');
    buffer.width=960;buffer.height=456;
    const pen=buffer.getContext('2d');
    let stopGame,gameText,gameAt;
    let compiled,original,lines=[],painted=[],tops=[],from=0,to=0,first=0,last=0,current=-1;
    let running=false,raf=0,stamp=0,idle=0,time=0,span=0,delay=0,composing=false,failed=false;
    let resetTimer=0,toast=0,measuredWidth=0,pasteFrom,replacement,revision=0;
    const pretty=ms=>(ms/1000).toFixed(2);
    function say(text,brief=false){
      clearTimeout(toast);
      $('info').textContent=text;
      if(brief)toast=setTimeout(status,2500);
    }
    function status(){
      if(failed)return;
      say((box.value===original?'原稿':'編集中')+'　·　'+compiled.pages.length+' 場面　'+compiled.calls.length+' 命令　·　'+box.value.length.toLocaleString('ja-JP')+' 文字');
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
      const offsets=nodes.map(node=>node.offsetTop);
      if(nodes.length)offsets.push(offsets.at(-1)+nodes.at(-1).offsetHeight);
      // Keep the line numbers when an edit has not changed the wrapping.
      if(tops.length!==offsets.length||offsets.some((v,i)=>v!==tops[i])){
        tops=offsets;
        gutter.replaceChildren(...nodes.map((_,i)=>{
          const n=document.createElement('div');
          n.textContent=i+1;n.style.height=tops[i+1]-tops[i]+'px';return n;
        }));
      }
      if(recenter&&current>=0&&!failed){
        const row=compiled.rows[current];
        mark(row.from,row.end,true);
      }else sync();
    }
    function highlight(){
      const parts=box.value.split('\n');
      lines=[0];
      for(let i=1;i<parts.length;i++)lines.push(lines[i-1]+parts[i-1].length+1);
      // Re-tokenize only the edited lines unless a comment can span lines.
      let head=0,tail=0;
      const n=Math.min(parts.length,painted.length);
      if(!parts.some(s=>s.includes('/*'))&&!painted.some(s=>s.includes('/*'))){
        while(head<n&&parts[head]===painted[head])head++;
        while(tail<n-head&&parts.at(-tail-1)===painted.at(-tail-1))tail++;
      }
      const text=parts.slice(head,parts.length-tail).join('\n');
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
      append(text.slice(end));
      const after=ink.children[painted.length-tail]||null;
      if(!head&&!tail)ink.replaceChildren();
      else while(ink.children.length>head+tail)ink.children[head].remove();
      if(head+tail<parts.length)ink.insertBefore(fragment,after);
      painted=parts;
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
      if(docKey)drafts.set(docKey,{text:box.value,index:current,scroll:box.scrollTop,
        start:box.selectionStart,end:box.selectionEnd});
    }
    function play(on){
      cancelAnimationFrame(raf);raf=0;stamp=0;running=on&&!failed&&!detachApi&&!stopGame;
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
        if(lastPage!==row.page&&compiled.person>0){
          $('scene').value=String(row.page);
          lastPage=row.page;
        }
        if(!visible.includes(i))filter('');
        $('cue').value=String(i);
        $('prev').disabled=i===visible[0];$('next').disabled=i===visible.at(-1);
        $('method').textContent='s.'+step.op;
        $('method').title=label(step.op,step);
        if(!stopGame)$('mode').textContent=label(step.op,step);
        mark(row.from,row.end);
        if(document.activeElement!==box&&first!==last){
          const y=tops[lineAt(row.from)];
          if(y<box.scrollTop||y>box.scrollTop+box.clientHeight-48)mark(row.from,row.end,true);
        }
        $('speaker').textContent=step.who||beat.frame.place||compiled.pages[row.page].title;
        $('line').textContent=step.visit?'フィールド移動を省略':step.encounter||step.duelKey?'「本編操作」でこの戦闘を開始できます。':
          step.options?[step.body,...step.options.map(o=>o[0])].join('　／　'):
          step.body||step.shot?.title||row.title||label(step.op,step);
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
        const pair=beat.step.embrace,cast=beat.frame.cast;
        const at=!reduced&&p<1&&pair?.partner===id?AkaneArt.embraceAt(cast[pair.id],cast[id],p):
          EpisodeStage.sample(beat.step.motion,id,p,beat.prev.cast[id],cast[id],reduced);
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
      const scope=$('scope').value,page=compiled.pages[rows[a].page];
      first=scope==='all'?0:scope==='page'?page.first:a;
      last=scope==='line'?b:scope==='page'?page.last:rows.length-1;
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
      if(['all','page'].includes($('scope').value))$('scope').value='line';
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
      if(['all','page'].includes($('scope').value)||begin!==end)$('scope').value='line';
      start(begin,end,false,!reduced,call.op==='shot'&&begin===end?rows[begin].step.shot?.progress:null);
    }
    function filter(op){
      $('filter').value=op;
      const frag=document.createDocumentFragment();
      let group,page=-1;
      visible=[];
      const seen=new Set();
      for(const c of compiled.calls){
        if(op&&c.op!==op||seen.has(c.pos))continue;
        seen.add(c.pos);
        const {step,title}=compiled.rows[c.pos];
        if(c.page!==page){
          page=c.page;group=document.createElement('optgroup');
          group.label=pad(page+1)+'　'+compiled.pages[page].title;frag.append(group);
        }
        const text=step.shot?.title||title||step.body||step.place||label(c.op,step);
        group.append(new Option(step.cue+'　'+text,c.pos));
        visible.push(c.pos);
      }
      $('cue').replaceChildren(frag);
    }
    function atTarget(target){
      if(target.index!=null)return Math.max(0,Math.min(compiled.rows.length-1,target.index));
      const part=compiled.pages[target.page]||compiled.pages[0];
      if(typeof target.cue==='number')return Math.min(part.last,part.first+target.cue);
      const i=part.result.rows.findIndex(r=>r.step.cue===target.cue);
      return part.first+Math.max(0,i);
    }
    async function update(target){
      const token=++revision;
      clearTimeout(delay);delay=0;
      try{
        if((scene.owner||person)===1){
          await ScenarioPreview.load(1);
          if(token!==revision||!active())return;
        }
        const result=ScenarioDocument.compile(box.value,scene.owner||person,scene.fallback||Scenario.definition(scene),compiled);
        failed=true;say('背景と人物を準備中…');
        await ScenarioPreview.load(result.pages[0].result.person||2);
        if(token!==revision||!active())return;
        const op=$('filter').value;
        compiled=result;failed=false;lastPage=-1;
        if(stopGame)fights();
        dlg.classList.remove('se-invalid');$('error').hidden=true;
        if(result.person>0)$('scene').replaceChildren(...result.pages.map((part,i)=>new Option(pad(i+1)+'　'+part.title,i)));
        const methods=[...new Set(result.calls.map(c=>c.op))];
        $('filter').replaceChildren(new Option('全命令',''),...Scenario.commands.map(k=>
          new Option('s.'+k+'　'+label(k)+(methods.includes(k)?'':'　未使用・試す'),k)));
        filter(!target&&methods.includes(op)?op:'');
        status();
        if(target){
          seek(atTarget(target));
          if(target.scroll!=null){
            box.setSelectionRange(target.start,target.end);box.scrollTop=target.scroll;sync();
          }
        }else if(pasteFrom===0&&(!box.selectionEnd||box.selectionEnd===box.value.length)){
          seek(0);
        }else atCursor(true,pasteFrom);
      }catch(e){if(token===revision)error(e)}
      finally{if(token===revision)pasteFrom=undefined}
    }
    function cancelReset(){
      clearTimeout(resetTimer);resetTimer=0;$('restore').textContent='原稿に戻す';
    }
    function load(s,id,page){
      cancelReset();play(false);
      clearTimeout(delay);delay=0;pasteFrom=undefined;
      replacement=null;scene=s;docKey=person>0?'heroine:'+person:key(s);
      const draft=drafts.get(docKey);
      if(person<=0&&!scene.owner)$('scene').value=String(list().indexOf(s));
      original=person>0?ScenarioDocument.original(person):s.input??ScenarioDraft.source(s);
      box.value=draft?.text??original;
      box.scrollTop=box.scrollLeft=0;
      box.setSelectionRange(0,0);$('scope').value='line';$('copy').textContent='命令をコピー';
      $('title').textContent=person>0?ScenarioDocument.names[person-1]:s.title;
      $('title').title=$('title').textContent;
      compiled=null;current=-1;failed=true;
      highlight();
      const ch=page??(Scenario.definition(s).chapter||1)-1;
      return update(id!=null?{page:ch,cue:id}:draft??{page:ch});
    }
    function selectPerson(k,s,id,page){
      remember();
      if(!detachApi||k<=0)live(false);
      group(k);
      return load(s??(k>0?ScenarioPreview.scenes(k)[0]:k<-1?books[-2-k]:list()[0]),id,page);
    }
    $('restore').onclick=()=>{
      if(!resetTimer){
        $('restore').textContent='全文を戻す？';resetTimer=setTimeout(cancelReset,3500);return;
      }
      drafts.delete(docKey);live(false);load(scene,0,lastPage);
    };
    $('scene').onchange=e=>{
      const testing=!!stopGame;
      live(false);
      const i=Number(e.target.value);
      if(person<=0&&!scene.owner){remember();load(list()[i]);return}
      if(failed||delay||!compiled?.pages[i]){
        const p=ScenarioBook.split(box.value).pages[i];
        if(p){box.focus();box.setSelectionRange(p.from,p.from);mark(p.from,p.from,true)}
        return;
      }
      $('scope').value='line';seek(compiled.pages[i].first);
      if(testing)launch();
    };
    $('person').onchange=async e=>{
      // Keep the current panes in place while the next cast loads.
      const api=detachApi,pane=$('catalogue');
      const choice=pane.querySelector('[data-kind][aria-pressed=true]')?.dataset;
      const op=choice?{key:choice.effect,id:pane.querySelector('#api-actor').value,kind:choice.kind}:
        pane.querySelector('#si-op')?.value;
      const target=Number(e.target.value);
      await selectPerson(target);
      if(!api||api!==detachApi||target!==person||!active())return;
      if(failed){live(false);return}
      detachApi();detachApi=null;
      examples(undefined,undefined,op);
    };
    async function read(files){
      if(!files.length)return;
      const entries=[];
      try{
        const scripts=files.filter(file=>file.name!=='common.json');
        if(!scripts.length)throw Error('プレビューするヒロインの台本を選んでください。');
        for(const file of scripts){
          if(file.size>8000000)throw Error('台本は1ファイル8 MBまでです。');
          const text=(await file.text()).replace(/\r\n?/g,'\n');
          const {pages,header}=ScenarioBook.split(text);
          if(header.startsWith('// @heroine')){
            const {person:k}=ScenarioBook.json(header.slice(header.indexOf('\n')));
            if(!Number.isInteger(k)||!GameStory.book(k))throw Error('人物番号を確認してください。');
            entries.push({title:file.name,stage:'file'+(books.length+imports.length+entries.length),input:text,owner:k});
            continue;
          }
          const add=(title,input)=>{
            if(!input.trim())throw Error('台本が空です。');
            entries.push({title,stage:'file'+(books.length+imports.length+entries.length),input:input.trim(),
              fallback:scene.fallback||Scenario.definition(scene)});
          };
          if(!pages.length)add(file.name,text);
          else for(const page of pages)add(page.name,page.text);
        }
        for(const entry of entries){
          if(entry.owner){registerBook(entry,books.length);books.push(entry)}
          else imports.push(entry);
        }
        await selectPerson(entries[0].owner?-2-books.indexOf(entries[0]):-1,entries[0]);
        if(!failed)say((entries[0].owner?compiled.pages.length:entries.length)+' 場面を読み込みました',true);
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
    function pick(i){
      const op=$('filter').value;
      seek(i);
      const cmd=op&&compiled?.calls.find(c=>c.pos===i&&c.op===op);
      if(cmd){
        box.setSelectionRange(cmd.from,cmd.from);mark(cmd.from,cmd.end,true);
        $('method').textContent='s.'+op;$('mode').textContent=label(op);
      }
    }
    $('filter').onchange=()=>{
      if(!compiled||failed)return;
      const op=$('filter').value;
      if(op&&!compiled.calls.some(c=>c.op===op)){
        $('filter').value='';filter('');$('cue').value=String(current);
        examples(undefined,undefined,op);return;
      }
      filter(op);
      pick(visible.includes(current)?current:visible[0]);
    };
    $('cue').onchange=e=>pick(Number(e.target.value));
    $('prev').onclick=()=>pick(visible[visible.indexOf(current)-1]);
    $('next').onclick=()=>pick(visible[visible.indexOf(current)+1]);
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
    function scrub(where){
      if(failed||!compiled||current<0)return;
      play(false);
      const row=compiled.rows[current],duration=row.beat.step.motion.duration||row.ms;
      let t=Math.min(time,span);
      for(let i=first;i<current;i++)t-=compiled.rows[i].ms;
      first=last=from=to=current;span=row.ms;
      $('time').max=span;$('scope').value='line';$('scope').options[0].textContent='この命令';
      if(where==='before'){
        const previous=current>compiled.pages[row.page].first?compiled.rows[current-1]:null;
        time=0;paint();
        if(previous){
          pen.reset();ScenarioPreview.draw(pen,previous.beat,1,previous.ms,idle);
          ctx.drawImage(buffer,0,0);
        }else ctx.clearRect(0,0,960,456);
        $('mode').textContent='実行前';
        return;
      }
      const {step}=row.beat;
      const clip=step.gesture||step.reaction?.clip,p=Math.min(1,t/duration);
      const n=where==='after'?1:clip?ScenarioMotion.gestureFrame(clip,p,where):
        step.embrace?(Math.floor(p*2*SpriteCycles.frameCount+1e-6)+where+.5)/(2*SpriteCycles.frameCount):
        step.op==='act'?ScenarioMotion.advanceCombat(step.action.op,p,where):
        step.action?.steps?ScenarioMotion.stepFrame(step.motion,step.action,p,where):p+where*1000/(30*duration);
      time=Math.max(0,Math.min(1,n))*duration;
      paint();$('mode').textContent=where==='after'?'実行後':'コマ送り';
    }
    for(const [key,action] of [['before','before'],['after','after'],['backframe',-1],['forwardframe',1]])
      $(key).onclick=()=>scrub(action);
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
    $('paste').onclick=async()=>{
      const token=revision;
      let text;
      try{text=await navigator.clipboard.readText()}catch{
        if(!active()||token!==revision)return;
        box.focus();box.select();say('全文を選択しました。Ctrl / ⌘ + V で貼り付けてください。',true);return;
      }
      if(!active()||token!==revision)return;
      if(!text){say('クリップボードにテキストがありません。',true);return}
      // Inserting thousands of newlines one by one stalls some browsers.
      // Keep the replaced text for Undo when pasting via the toolbar.
      replacement={before:box.value,after:text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')};
      box.focus();replaceAll(replacement.after);
    };
    function replaceAll(text){
      box.value=text;box.setSelectionRange(0,0);box.scrollTop=0;
      pasteFrom=0;edit();
    }
    function fights(){
      const items=[];
      for(const [i,row] of compiled.rows.entries()){
        const page=compiled.pages[row.page],s=page.result.scene.steps[i-page.first];
        if(!s.encounter&&!s.duelKey&&!s.battleTrial)continue;
        const foes=s.encounter?.foes||s.encounterSpec?.foes;
        const who=foes?.map(f=>f[1]).join('・')||s.caption||s.id||s.duelKey;
        items.push(new Option(pad(row.page+1)+'　'+page.title+' ／ '+who,i));
      }
      $('fights').replaceChildren(new Option(items.length?'戦闘へ移動（'+items.length+'）':'この台本に戦闘なし',''),...items);
      $('fights').disabled=!items.length;
    }
    function trialReport(doc,{kind,ch,pos}){
      const part=doc.pages[ch],row=part&&doc.rows[part.first+pos];
      const label=({battle:'通常戦闘',choice:'選択肢',task:'課題',line:'会話',action:'演技',done:'終了'})[kind];
      $('state').textContent=label;
      $('mode').textContent='本編操作中';
      $('place').textContent=pad(ch+1)+'　'+part.title;
      $('help').textContent=kind==='battle'?
        '矢印で移動　A S D F でコマンド　W E で対象切替　G でスロット切替　Space で編集　／　結果画面は A で続行':
        'クリックまたは A で決定　矢印で選択　S で戻る　／　操作を再開するにはゲーム画面をクリック';
      if(kind==='done'||!row||gameText!==box.value)return;
      gameAt=part.first+pos;
      if(document.activeElement===box)return;
      if(doc.person>0)$('scene').value=String(ch);
      current=gameAt;
      const y=tops[lineAt(row.from)];
      mark(row.from,row.end,y<box.scrollTop||y>box.scrollTop+box.clientHeight-65);
      $('place').textContent+='　／　'+(lineAt(row.from)+1)+' 行';
    }
    async function launch(where){
      if(delay)await update();
      if(!compiled||failed||!active())return;
      const doc=compiled;
      const at=where==='head'?doc.pages[doc.rows[current].page].first:
        Number.isInteger(where)?where:current;
      if(!doc.rows[at])return;
      let session;
      try{session=ScenarioTrial.prepare(doc,box.value,at)}
      catch(e){say('本編で読み込めません。'+e.message,true);return}
      live(false);play(false);gameText=box.value;gameAt=at;
      $('preview').hidden=true;$('player').hidden=false;$('dirty').hidden=true;
      $('trial').setAttribute('aria-pressed','true');$('live').setAttribute('aria-pressed','false');
      $('state').textContent='読み込み中…';$('place').textContent=doc.pages[doc.rows[at].page].title;
      $('help').textContent='本編を起動しています。';$('mode').textContent='準備中';
      fights();
      stopGame=ScenarioTrial.mount($('frame'),session,data=>trialReport(doc,data),()=>live(),msg=>{
        $('state').textContent='実行エラー';$('help').textContent=msg;
      });
    }
    $('trial').onclick=()=>{if(stopGame)$('game')?.focus();else launch()};
    $('here').onclick=()=>{if(!delay)atCursor(true);launch()};
    $('head').onclick=()=>launch('head');
    $('fights').onchange=e=>{if(e.target.value!=='')launch(Number(e.target.value))};
    function live(resume=true){
      if(!detachApi&&!stopGame)return;
      const at=gameText===box.value?gameAt:current;
      const wasGame=!!stopGame;
      stopGame?.();stopGame=null;gameText=null;
      $('player').hidden=true;$('trial').setAttribute('aria-pressed','false');
      detachApi?.();detachApi=null;
      $('examples').hidden=true;$('preview').hidden=false;
      dlg.classList.remove('se-inspecting');
      $('catalogue').hidden=true;
      $('mode').textContent=label(compiled?.rows[current]?.step.op)||'';
      $('live').setAttribute('aria-pressed','true');
      $('api').setAttribute('aria-pressed','false');
      if(!dlg.contains(document.activeElement))$('live').focus({preventScroll:true});
      if(wasGame&&resume&&compiled&&!failed)seek(at);
      else if(resume&&compiled&&!failed)play(!reduced);
    }
    function examples(ch,cue,operation){
      if(stopGame)live(false);
      if(detachApi)return;
      play(false);
      $('preview').hidden=true;$('examples').hidden=false;
      dlg.classList.add('se-inspecting');
      $('catalogue').hidden=false;
      $('mode').textContent='';
      $('live').setAttribute('aria-pressed','false');
      $('api').setAttribute('aria-pressed','true');
      detachApi=ScenarioInspector.mount($('examples'),ch,cue,{
        person:compiled?.person>0?compiled.person:person>0?person:2,operation,
        divider:bar=>divider(bar,dlg,false),cataloguePane:$('catalogue'),calls:failed?null:compiled.calls,
        close:leave,
        copy:async text=>{
          try{await navigator.clipboard.writeText(text);return true}
          catch{
            const node=document.createElement('textarea');
            node.value=text;dlg.append(node);node.select();
            const ok=document.execCommand('copy');node.remove();
            if(!ok)say('命令欄のテキストを選択してコピーしてください。',true);
            return ok;
          }
        },
      });
    }
    $('live').onclick=()=>live();
    $('api').onclick=async()=>{
      if(delay)await update();
      examples();
    };
    box.onscroll=sync;
    box.onbeforeinput=e=>{pasteFrom=e.inputType==='insertFromPaste'?box.selectionStart:undefined};
    box.oncompositionstart=()=>{composing=true;clearTimeout(delay);delay=0;play(false)};
    box.oncompositionend=()=>{composing=false;edit()};
    function edit(){
      if(stopGame)$('dirty').hidden=gameText===box.value;
      else live(false);
      revision++;cancelReset();play(false);highlight();
      if(composing)return;
      clearTimeout(delay);delay=setTimeout(()=>update(),220);
    }
    box.oninput=edit;
    box.onclick=()=>{if(!stopGame)live();atCursor(true)};
    box.onkeyup=e=>{if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Home','End','PageUp','PageDown'].includes(e.key))atCursor()};
    box.onselect=()=>{if(document.activeElement===box)$('copy').textContent=box.selectionEnd>box.selectionStart?'選択をコピー':'命令をコピー'};
    dlg.onkeydown=e=>{
      e.stopPropagation();
      if(e.isComposing||composing)return;
      if(e.key==='Escape'){
        if(e.target===$('catalogue').querySelector('input[type="search"]')&&e.target.value)return;
        e.preventDefault();leave();return;
      }
      if($('catalogue').contains(e.target))return;
      if(e.target===box&&replacement&&(e.metaKey||e.ctrlKey)&&!e.altKey){
        const key=e.key.toLowerCase(),{before,after}=replacement;
        if(key==='z'&&!e.shiftKey&&box.value===after){
          e.preventDefault();replaceAll(before);return;
        }
        if((key==='y'||key==='z'&&e.shiftKey)&&box.value===before){
          e.preventDefault();replaceAll(after);return;
        }
      }
      if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){
        e.preventDefault();
        if(stopGame){if(!delay)atCursor(true);launch();return}
        live(false);if(!delay)atCursor(true);$('restart').click();
      }
    };
    dlg.onkeyup=e=>e.stopPropagation();
    const resize=new ResizeObserver(measure);
    dlg.onclose=()=>{
      stopGame?.();detachApi?.();resize.disconnect();remember();play(false);clearTimeout(delay);clearTimeout(toast);clearTimeout(resetTimer);
      dlg.remove();onClose?.();
    };
    if(page){
      $('close').remove();
      document.getElementById('editorLoading').replaceWith(dlg);
    }else{
      $('close').onclick=leave;
      document.body.append(dlg);
      dlg.showModal();
    }
    divider($('split'),dlg,true);
    resize.observe(box);
    return load(scene,cue).then(()=>{
      if(through&&active()&&!failed&&compiled){
        const end=atTarget({page:compiled.rows[current].page,cue:through});
        if(end>current)start(current,end,true,!reduced);
      }
      if(inspect&&active())examples(inspect.ch,inspect.cue);
    });
  }
  return {open,mount};
})();
