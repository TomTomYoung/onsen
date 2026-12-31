'use strict';
// Shared by the game, editor, proof reader and Node tests. Parsing a project
// does not start a preview, load art, touch storage or evaluate the source.
const ScenarioBook=(()=>{
  function split(text){
    text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    const headings=[...text.matchAll(/^\/\/ @scene[ \t]+(.+)$/gm)];
    const pages=headings.map((match,i)=>{
      const from=match.index,start=from+match[0].length,end=headings[i+1]?.index??text.length;
      const block=text.slice(start,end).trimStart();
      return {name:match[1],from,offset:end-block.length,end,text:block.trimEnd()};
    });
    return {header:text.slice(0,headings[0]?.index??text.length).trim(),pages};
  }
  function json(text){
    return JSON.parse(text.replace(/^\uFEFF/,''),(key,value)=>{
      if(['__proto__','prototype','constructor'].includes(key))throw Error('無効な設定名です。');
      if(typeof value==='string'&&/<[!/?a-z]/i.test(value))throw Error('設定に HTML タグは使えません。');
      return value;
    });
  }
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  function manifest(text){
    try{
      if(!text)throw Error('共通ファイルがありません。');
      const data=json(text);
      if(data?.format!==1||!object(data.settings)||!Array.isArray(data.files)||data.files.length!==30)
        throw Error('台本の版・共通設定・人物一覧を確認してください。');
      data.files.forEach((name,i)=>{
        const prefix=String(i+1).padStart(2,'0')+'-';
        if(typeof name!=='string'||!name.startsWith(prefix)||!/^\d\d-[\p{L}\p{M}\d_-]+\.txt$/u.test(name))
          throw Error('ファイル名を確認してください。 '+prefix);
      });
      return data;
    }catch(e){throw Error('common.json　'+e.message)}
  }
  // A setting has one author. Sections may be shared, values cannot be overridden.
  function add(target,source,path='settings'){
    if(!object(source))throw Error(path+' はオブジェクトで指定してください。');
    for(const [key,value] of Object.entries(source)){
      if(!Object.hasOwn(target,key))target[key]=value;
      else if(object(target[key])&&object(value))add(target[key],value,path+'.'+key);
      else throw Error('設定が重複しています。 '+path+'.'+key);
    }
  }
  function unpack(input){
    // A single manuscript is still accepted for earlier exports and pasted bundles.
    if(typeof input==='string'){
      const {header,pages}=split(input);
      if(!header.startsWith('// @project\n'))throw Error('共通ファイルと各編の台本を選んでください。');
      return {settings:json(header.slice(header.indexOf('\n'))),pages};
    }
    const meta=manifest(input['common.json']);
    const settings={format:meta.format,books:[]},pages=[];
    add(settings,meta.settings);
    for(const [i,name] of meta.files.entries()){
      try{
        if(!input[name])throw Error('台本がありません。');
        const part=split(input[name]);
        if(!part.header.startsWith('// @heroine\n'))throw Error('先頭に // @heroine が必要です。');
        const {person,book,settings:local={}}=json(part.header.slice(part.header.indexOf('\n')));
        if(person!==i+1||!book?.title||!book.entry||!book.request||!book.home)
          throw Error('人物番号と人物設定を確認してください。');
        if(!part.pages.length)throw Error('場面がありません。');
        settings.books.push(book);
        add(settings,local);
        for(const page of part.pages)pages.push({...page,person,file:name});
      }catch(e){throw Error(name+'　'+e.message)}
    }
    return {settings,pages};
  }
  function read(input){
    const {settings,pages}=unpack(input);
    if(settings?.format!==1||!Array.isArray(settings.books)||settings.books.length!==30||
       settings.books.some(b=>!b?.entry||!b.title||!b.request||!b.home))
      throw Error('台本の版と人物一覧を確認してください。');
    if(!settings.previews?.maps||!settings.field?.combats||!settings.layouts||!settings.staging||
       !settings.records||!settings.holds||!settings.field.meetings||!settings.field.clues||
       !settings.messages?.mountain?.secrets||!settings.messages.town||!settings.messages.room)
      throw Error('台本に必要な設定が不足しています。共通ファイルと各編の設定を確認してください。');
    const chapters=settings.books.map(()=>[]),stages=new Map(),nodes=new Map(),lines=new Map();
    for(const page of pages){
      try{
        const {scene,spec}=ScenarioDraft.parse(page.text);
        if(page.person&&spec.person!==page.person)throw Error('別の人物の場面が含まれています。');
        const list=chapters[spec.person-1];
        if(!Number.isInteger(spec.person)||!list||!Number.isInteger(spec.chapter)||spec.chapter<1||
           spec.chapter>pages.length||list[spec.chapter-1]||stages.has(scene.stage))
          throw Error('人物・章番号・場面IDが不正か重複しています。');
        list[spec.chapter-1]=scene;
        stages.set(scene.stage,scene);
        for(const s of scene.steps){
          if(s.queue||s.lineKey){
            const key=s.queue||s.lineKey;
            if(lines.has(key))throw Error('会話名が重複しています。 '+key);
            lines.set(key,s);
          }
          if(s.live){
            if(!s.id||nodes.has(s.id)||!Array.isArray(s.live.links))throw Error('会話の接続を確認してください。 '+s.id);
            nodes.set(s.id,s);
          }
          if(s.encounter&&(!s.encounter.id||!s.encounter.foes?.length))
            throw Error('戦闘IDと敵の一覧が必要です。');
        }
      }catch(e){
        const line=page.text.slice(0,e.at||0).split('\n').length;
        throw Error((page.file?page.file+'　':'')+page.name+'　'+line+' 行　'+e.message);
      }
    }
    for(const [i,list] of chapters.entries()){
      if(!list.length||list.includes(undefined))throw Error('人物 '+(i+1)+' の場面が不足しています。');
      for(const s of list){
        const dest=Array.isArray(s.route)?s.route.slice(1).map(o=>o[1]):
          typeof s.route==='number'?[s.route]:Object.values(s.route||{});
        for(const step of s.steps){
          if(step.dest&&Object.values(step.dest).flat().some(n=>!Number.isInteger(n)||n<1||n>list.length))
            throw Error(s.stage+' の課題の移動先を確認してください。');
        }
        if(dest.some(n=>!Number.isInteger(n)||n>list.length))throw Error(s.stage+' の分岐先を確認してください。');
      }
    }
    for(const key of ['intro','phone','ask','thanks','date','answer','end','friends']){
      if(!lines.has(key))throw Error('必要な会話が見つかりません。 '+key);
    }
    for(const [id,node] of nodes)for(const [,to] of node.live.links){
      const [op,arg,next,,one,other]=Array.isArray(to)?to:[];
      const targets=typeof to==='string'?[to]:op==='checked'?[next,one,other]:
        ['enter','retry','depart'].includes(op)?[arg]:
        ['set','tomorrow','match'].includes(op)?[next]:[];
      if(targets.some(k=>k!=null&&!nodes.has(k))||(op==='retry'&&!lines.has(next)))
        throw Error(id+' の会話の接続先を確認してください。');
    }
    function line(key){
      const step=lines.get(key);
      if(!step)throw Error('台本に会話が見つかりません。 '+key);
      return step.q?structuredClone(step.q.talk):step.options?.[0]?.[0]??step.body;
    }
    const book=k=>settings.books[k-1];
    const scenes=k=>chapters[k-1];
    const staging=id=>stages.get(id)?.staging;
    return {settings,book,scenes,staging,nodes,line,lines};
  }
  return {read,split,manifest,unpack,json};
})();
