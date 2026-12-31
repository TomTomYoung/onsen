'use strict';
// Read and validate every scene before starting the game or touching a save.
// Only scripts from the shipped HTML template are executed.
let GameStory;
const storyReady=(async()=>{
  const template=document.getElementById('storyModules');
  const panel=document.getElementById('storyLoad'),message=panel.querySelector('p');
  const file=panel.querySelector('input');
  const path=template.dataset.source;
  async function choose(reason){
    message.textContent=reason;
    panel.showModal();
    try{
      while(true){
        const selected=await new Promise(resolve=>{
          file.onchange=()=>{if(file.files.length)resolve(file.files[0])};
        });
        file.value='';
        try{
          const text=await selected.text();
          return {text,project:ScenarioBook.read(text)};
        }catch(e){message.textContent=e.message}
      }
    }finally{panel.close()}
  }
  panel.oncancel=e=>e.preventDefault();
  let text;
  const params=new URLSearchParams(location.search);
  const local=location.protocol==='file:'||params.get('scenario')==='local';
  try{
    if(local&&window!==parent&&params.has('eventPlay')){
      // Nested local EventPlay pages have an opaque origin. Only their
      // launching window has the selected file and can answer this request.
      text=await new Promise((resolve,reject)=>{
        const receive=e=>{
          if(e.source!==parent||e.data?.type!=='local-scenario')return;
          removeEventListener('message',receive);
          clearTimeout(timeout);
          resolve(e.data.text);
        };
        const timeout=setTimeout(()=>{
          removeEventListener('message',receive);
          reject(Error('親画面の台本を取得できませんでした。'));
        },5000);
        addEventListener('message',receive);
        parent.postMessage({type:'request-local-scenario'},'*');
      });
    }else if(window.ON_SCENARIO&&params.get('scenario')!=='local')text=window.ON_SCENARIO;
    else if(local)throw Error('scenarios フォルダーの Onsen-Scenarios.txt または編集した全編の台本を選んでください。');
    else{
      const response=await fetch(path,{cache:'no-store'});
      if(!response.ok)throw Error(path+' を読み込めませんでした。 '+response.status);
      text=await response.text();
    }
    GameStory=ScenarioBook.read(text);
  }catch(e){
    const selected=await choose(e.message);
    GameStory=selected.project;text=selected.text;
    window.ON_SCENARIO=text;
  }
  panel.remove();
  const modules=[...template.content.querySelectorAll('script')];
  template.remove();
  await Promise.all(modules.map(original=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.async=false;
    if(original.hasAttribute('src')){
      script.onload=resolve;
      script.onerror=()=>reject(Error(original.getAttribute('src')));
      script.src=original.getAttribute('src');
    }else script.textContent=original.textContent;
    document.body.append(script);
    if(!original.hasAttribute('src'))resolve();
  })));
})();
storyReady.catch(error=>{
  const p=document.createElement('p');
  p.textContent='ゲームを起動できませんでした。 '+error.message;
  document.body.prepend(p);
  console.error(error);
});
