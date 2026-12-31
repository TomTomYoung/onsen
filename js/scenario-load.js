'use strict';
// Read and validate every scene before starting the game or touching a save.
// Only scripts from the shipped HTML template are executed.
let GameStory;
const storyReady=(async()=>{
  const template=document.getElementById('storyModules');
  const panel=document.getElementById('storyLoad'),message=panel.querySelector('p');
  const inputs=panel.querySelectorAll('input');
  const root=new URL('.',new URL(template.dataset.source,document.baseURI));
  const web=location.protocol==='https:'||location.protocol==='http:';
  async function fetchText(name){
    try{
      const response=await fetch(new URL(name,root),{cache:'no-store'});
      if(!response.ok)throw Error('HTTP '+response.status);
      return await response.text();
    }catch(e){throw Error(name+' を読み込めませんでした。 '+e.message)}
  }
  // Only use user-selected files in this tab. On the web a single edited
  // chapter can be tested against the other chapters already on the server.
  async function load(selected=[]){
    if(selected.length===1){
      const text=await selected[0].text();
      if(text.replace(/^\uFEFF/,'').startsWith('// @project'))return text;
    }
    const chosen=new Map();
    for(const file of selected){
      if(file.webkitRelativePath?.split('/').length>2)continue;
      const name=file.name.normalize();
      if(chosen.has(name))throw Error('同名のファイルがあります。 '+name);
      chosen.set(name,file);
    }
    const read=async name=>{
      if(chosen.has(name))return chosen.get(name).text();
      if(window.ON_SCENARIO?.[name])return window.ON_SCENARIO[name];
      if(web)return fetchText(name);
      throw Error(name+' がありません。scenarios フォルダーを選んでください。');
    };
    const common=await read('common.json');
    const {files}=ScenarioBook.manifest(common);
    const names=['common.json',...files];
    for(const name of chosen.keys()){
      if(!names.includes(name))throw Error('一覧にない台本です。 '+name);
    }
    const entries=await Promise.all(files.map(async name=>[name,await read(name)]));
    return {'common.json':common,...Object.fromEntries(entries)};
  }
  async function choose(reason){
    message.textContent=reason;
    panel.showModal();
    try{
      while(true){
        const selected=await new Promise(resolve=>{
          for(const file of inputs)file.onchange=()=>{if(file.files.length)resolve([...file.files])};
        });
        for(const file of inputs)file.value='';
        try{
          const text=await load(selected);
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
    const point=params.get('eventPlay')||window.ON_EMBEDDED_POINT;
    if(window!==parent&&point){
      // Event previews share the exact input already validated by the parent.
      // file: URLs have opaque origins, so also check the sender window.
      text=await new Promise((resolve,reject)=>{
        const receive=e=>{
          if(e.source!==parent||(web&&e.origin!==location.origin)||e.data?.type!=='local-scenario')return;
          removeEventListener('message',receive);
          clearTimeout(timeout);
          if(e.data.checkpoint)window.ON_CHECKPOINT=e.data.checkpoint;
          if(point==='editor'){
            if(!e.data.trial)return reject(Error('試遊する場面がありません。'));
            window.ON_TRIAL=e.data.trial;
          }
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
    else if(local)throw Error(web||window.ON_SCENARIO?
      '差し替える台本を選んでください。選択していない編は元の台本を使います。':
      'scenarios フォルダー、または common.json と全30人の台本をまとめて選んでください。');
    else text=await load();
    GameStory=ScenarioBook.read(text);
  }catch(e){
    if(window.ON_TRIAL)throw e;
    const selected=await choose(e.message);
    GameStory=selected.project;text=selected.text;
  }
  window.ON_SCENARIO=text;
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
  if(window!==parent&&window.ON_TRIAL)parent.postMessage({type:'trial-failure',message:error.message},'*');
  const p=document.createElement('p');
  p.textContent='ゲームを起動できませんでした。 '+error.message;
  document.body.prepend(p);
  console.error(error);
});
