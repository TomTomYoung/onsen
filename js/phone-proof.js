'use strict';
// This bridge is confined to the first phone call. No imported code or asset URL is executed.
const PhoneProof=(()=>{
  const slots=['顔絵','立ち絵','背景','BGM','SE'];
  const format='onsen/mio-phone/1';
  function game(shot){
    return {lines:MioLines.phone(),choices:[],assets:[
      ['顔絵','assets/faces.webp'],['立ち絵','使わない'],['背景','assets/office.webp'],['BGM',shot.music],['SE','js/landline.js']
    ]};
  }
  function valid(s,limit){
    if(typeof s!=='string'||!s.trim()||s.length>limit||/[\n\r]/.test(s))throw Error('空欄・改行・長すぎる項目を確認してください。');
    return s;
  }
  function check(d){
    if(!Array.isArray(d.lines)||!d.lines.length||d.lines.length>100||!Array.isArray(d.choices)||d.choices.length>6||
       !Array.isArray(d.assets)||d.assets.length>100)throw Error('台詞は1〜100行、選択肢は6件以内です。');
    for(const row of d.lines){
      if(!Array.isArray(row)||row.length!==2)throw Error('話者と本文の組を確認してください。');
      valid(row[0],36);valid(row[1],500);
    }
    d.choices.forEach(t=>valid(t,60));
    for(const row of d.assets){
      if(!Array.isArray(row)||!slots.includes(row[0]))throw Error('素材の種類を確認してください。');
      valid(row[1],1024);
    }
    return d;
  }
  function read(project){
    if(project?.format===format)return check({lines:project.lines,choices:project.choices,assets:project.assets,notes:[]});
    if(project?.format!=='PlotNote/1'||!Array.isArray(project.chapters))throw Error('PlotNoteの「プロジェクトを保存（JSON）」で出力したファイルを開いてください。');
    const chapter=project.chapters.find(ch=>ch?.storyId==='mio-phone')||
      project.chapters.find(ch=>ch?.title==='澪からの電話');
    const scene=chapter?.nodes?.find(n=>n?.id==='n1');
    if(typeof scene?.body!=='string')throw Error('「澪からの電話」の n1 がありません。対象の話と場面を確認してください。');
    const lines=[],notes=[];
    for(const t of scene.body.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)){
      const m=t.match(/^([^「」]+)「(.*)」$/u);
      if(!m){notes.push(t);continue}
      let name=m[1].trim();
      if(['管理人','悠介','用務員','主人公'].includes(name))name='＠';
      if(['澪','三浦 澪','三浦澪'].includes(name))name=lines.some(([n])=>n.includes('澪'))?'澪（電話）':'三浦 澪（電話）';
      lines.push([name,m[2]]);
    }
    const choices=(scene.exits||[]).map(e=>e.label).filter(Boolean);
    const assets=(scene.assets||[]).filter(a=>slots.includes(a.type)).map(a=>[a.type,a.status==='設定済み'?a.name:a.status]);
    return check({lines,choices,assets,notes});
  }
  function compare(a,b){
    const rows=[];
    function row(type,left,right){rows.push({type,left,right,changed:left!==right})}
    for(const k of ['lines','choices']){
      const text=v=>Array.isArray(v)?v[0]+'「'+v[1]+'」':v;
      for(let i=0;i<Math.max(a[k].length,b[k].length,1);i++)row((k==='lines'?'台詞 ':'選択肢 ')+(i+1),text(a[k][i]),text(b[k][i]));
    }
    const group=(d,name)=>d.assets.filter(r=>r[0]===name).map(r=>r[1]).sort().join(' ／ ');
    for(const slot of slots)row(slot,group(a,slot),group(b,slot));
    return rows;
  }
  function steps(shot,data){
    const steps=data.lines.map(([who,body],i)=>({...shot,who,body,q:{...shot.q,talk:data.lines.slice(i)}}));
    if(data.choices.length)steps.push({body:'原稿の選択肢（選択後は確認終了）',options:data.choices.map(t=>[t,''])});
    return steps;
  }
  function open(shot,replay,imported,name){
    const actual=game(shot),dlg=document.createElement('dialog');
    dlg.id='phoneProof';document.body.append(dlg);
    dlg.innerHTML='<div class="pr-row"><strong>澪からの電話　原稿とゲームの照合</strong><button id="prClose">戻る</button></div>'+
      '<p>PlotNoteで「ファイル → プロジェクトを保存（JSON）」を選び、ここで開きます。対象は「澪からの電話」の n1 です。</p>'+
      '<div class="pr-row"><button id="prOpen">原稿JSONを開く</button><input hidden type="file" id="prFile" accept=".json"><button id="prDemo">比較例を表示</button></div>'+
      '<p id="prInfo" role="status"></p><div id="prTable"></div><p id="prNotes"></p>'+
      '<div id="prReview" hidden><p>管理人は＠、澪は電話用の話者名に変換します。台詞と選択肢は原稿を採用し、背景・顔・音はゲームの設定で再生します。分岐先やセーブは変更しません。</p>'+
      '<label><input type="checkbox" id="prCheck"> 差分と変換範囲を確認した</label><div class="pr-row"><button id="prPlay" disabled>変換して同じ場面を再生</button><button id="prSave" disabled>変換JSON保存</button></div></div>';
    const find=id=>dlg.querySelector('#pr'+id);
    let draft,version=0;
    function clear(){
      draft=null;find('Review').hidden=true;find('Check').checked=false;find('Save').disabled=find('Play').disabled=true;
      find('Table').replaceChildren();find('Notes').textContent='';find('Info').textContent='';
    }
    function show(data,name){
      clear();const parsed=read(data),rows=compare(parsed,actual);
      find('Info').textContent=name+' ／ ゲーム '+actual.lines.length+' 行、原稿 '+parsed.lines.length+' 行 ／ 差分 '+rows.filter(r=>r.changed).length+' 件';
      const table=find('Table');
      for(const r of [{type:'項目',left:'原稿',right:'ゲーム'},...rows]){
        const div=document.createElement('div');div.className='prItem'+(r.changed?' altered':'');
        for(const t of [r.type,r.left,r.right]){
          const cell=document.createElement('span');cell.textContent=t||'なし';div.append(cell);
        }
        table.append(div);
      }
      find('Notes').textContent=parsed.notes.length?'台詞に変換しない行　'+parsed.notes.join(' ／ '):'';
      draft=parsed;find('Review').hidden=false;
    }
    const converted=()=>({format,lines:draft.lines,choices:draft.choices,assets:actual.assets,sourceAssets:draft.assets});
    find('Check').onchange=()=>find('Save').disabled=find('Play').disabled=!find('Check').checked;
    find('Demo').onclick=()=>{
      version++;
      show({format:'PlotNote/1',chapters:[{storyId:'mio-phone',nodes:[{id:'n1',
        body:'机の上で電話が鳴っている。\n管理人「はい、ひなた団地の管理人室です」\n澪「大家の三浦です。初日からごめんなさい。今、ひなた湯まで来てもらえますか？」\n管理人「はい。何かありましたか？」\n澪「朝風呂の支度をしてたら、女湯のお湯が止まっちゃって。私、表で待ってます」',
        assets:actual.assets.map(([type,name])=>({type,name,status:['BGM','立ち絵'].includes(type)?'使わない':'設定済み'}))}]}]},'比較例');
    };
    find('Open').onclick=()=>find('File').click();
    find('File').onchange=async e=>{
      const file=e.target.files[0];e.target.value='';if(!file)return;
      const id=++version;clear();
      try{
        if(file.size>12000000)throw Error('12 MB以下のJSONを選んでください。');
        const text=await file.text();if(id===version)show(JSON.parse(text.replace(/^\uFEFF/,'')),file.name);
      }catch(err){if(id===version)find('Info').textContent='読込失敗。'+err.message}
    };
    find('Play').onclick=()=>{
      if(!draft||!find('Check').checked)return;
      const preview=steps(shot,converted());dlg.close();replay(preview);
    };
    find('Save').onclick=()=>{
      if(!draft||!find('Check').checked)return;
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(converted(),null,2)],{type:'application/json'}));
      a.download='mio-phone.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    };
    find('Close').onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove();
    dlg.addEventListener('keydown',e=>e.stopPropagation());dlg.showModal();
    if(imported)show(imported,name);
  }
  return {open,read,compare,steps};
})();
