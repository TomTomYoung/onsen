'use strict';
const StoryProof=(()=>{
  let model,session;
  function download(data,name){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
    a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  function open(k,ch,replay,legacy){
    if(document.querySelector('#storyProof'))return;
    const dlg=document.createElement('dialog');
    dlg.id='storyProof';
    dlg.setAttribute('aria-labelledby','spTitle');
    dlg.innerHTML=`
      <div class="sp-head">
        <div><strong id="spTitle">原稿照合</strong>　<span id="spTotal"></span></div>
        <button id="spClose">閉じる　×</button>
      </div>
      <div id="spError" role="alert"></div>
      <div id="spLoading" role="status">ゲームの台詞・演出・分岐を読み出しています…</div>
      <div hidden id="spWork">
        <div class="sp-tools">
          <button id="spExport">全員の原稿を保存</button><button id="spOne">この人の原稿を保存</button>
          <button id="spOpen" class="sp-main">編集したJSONを開く</button><input hidden id="spFile" type="file" accept="application/json,.json">
          <button id="spDemo">改稿例を試す</button>
        </div>
        <div id="spHow" class="sp-help">PlotNoteの「ファイル」で原稿を開き、編集後に「プロジェクトを保存（JSON）」で別名保存します。</div>
        <div class="sp-summary"><span id="spStatus" role="status"></span><button id="spReset" hidden>原稿を閉じる</button></div>
        <div class="sp-select">
          <select id="spPerson" aria-label="人物"></select><select id="spFilter" aria-label="照合結果">
            <option value="">全場面</option><option>差分あり</option><option>変更</option><option>原稿のみ</option><option>ゲームのみ</option><option>一致</option>
          </select>
          <select id="spScene" aria-label="場面"></select>
          <button id="spNext">次の差分</button>
        </div>
        <div id="spNone" hidden>該当する場面はありません。人物か照合結果を選び直してください。</div>
        <section id="spDetail">
          <div class="sp-head"><h2 id="spHeading"></h2><code id="spId"></code></div>
          <div id="spWarnings"></div>
          <div class="sp-row">
            <select id="spType" aria-label="比較項目"></select>
            <label><input type="checkbox" id="spOnly"> 差分だけ</label>
            <span id="spCount"></span>
          </div>
          <div id="spTable" tabindex="0" aria-label="原稿とゲームの比較"></div>
          <div class="sp-actions">
            <label id="spReview"><input type="checkbox" id="spCheck"> この場面の差分と採用範囲を確認した</label>
            <button id="spPlay" class="sp-main">この場面を再生</button>
            <button id="spPatch">採用パッチを保存</button>
          </div>
          <div class="sp-help" id="spLimits">採用はこの場面の確認用です。ゲーム本編・セーブ・原稿ファイルは変更しません。</div>
        </section>
      </div>`;
    document.body.append(dlg);
    const $=id=>dlg.querySelector('#sp'+id);
    let serial=0,current,results,uploaded=false;
    function close(){
      serial++;
      dlg.close();dlg.remove();
    }
    dlg.oncancel=e=>{e.preventDefault();close()};
    $('Close').onclick=close;
    dlg.addEventListener('keydown',e=>e.stopPropagation());
    dlg.showModal();
    const options=(el,pairs,value)=>{
      el.replaceChildren(...pairs.map(([id,name])=>new Option(name,String(id))));
      if(pairs.some(([id])=>String(id)===String(value)))el.value=String(value);
    };
    function show(list,name,start,filter=''){
      results=list;uploaded=!!name;
      $('Error').textContent='';$('Reset').hidden=!name;$('How').hidden=!!name;
      const count=key=>results.filter(r=>r.state===key).length;
      $('Status').textContent=name?name+'　変更 '+count('変更')+' ／ 原稿のみ '+count('原稿のみ')+' ／ ゲームのみ '+count('ゲームのみ')+' ／ 一致 '+count('一致'):
        'ゲーム原稿を表示中。編集したJSONを開くと、最初の差分へ移動します。';
      const people=[...new Set(results.map(r=>r.k))].sort((a,b)=>a-b);
      const selected=list.find(r=>r.id===start)||list.find(r=>r.diffs.length)||list[0];
      options($('Person'),[['','全員'],...people.map(n=>[n,n?model.project.chapters[n-1].title:'未対応の章'])],start?selected.k:'');
      $('Filter').value=filter;
      $('Next').disabled=!list.some(r=>r.diffs.length);
      filterList(selected.id);
    }
    function filterList(initial){
      const f=$('Filter').value,k=$('Person').value;
      const match=results.filter(r=>(!k||r.k===+k)&&(!f||(f==='差分あり'?r.diffs.length:r.state===f)));
      options($('Scene'),match.map(r=>[r.id,(uploaded?'［'+r.state+'］ ':'')+(!k?r.name+'　':'')+(r.n?String(r.n).padStart(2,'0')+'　':'')+r.title]),initial);
      $('Scene').disabled=!match.length;
      select();
    }
    function select(){
      const r=current=results.find(x=>x.id===$('Scene').value);
      $('Check').checked=false;
      $('One').disabled=!r?.k;
      $('Detail').hidden=!r;$('None').hidden=!!r;
      if(!r)return;
      $('One').textContent=r.k?residents[r.k-1].first+'編を保存':'この人の原稿を保存';
      $('Heading').textContent=r.name+'　'+r.title;
      $('Id').textContent=r.id;
      $('Warnings').textContent=r.warnings.join('　');
      const types=ProofDiff.types.filter(type=>r.rows.some(x=>x.type===type));
      options($('Type'),[['','全項目'],...types.map(type=>[type,type+'（差分 '+r.diffs.filter(d=>d.type===type).length+'）'])],'');
      $('Only').checked=!!r.diffs.length;$('Only').disabled=!r.diffs.length;
      $('Review').hidden=!r.changes;
      $('Patch').hidden=!r.changes;
      $('Play').hidden=r.blocked||!!r.diffs.length&&!r.changes;
      $('Play').textContent=r.changes?'この場面だけ採用して再生':'ゲームの場面を再生';
      $('Limits').textContent=r.changes?'台詞・選択文・選択肢の文言だけを採用します。パッチは「編集したJSONを開く」で再確認できます。本編・セーブ・旧稿は変更しません。':
        r.diffs.length?'照合のみの差分です。本編・セーブ・旧稿は変更しません。':'確認用の再生です。本編のセーブは変わりません。';
      controls();table();
    }
    function controls(){
      const disabled=!current||current.blocked||current.diffs.length&&(!current.changes||!$('Check').checked);
      $('Play').disabled=$('Patch').disabled=!!disabled;
    }
    function table(){
      const r=current,box=$('Table'),type=$('Type').value;
      const rows=($('Only').checked?r.diffs:r.rows).filter(x=>!type||type===x.type);
      $('Count').textContent=rows.length+'件表示　／　差分 '+r.diffs.length+'件'+(r.changes?'　採用 '+r.changes+'件':'');
      const out=document.createDocumentFragment();
      function add(fields,cls){
        const line=document.createElement('div');line.className=cls;
        fields.forEach((v,i)=>{
          const cell=document.createElement('div');
          if(i===0&&!cls.includes('sp-label'))cell.className='sp-tag';
          if(v?.length>650){
            const d=document.createElement('details'),summary=document.createElement('summary');
            summary.textContent=v.slice(0,88)+'…（全文）';d.append(summary,document.createTextNode(v));cell.append(d);
          }else cell.textContent=v===undefined?'—':v||'（空欄）';
          line.append(cell);
        });
        out.append(line);
      }
      add(['項目・区間','ゲーム','原稿','判定'],'sp-line sp-label');
      for(const d of rows)add([d.type+'\n'+d.where,d.before,d.after,d.state+(d.state==='一致'?'':d.apply?'・採用':'・照合のみ')],'sp-line'+(d.state==='一致'?'':d.apply?' sp-adopt':' sp-skip'));
      if(!rows.length)out.append('この項目に差分はありません。');
      box.replaceChildren(out);box.scrollTop=0;
    }
    function base(){
      serial++;
      session=null;
      show(model.original,'',ProofProject.key(k,ch+1));
    }
    function read(data,name){
      const list=ProofDiff.compare(model,data);
      session={list,name};
      show(list,name);
      if(data.chapters?.some(c=>c?.storyId==='mio-phone'))
        $('Error').textContent='電話の旧稿が含まれています。澪編の「電話の旧稿」から n1 を単独で照合できます。';
    }
    $('Open').onclick=()=>$('File').click();
    $('File').onchange=async e=>{
      const file=e.target.files[0];e.target.value='';if(!file)return;
      const version=++serial;
      $('Check').checked=false;controls();
      $('Work').inert=true;$('Loading').hidden=false;$('Loading').textContent='原稿を照合しています…';
      try{
        if(file.size>12000000)throw Error('12 MB以内のJSONを指定してください。');
        const data=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
        if(version!==serial)return;
        if(data?.format==='onsen/mio-phone/1'||data?.format==='PlotNote/1'&&Array.isArray(data.chapters)&&
            data.chapters.length===1&&data.chapters[0]?.storyId==='mio-phone'&&data.chapters[0].nodes?.length===1){
          PhoneProof.read(data);close();return legacy(data,file.name);
        }
        read(data,file.name);
      }catch(error){
        if(version===serial){
          $('Error').textContent='読込失敗　'+error.message+'　直前の表示を保持しています。';
        }
      }finally{$('Work').inert=false;$('Loading').hidden=true}
    };
    $('Demo').onclick=()=>{
      serial++;
      const p=ProofProject.exportFor(model);
      const [m,a,n]=p.chapters;
      m.nodes[0].body=m.nodes[0].body.replace('はい、ひなた団地の管理室です。','はい、管理室です。初出勤の用務員です。');
      m.nodes.find(x=>x.id==='s08').exits[0].label='対岸に立って呼ぶ';
      a.nodes[0].body=a.nodes[0].body.replace('キャーッ！！','きゃああっ！');
      n.nodes[0].body=n.nodes[0].body.replace('あの、通してください。困ります……','すみません、道をあけてください……');
      n.nodes[0].assets.push({type:'SE',name:'店先の呼び鈴',status:'設定済み'});
      read(p,'改稿例（確認用）');
    };
    $('Export').onclick=()=>download(model.project,'onsen-30.plotnote');
    $('One').onclick=()=>download(ProofProject.exportFor(model,current.k),ProofProject.story(current.k)+'.plotnote');
    $('Reset').onclick=base;
    $('Person').onchange=$('Filter').onchange=()=>filterList();
    $('Scene').onchange=select;
    $('Next').onclick=()=>{
      const idx=results.indexOf(current);
      const next=results.slice(idx+1).find(x=>x.diffs.length)||results.find(x=>x.diffs.length);
      $('Person').value='';$('Filter').value='差分あり';filterList(next.id);
    };
    $('Type').onchange=()=>{$('Only').checked=false;table()};
    $('Only').onchange=table;
    $('Check').onchange=controls;
    $('Patch').onclick=()=>{
      if(!$('Check').checked||!current.changes)return;
      download(ProofDiff.patch(current),current.id.replace('/','-')+'.patch');
    };
    $('Play').onclick=()=>{
      if(!current||current.changes&&!$('Check').checked)return;
      const scene=ProofDiff.preview(model,current);
      const resume=()=>{dlg.showModal();$('Play').focus({preventScroll:true})};
      dlg.close();
      replay(current.k,current.n-1,scene,resume);
    };
    // Show the progress message before compiling the 30 books on first use.
    setTimeout(()=>{
      if(!dlg.open)return;
      try{
        model??=ProofProject.create();
        model.original??=ProofDiff.compare(model,model.project);
        $('Total').textContent=model.project.chapters.length+'人　'+model.all.size+'場面　往復検査済み';
        if(session)show(session.list,session.name,session.list.find(r=>r.k===k&&r.n===ch+1&&r.diffs.length)?.id);
        else base();
        $('Work').hidden=false;
      }catch(e){$('Error').textContent='原稿の作成に失敗しました　'+e.message}
      finally{$('Loading').hidden=true}
    },30);
  }
  return {open};
})();
