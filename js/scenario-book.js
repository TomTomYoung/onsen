'use strict';
// Shared by the game, editor, proof reader and Node tests. Parsing a project
// does not start a preview, load art, touch storage or evaluate the source.
const ScenarioBook=(()=>{
  function split(text){
    const [header,...parts]=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
      .split(/^\/\/ @scene[ \t]+(.+)$/gm);
    const pages=[];
    for(let i=0;i<parts.length;i+=2)pages.push({name:parts[i],text:parts[i+1].trim()});
    return {header:header.trim(),pages};
  }
  function read(text){
    const {header,pages}=split(text);
    if(!header.startsWith('// @project\n'))throw Error('本編には // @project から始まる全編の台本が必要です。');
    const settings=JSON.parse(header.slice(header.indexOf('\n')), (key,value)=>{
      if(['__proto__','prototype','constructor'].includes(key))throw Error('無効な設定名です。');
      if(typeof value==='string'&&/<[!/?a-z]/i.test(value))throw Error('設定に HTML タグは使えません。');
      return value;
    });
    if(settings?.format!==1||!Array.isArray(settings.books)||settings.books.length!==30||
       settings.books.some(b=>!b?.entry||!b.title||!b.request||!b.home))
      throw Error('台本の版と人物一覧を確認してください。');
    if(!settings.previews?.maps||!settings.field?.combats||!settings.layouts||!settings.staging||
       !settings.records||!settings.holds||!settings.field.meetings||!settings.field.clues||
       !settings.messages?.mountain?.secrets||!settings.messages.town||!settings.messages.room)
      throw Error('// @project の共通設定が不足しています。');
    const chapters=settings.books.map(()=>[]),stages=new Map(),nodes=new Map(),lines=new Map();
    for(const page of pages){
      try{
        const {scene,spec}=ScenarioDraft.parse(page.text);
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
        throw Error(page.name+'　'+line+' 行　'+e.message);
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
  return {read,split};
})();
