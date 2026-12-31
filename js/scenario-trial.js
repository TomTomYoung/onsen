'use strict';
// The play pane owns a whole game instance. Only the manuscript and a
// starting cursor go in. The child sends back source positions, never saves.
const ScenarioTrial=(()=>{
  function prepare(doc,input,at){
    const row=doc.rows[at],page=doc.pages[row.page];
    const trial={person:doc.person>0?doc.person:Scenario.definition(page.result.scene).person||2,
      ch:row.page,pos:at-page.first};
    let text=window.ON_SCENARIO;
    if(doc.person<=0){
      trial.sample=ScenarioDraft.source(page.result.scene);
    }else if(typeof text==='string'){
      // Old combined exports have one project header and no per-file settings.
      const {settings,pages}=ScenarioBook.unpack(text);
      settings.books[doc.person-1]=ScenarioBook.json(doc.header.slice(doc.header.indexOf('\n'))).book;
      const rest=pages.filter(p=>ScenarioDraft.parse(p.text,undefined,settings).spec.person!==doc.person);
      text='// @project\n'+JSON.stringify(settings)+'\n'+rest.concat(doc.pages)
        .map(p=>'// @scene '+p.name+'\n'+p.text).join('\n');
    }else{
      text={...text,[ScenarioDocument.names[doc.person-1]]:input};
    }
    // Resolve cross-chapter references before removing the current game.
    ScenarioBook.read(text);
    return {trial,text};
  }
  function mount(host,session,report,back,fail){
    const frame=document.createElement('iframe');
    frame.id='se-game';frame.title='本編操作　選択肢と通常戦闘';
    const target=location.protocol.startsWith('http')?location.origin:'*';
    const timer=setTimeout(()=>fail('本編の読み込みに時間がかかっています。再試行してください。'),45000);
    let first=true;
    function receive(e){
      if(!frame.contentWindow||e.source!==frame.contentWindow||(target!=='*'&&e.origin!==target))return;
      const data=e.data;
      if(data?.type==='request-local-scenario'){
        frame.contentWindow.postMessage({type:'local-scenario',...session},target);
      }else if(data?.type==='trial-step'){
        clearTimeout(timer);
        // Akane.enter normally focused the game already. Focusing the
        // iframe twice would fire blur and pause a just-started battle.
        if(first&&document.activeElement!==frame)frame.focus({preventScroll:true});
        first=false;
        report(data);
      }else if(data?.type==='event-play'&&data.action==='back')back();
      else if(data?.type==='trial-failure'){clearTimeout(timer);fail(data.message)}
    }
    addEventListener('message',receive);
    if(window.ON_GAME_HTML){
      frame.name='editor';frame.srcdoc=window.ON_GAME_HTML;
    }else frame.src='index.html?eventPlay=editor';
    host.replaceChildren(frame);
    return ()=>{clearTimeout(timer);removeEventListener('message',receive);frame.remove()};
  }
  return {prepare,mount};
})();
