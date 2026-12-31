'use strict';
// The text on the right is the document. Page and command offsets are indices
// into that text, not a serialisation of the compiled scene.
const ScenarioDocument=(()=>{
  const bundle=window.ON_SCENARIO;
  const legacy=typeof bundle==='string';
  const names=legacy?residents.map(({name},i)=>String(i+1).padStart(2,'0')+'-'+name.replace(' ','')+'.txt'):
    ScenarioBook.manifest(bundle['common.json']).files;
  function original(person){
    const name=names[person-1];
    if(!legacy)return bundle[name].replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    // Old exports have shared settings in their project header.
    const list=ScenarioBook.split(bundle).pages.filter(p=>ScenarioDraft.parse(p.text).spec.person===person);
    return '// @heroine\n'+JSON.stringify({person,book:GameStory.book(person)},null,2)+'\n\n'+
      list.map(p=>'// @scene '+p.name+'\n'+p.text).join('\n\n')+'\n';
  }
  const fail=(message,at=0)=>{throw Object.assign(Error(message),{at})};
  function readHeader(header,person,input){
    if(!header.startsWith('// @heroine\n'))fail('先頭に // @heroine と人物設定が必要です。');
    const start=header.indexOf('\n')+1;
    try{
      const meta=ScenarioBook.json(header.slice(start));
      if(meta.person!==person)fail('人物番号を確認してください。選択中の人物は '+person+' です。',start);
      if(!meta.book?.title||!meta.book.request||!meta.book.entry||!meta.book.home)
        fail('book のタイトル、依頼、開始条件、住戸の設定を確認してください。',start);
      if(legacy)return GameStory.settings;
      return ScenarioBook.unpack({...bundle,[names[person-1]]:input}).settings;
    }catch(e){
      if(e.at==null)e.at=start+Number(e.message.match(/position (\d+)/)?.[1]||0);
      throw e;
    }
  }
  function compile(input,person,fallback,previous){
    const file=person>0;
    const {header,pages}=file?ScenarioBook.split(input):
      {header:'',pages:[{name:'',from:0,offset:0,end:input.length,text:input}]};
    if(!pages.length)fail('ヒロインの台本には // @scene で始まる場面が必要です。');
    const settings=file?(previous?.person===person&&previous.header===header?previous.settings:
      readHeader(header,person,input)):GameStory.settings;
    const rows=[],calls=[],stages=new Set();
    for(const [i,page] of pages.entries()){
      const old=previous?.pages[i];
      try{
        // Rehearsing one scene never moves the cursor or alters another scene.
        const result=page.result=old?.text===page.text&&previous.settings===settings?
          old.result:ScenarioDraft.compile(page.text,fallback,0,settings);
        const spec=Scenario.definition(result.scene);
        if(file&&(spec.person!==person||spec.chapter!==i+1))
          fail('person は '+person+'、chapter は '+(i+1)+' を指定してください。');
        if(stages.has(spec.stage))fail('場面 ID が重複しています。 '+spec.stage);
        stages.add(spec.stage);
        page.first=rows.length;
        page.title=result.scene.title;
        for(const row of result.rows)rows.push({...row,page:i,from:page.offset+row.from,end:page.offset+row.end});
        for(const c of result.calls)calls.push({...c,page:i,from:page.offset+c.from,end:page.offset+c.end,pos:page.first+c.pos});
        page.last=rows.length-1;
      }catch(e){
        fail((page.name?page.name+'　':'')+e.message,page.offset+(e.at??0));
      }
    }
    return {person,header,settings,rows,calls,pages};
  }
  return {names,original,compile};
})();
