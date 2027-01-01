'use strict';
// The URL or a dedicated export may request a specific tool. Ordinary files
// open the first manuscript in the same order as the heroine selector.
(()=>{
  const query=new URLSearchParams(location.search);
  const mode=location.hash.slice(1)||window.ON_EDITOR_MODE||'edit';
  const reunion=mode==='reunion';
  const requested=Number(query.get('person'));
  const person=reunion?2:Number.isInteger(requested)&&requested>=1&&requested<=residents.length?requested:1;
  const scenes=ScenarioPreview.scenes(person);
  const index=Number(query.get('scene'))-1;
  const ch=!reunion&&Number.isInteger(index)&&scenes[index]?index:0;
  const cue=reunion?'motherCalls':query.get('cue')||undefined;
  const api=['api','posture','rear','gait','idle','emotes','poses'].includes(mode);
  if(api)window.ON_INSPECT=mode;
  ScenarioEditor.mount({page:true,scene:scenes[ch],cue,through:reunion?'lure':null,inspect:api?{ch,cue}:null});
})();
