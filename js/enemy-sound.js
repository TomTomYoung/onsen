'use strict';
// Procedural creature voices. Each call has its own pitch contour in Hz,
// duration, articulation and attack texture. No samples or shared game RNG.
const EnemySound = (() => {
  // Voice, seconds, pitch knots, number of syllables, modulation, attack, tuning.
  const town = {
    tanuki: ['yip',.43,[320,640,430,560,200],2,17,'tail',1.1],
    punk:   ['bark',.46,[117,174,365,153,86],1,24,'punch',1.16],
    alien:  ['warp',.58,[260,980,520,430,1420,288],2,32,'beam',1.09],
    boss:   ['bubble',.78,[170,86,214,122,324,55],4,16,'bucket',.85],
    slime:  ['bubble',.46,[320,1090,480,160,525],2,9,'splash',1.17],
    giant:  ['roar',.84,[62,83,151,114,94,46],1,27,'crush',.76],
    invader:['warp',.52,[1450,940,1070,640,224],3,47,'beam',.77],
    cub:    ['yip',.36,[440,860,620,320],2,29,'tail',1.38],
    thug:   ['bark',.3,[205,385,210,155],2,19,'punch',1.33],
    drone:  ['bot',.33,[760,730,1220,890],3,12,'zap',1.27],
  };
  // Same indices as MountainCombat.list, including summoned companions.
  const ridge = [
    ['bark',.41,[152,427,217,98,162],2,39,'bite',1.02],    // 野良犬
    ['rasp',.45,[645,848,526,391],2,55,'claw',1.37],       // 凶暴カラス
    ['yip',.48,[440,943,590,1130,740],3,22,'stone',1.2],
    ['buzz',.56,[259,409,348,580,370],1,62,'sting',1.45],
    ['roar',.49,[72,178,123,81],2,32,'crush',1.14],
    ['bark',.32,[238,323,450,207],1,36,'cracker',1.2],
    ['bark',.46,[157,110,187,77],2,31,'wreck',.87],
    ['click',.41,[350,870,637,274],4,51,'pincer',1.14],
    ['bubble',.38,[175,245,521,604],1,21,'suck',1.15],
    ['hiss',.55,[800,1250,1520,622],2,67,'fangs',1.24],
    ['bubble',.66,[93,208,142,294,97],2,14,'gulp',.76],
    ['roar',.74,[82,129,221,164,68],1,41,'claw',.73],
    ['bark',.54,[161,256,208,193,135],3,25,'net',1.03],
    ['bot',.46,[1550,970,1050,610,1300],3,23,'zap',1.18],
    ['yip',.51,[680,437,563,955,385],2,13,'stone',.86],
    ['click',.42,[922,621,284,154],6,65,'chomp',1.17],
    ['bubble',.59,[254,666,275,872,93],3,41,'splash',.82],
    ['rasp',.55,[230,570,1040,480,866,186],2,46,'zap',.91],
    ['bot',.44,[976,949,485,506,232],2,34,'zap',.8],
    ['bot',.49,[478,690,897,1133,1488],4,15,'punch',1.26],
    ['bot',.63,[410,231,295,161,80],2,53,'cannon',.87],
    ['rasp',.68,[166,232,493,352,216,92],3,28,'flurry',.94],
    ['roar',.79,[111,309,290,165,340,66],2,19,'wave',.86],
    ['bark',.37,[92,214,278,109],1,50,'chain',.87],
  ];
  function key(f, slot = -1) {
    const unit = slot === -1 ? f : f.escorts[-slot-2];
    if(f.episode)return f.episode.enemies[-slot-1].voice;
    if (f.ridge) return unit.species;
    if (slot === -1) return f.id in town ? f.id : 'drone';
    return ({tanuki:'cub',punk:'thug'})[unit.key] || 'drone';
  }
  const profile = id => (typeof id === 'number' ? ridge[id] : town[id]) || town.drone;
  const electric = new Set(['beam','zap','sting']);
  const liquid = new Set(['splash','wave','suck','gulp']);
  const metallic = new Set(['pincer','chain','wreck','cannon']);
  const rate = 24000, tau = Math.PI*2;
  function render(ctx, id, stage, heavy = false) {
    const [voice, length, curve, count, vibrato, attack, tune] = profile(id);
    const full = stage === 'cry', call = full || stage === 'effort';
    const start = stage === 'launch';
    const layered = ['pincer','fangs','chomp','flurry','bucket','cannon','chain'].includes(attack);
    const high=electric.has(attack), hiss=liquid.has(attack), metal=metallic.has(attack);
    const duration = call ? full ? length : Math.min(length*.54,heavy ? .32 : .21)
      : start ? (heavy ? .22 : .145) : layered || heavy ? .35 : .235;
    const buf=ctx.createBuffer(1,Math.round(rate*duration),rate), data=buf.getChannelData(0);
    let phase=0, seed=curve[0], low=0, mid=0, power=0;
    const freq=tune*(heavy ? .81 : 1);
    for(let j=0;j<data.length;j++){
      const s=j/data.length, t=j/rate;
      seed=(Math.imul(seed,1664525)+1013904223)|0;
      const noise=seed/2147483648;
      low+=.12*(noise-low);
      mid+=.58*(noise-mid);
      const air=mid-low;
      let v;
      if(call){
        const syllables=full?count:Math.min(count,2);
        const p=(curve.length-1)*Math.floor(s*96)/96, i=Math.floor(p);
        const base=curve[i]+(curve[i+1]-curve[i])*(p-i);
        const wave=Math.sin(tau*vibrato*t);
        phase+=tau/rate*base*(full?1:heavy ? .85 : 1.09)*(1+.063*wave);
        const voicePhase=phase+.26*Math.sin(phase*2.01);
        const syllable=Math.sin(Math.PI*((s*syllables)%1));
        const tone=Math.sin(voicePhase), pulse=Math.tanh(3.3*(tone+.26*wave));
        switch(voice){
          case 'yip': v=pulse+.6*Math.sin(phase*1.99+.8*wave); break;
          case 'bark': v=pulse+.65*Math.sin(phase*2.99+1.1*wave)+1.4*air; break;
          case 'roar': v=Math.sin(phase)+.8*Math.tanh(3*Math.sin(phase*2.52+wave))+2.6*low+.55*air; break;
          case 'rasp': v=pulse*(.58+.42*wave)+Math.sin(phase*1.47)+1.1*air; break;
          case 'bubble': v=Math.sin(phase+1.7*Math.sin(.48*phase)+.6*wave)+.4*Math.sin(2.05*phase); break;
          case 'warp': v=Math.sin(phase+2*wave)+.58*Math.sin(phase*1.38+wave); break;
          case 'bot': v=pulse*.7+Math.sin(phase*1.51+1.6*Math.sin(phase*1.98)); break;
          case 'buzz': v=Math.tanh(4*Math.sin(phase*2)+pulse)+air*.7; break;
          case 'hiss': v=2.3*(noise-mid)+air+.24*Math.sin(phase+wave); break;
          case 'click': v=2*air+.65*Math.sin(phase*2.4); break;
        }
        const envelope=voice==='click'?syllable**5:syllable**.65;
        v*=envelope*(1-.37*s);
      }else if(start){
        const wind=Math.sin(Math.PI*s);
        const sweep=high?1060-720*s:hiss?170+540*s:370-260*s;
        phase+=tau*freq*sweep/rate;
        const color = high ? .62*Math.sin(phase+2*Math.sin(phase*1.75))
          : hiss ? .45*Math.sin(phase) : metal ? .24*Math.sin(phase*3.12)+.17*Math.sin(phase*4)
          : attack==='stone' ? .26*Math.sin(phase*2) : .26*Math.sin(phase*.56);
        v=wind*wind*(1.8*low+air*(.45+s)*tune+color);
      }else{
        // Several short transients for a real multi-hit move, one damage event per contact.
        const hits = attack==='chomp' ? 3 : attack==='bucket' && heavy ? 8 : layered ? 2 : 1;
        const gap = hits===8 ? .038 : .062;
        const part=Math.min(hits-1,Math.floor(t/gap));
        const age=t-gap*part, u=age*freq*(1+.09*part);
        const ring=(hz,k)=>Math.sin(tau*hz*u)*Math.exp(-k*age);
        const drop=(base,bend,k)=>Math.sin(tau*(base*u+bend*(1-Math.exp(-u*70))))*Math.exp(-k*age);
        const hit=drop(86,2.8,24), snap=air*Math.exp(-58*age);
        switch(attack){
          case 'bite': case 'fangs': case 'chomp': v=hit+2.2*snap+ring(885,73);break;
          case 'claw': case 'tail': v=.7*hit+2.7*air*Math.exp(-23*age)+ring(1750,44);break;
          case 'stone': v=hit+ring(687,36)+.63*ring(2384,43)+snap;break;
          case 'sting': v=drop(305,23,32)+1.6*snap+.42*hit;break;
          case 'crush': case 'cannon': v=1.4*drop(57,2.3,14)+3*low*Math.exp(-19*age)+snap;break;
          case 'cracker': v=3.6*snap+hit+2*noise*Math.exp(-22*age);break;
          case 'pincer': case 'chain': case 'wreck': v=hit+ring(846,22)+ring(2233,19)+1.9*snap;break;
          case 'beam': case 'zap': v=drop(125,22,17)+1.5*air*Math.exp(-24*age)+.42*ring(1187,20);break;
          case 'gulp': case 'suck': v=drop(160,6,16)+.6*ring(250,22)+2*low*Math.exp(-16*age);break;
          case 'wave': case 'splash': v=2.8*mid*Math.exp(-13*age)+drop(125,6,20);break;
          case 'bucket': v=hit+ring(503,41)+ring(1253,60)+snap;break;
          case 'net': v=2.6*air*Math.exp(-20*age)+.75*hit;break;
          default: v=hit+1.6*snap+1.3*low*Math.exp(-27*age);
        }
        v*=Math.min(1,age*1500)*(1-.09*part);
      }
      data[j]=Math.tanh(v)*Math.min(1,t*750,(duration-t)*130);
      power+=data[j]*data[j];
    }
    // Match perceived level across thin chirps, noise and low growls.
    const gain=Math.min(1.5,(call ? .29 : .245)/Math.sqrt(power/data.length));
    for(let j=0;j<data.length;j++)data[j]=Math.max(-1, Math.min(1, data[j]*gain));
    return buf;
  }
  return { key, profile, render };
})();
