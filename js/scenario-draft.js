'use strict';
// Accept the data and s.* calls used in our scenario scripts. Pasted text
// is never loaded as JavaScript. Only Scenario.define owns the command set.
const ScenarioDraft=(()=>{
  const name=/^[a-zA-Z_]\w*$/;
  const quote=s=>"'"+JSON.stringify(s).slice(1,-1).replaceAll("'","\\'").replaceAll('\\"','"')+"'";
  function format(value,pad=''){
    if(typeof value==='string')return quote(value);
    if(!value||typeof value!=='object')return String(value);
    const arr=Array.isArray(value),[l,r]=arr?'[]':'{}';
    const pieces=Object.entries(value).map(([k,v])=>
      (arr?'':(name.test(k)?k:quote(k))+': ')+format(v,pad+'  '));
    const one=pieces.join(', ');
    return l+(one.length>38||one.includes('\n')?'\n'+pad+'  '+pieces.join(',\n'+pad+'  ')+'\n'+pad:one)+r;
  }
  function source(scene){
    const def=Scenario.definition(scene);
    for(const k of ['props','marks','items','rigs'])if(def[k]&&!Object.keys(def[k]).length)delete def[k];
    const lines=Scenario.calls(scene).map(({op,args})=>{
      const values=args.map(x=>format(x,'  '));
      const call='  s.'+op+'('+values.join(', ')+');';
      return op==='cut'?'\n'+call:call;
    });
    return 'Scenario.define('+format(def)+', s => {\n'+lines.join('\n')+'\n});';
  }
  const advice=[
    ['invalid or duplicate cue','合図名が重複しているか、形式が違います。英字で始まる固有の名前を使います。'],
    ['actor height changed','同じ人物の身長は変えられません。'],
    ['needs a movement command','位置を変えるときは s.walk または s.run を使います。'],
    ['offstage actor','この人物はまだ登場していません。'],['absent actor','この人物はまだ登場していません。'],
    ['unknown actor','人物IDを actors で確認してください。'],['unknown track','人物か小物のIDを確認してください。'],
    ['invalid direction','向きは left / right / up / down です。'],['invalid facing','向きは left / right / up / down です。'],
    ['invalid destination','移動先を [x, y] で指定してください。'],['unknown mark','移動先の名前を marks で確認してください。'],
    ['empty route','移動先と出発点が同じです。'],['too little time','移動時間を長くしてください。'],
    ['first command','最初の命令に s.cut が必要です。'],['invalid duration','時間は正のミリ秒で指定します。']
  ];
  function read(input,fallback){
    let t='',start=0;
    const constants=new Map(Object.entries({adult:144,child:109,wide:[480,228,1],hall:[480,246,1]}));
    const fail=(message,at=start)=>{throw Object.assign(new Error(message),{at})};
    if(input.length>200000)fail('一度に編集できる台本は20万文字までです。');
    const lexer=/\s+|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\r\n])*'|"(?:\\.|[^"\\\r\n])*"|[a-zA-Z_]\w*|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|=>|./y;
    function next(){
      const old=t;
      do{
        start=lexer.lastIndex;
        t=lexer.exec(input)?.[0]||'';
      }while(t&&(/^\s/.test(t)||t.startsWith('//')||t.startsWith('/*')));
      if(t==="'"||t==='"')fail('文字列の末尾に '+t+' が必要です。');
      return old;
    }
    const eat=s=>{if(t!==s)return false;next();return true};
    const need=s=>{if(!eat(s))fail('「'+s+'」が必要です。')};
    function ident(){
      if(!name.test(t))fail('名前を指定してください。');
      return next();
    }
    function string(){
      const raw=t,at=start;
      let decoded;
      next();
      try{
        decoded=JSON.parse(raw[0]==='"'?raw:'"'+raw.slice(1,-1).replace(/\\.|"/g,m=>
          m==="\\'"?"'":m==='"'?'\\"':m)+'"');
      }catch{fail('引用符かエスケープ文字を確認してください。',at)}
      if(/<[!/?a-z]/i.test(decoded))fail('文字列に HTML タグは使えません。',at);
      if(['__proto__','prototype','constructor'].includes(decoded))fail('予約名は使えません。',at);
      return decoded;
    }
    function list(close,depth){
      const items=[];
      while(t!==close){
        items.push(value(depth));
        if(!eat(','))break;
      }
      need(close);return items;
    }
    function value(depth=0){
      if(depth>24)fail('配列や設定の入れ子が深すぎます。');
      if(t.startsWith("'")||t.startsWith('"'))return string();
      if(eat('['))return list(']',depth+1);
      if(eat('{')){
        const o={};
        while(t!=='}'){
          const at=start,k=t.startsWith("'")||t.startsWith('"')?string():ident();
          if(k in o||k==='prototype')fail('使えない、または重複した項目名です。 '+k,at);
          need(':');o[k]=value(depth+1);
          if(!eat(','))break;
        }
        need('}');return o;
      }
      if(eat('true'))return true;
      if(eat('false'))return false;
      if(eat('null'))return null;
      const at=start,negative=eat('-');
      let v;
      if(/^[\d.]/.test(t)&&Number.isFinite(Number(t)))v=Number(next());
      else if(constants.has(t))v=constants.get(next());
      else fail('値を確認してください。文字列は引用符で囲みます。');
      if(negative&&typeof v!=='number')fail('負号は数値にだけ使えます。',at);
      return negative?-v:v;
    }
    function declaration(){
      do{
        const k=ident();need('=');
        constants.set(k,value());
      }while(eat(','));
      eat(';');
    }
    next();
    while(eat('const'))declaration();
    const wrapped=eat('Scenario');
    let spec=fallback;
    if(wrapped){
      need('.');need('define');need('(');spec=value();need(',');
      const parens=eat('(');need('s');if(parens)need(')');need('=>');need('{');
    }
    if(!spec||(!spec.person&&!spec.actors)||!spec.stage||!spec.title)fail('stage、title、actors または person を確認してください。',0);
    const calls=[];
    while(t&&(!wrapped||t!=='}')){
      if(eat('const')){declaration();continue}
      if(eat(';'))continue;
      const from=start;
      if(t!=='s')fail('s.run(...) などのシナリオ命令を入力してください。');
      next();need('.');const op=ident();need('(');
      const args=list(')',0);
      const end=t===';'?start+1:input.slice(0,start).trimEnd().length;
      eat(';');
      if(calls.length>=1000)fail('一度に試せる命令は1000件までです。',from);
      calls.push({from,end,op,args});
    }
    if(wrapped){need('}');need(')');eat(';');eat(',')}
    if(t)fail('台本は一つずつ入力してください。');
    if(!calls.length)fail('最初に s.cut で背景と人物を配置します。',0);
    return {calls,spec,fail};
  }
  function parse(input,fallback,settings,define=Scenario.define){
    const {calls,spec,fail}=read(input,fallback);
    let loc=0;
    try{
      const scene=define(spec,api=>{
        for(const c of calls){
          loc=c.from;
          if(!Object.hasOwn(api,c.op))fail('s.'+c.op+' という命令はありません。',loc);
          api[c.op](...c.args);
        }
      },settings);
      return {scene,calls,spec};
    }catch(e){
      if(e.at!=null)throw e;
      const msg=String(e.message),hint=advice.find(([text])=>msg.includes(text));
      fail((hint?hint[1]+' ':'')+msg,msg.includes('first command')?calls[0].from:loc);
    }
  }
  // Scrubbing and playback use the same phase at each row boundary.
  function linkLoops(rows){
    for(let i=1;i<rows.length;i++){
      const previous=rows[i-1],row=rows[i];
      if(row.step.reaction?.loop&&previous.step.reaction?.loop)
        ScenarioPlayer.continueLoop(previous.beat.step,row.beat.step,previous.ms);
    }
    return rows;
  }
  function compile(input,fallback,ch=0,settings=typeof GameStory==='undefined'?undefined:GameStory.settings){
      const {scene,calls,spec}=parse(input,fallback,settings);
      if(!scene.scripted){
        const source=Scenario.calls(scene);
        calls.forEach((c,i)=>c.pos=source[i].pos);
        return {scene,calls,rows:linkLoops(ScenarioPreview.reel(scene,calls,spec,settings)),person:spec.person};
      }
      const steps=Scenario.calls(scene),beats=new Map();
      let last=null;
      ScenarioPlayer.rehearse(scene,spec.chapter?spec.chapter-1:ch,false,(step,beat)=>{
        if(beat)last=beat;
        beats.set(step,last);
      });
      const rows=scene.steps.map(step=>({step,beat:beats.get(step)}));
      calls.forEach((c,i)=>{
        const row=rows[c.pos=steps[i].pos];
        row.from??=c.from;row.end=c.end;
      });
      for(const row of rows){
        const {step,beat}=row;
        const action=step.visit?0:beat.step.motion.duration;
        if(!Number.isFinite(action)||action<0)throw Object.assign(Error('動作時間を確認してください。'),{at:row.from});
        row.ms=Math.max(action,step.body?Math.min(6000,1050+step.body.length*85):
          step.visit||step.encounter?1250:action||700);
      }
      return {scene,calls,rows:linkLoops(rows)};
  }
  return {source,compile,parse,read};
})();
