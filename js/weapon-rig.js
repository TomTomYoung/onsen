'use strict';
// Axes on the ORIGINAL 640 x 560 drawings: first visible pixel after the
// knuckles, then the tip. Shorten the axis when it turns into the screen.
// A null means the entire weapon is behind the body. Never rotate the actor.
const WeaponRig=(()=>{
  const axes={
    mioKnife:[
      [60,59,72,49],[190,57,201,46],[319,71,337,65],[447,56,457,46],[566,53,581,47],
      [48,146,54,138],[174,147,184,138],[302,140,289,144],[431,142,418,149],[559,138,543,143],
      [44,250,30,249],[189,250,191,236],[335,260,349,253],[486,278,504,271],[615,295,631,303],
      [91,419,104,427],[212,427,224,433],[343,434,357,438],[458,411,474,417],[586,407,605,405],
      [71,499,80,494],[192,510,207,506],[319,514,338,508],[449,510,462,505],[574,511,584,503]
    ],
    sword:[
      [72,68,97,40],[198,70,230,57],[329,69,355,45],[458,66,476,35],[586,48,585,7],
      [60,148,39,122],[192,145,162,123],[312,135,290,125],[433,135,401,130],[567,136,533,129],
      [57,247,24,243],[181,255,157,239],[316,253,307,227],[463,276,483,248],[598,285,629,271],
      [85,397,119,391],[212,416,242,427],[338,417,370,434],[454,427,486,439],[578,417,607,429],
      [68,513,93,527],[198,517,227,514],[325,508,352,495],[454,519,481,494],[585,515,611,490]
    ],
    wrench:[
      [85,60,92,45],[205,64,218,49],[330,63,342,49],[454,55,461,37],[563,35,545,18],
      [49,148,30,137],[168,149,149,132],[289,146,272,145],[431,147,408,145],[552,140,534,138],
      [50,254,31,244],[183,250,183,231],[340,253,351,237],[476,271,494,255],[604,285,626,282],
      [87,415,111,426],[209,429,233,435],[331,428,351,436],[468,411,490,410],[582,397,599,381],
      [73,509,88,496],[204,513,221,497],[332,513,351,498],[460,510,475,493],[594,508,606,491]
    ],
    mioSword:[
      [73,66,100,37],[201,71,238,55],[330,68,362,41],[466,59,485,26],[589,46,591,4],
      [60,143,35,119],[189,141,158,117],[314,128,278,124],[434,129,397,126],[565,131,525,127],
      [52,244,12,240],[178,248,150,234],[320,252,310,226],[474,274,499,243],[604,282,638,270],
      [92,397,125,390],[209,418,238,428],[340,419,372,438],[464,427,494,439],[582,417,615,429],
      [73,513,100,523],[206,513,237,509],[342,508,371,493],[466,515,493,489],[586,514,614,485]
    ],
    mioBat:[
      [72,66,101,37],[200,59,225,21],[303,49,307,10],[423,48,399,18],[557,37,543,9],
      [42,146,23,122],[165,145,146,122],[300,148,278,124],[415,154,392,131],[553,162,527,137],
      [46,289,10,275],[188,294,163,298],[338,293,381,293],[467,288,506,288],[592,279,624,270],
      [77,385,101,364],[206,379,220,363],null,[434,382,408,378],[567,396,556,397],
      [83,510,89,510],[208,516,228,530],[332,520,351,534],[461,519,487,522],[583,517,614,484]
    ]
  };
  // Each skin is sampled in the weapon's own pixel coordinates. S is
  // distance from the grip, D from the tip and V across the shaft.
  const ink='#170f25';
  const skins={
    echoBat(s,d,v){
      if(d<0||s<0||Math.abs(v)>Math.min(3+s*.18,5.8))return;
      if(d<1||Math.abs(v)>Math.min(1.9+s*.18,4.6))return ink;
      if(s<6)return '#835da0';
      if((d%8)<2)return '#ffe574';
      return v<0?'#95fff5':v<2?'#3fbbd8':'#3365a8';
    },
    gravityHammer(s,d,v){
      const k=Math.abs(v);
      if(s<0||d<0||k>(d<12?9:3))return;
      if(d<1||k>(d<12?7.8:1.9))return ink;
      if(d>11)return s%5<2?'#9372ae':'#654779';
      if(Math.abs(d-6.5)+k<4.3)return k<1.6?'#a8ffff':'#36a6cf';
      return k>6?'#f9cb76':v<0?'#966ce5':'#443061';
    },
    giantWrench(s,d,v){
      const k=Math.abs(v);
      if(s<0||d<0||k>(d<12?8.6:3.6))return;
      if(d<6&&k<3)return;
      if(k>(d<12?7.2:2.2)||d<1||(d<7&&k<4))return ink;
      if(d>12)return s%6<2?'#fdcd4b':'#dd732b';
      return d<4?'#f8fdff':d<6?'#a3d1ee':k<2?'#4b5383':v<0?'#ffc147':'#b8562e';
    },
    dos(s,d,v){
      if(s<0||d<0)return;
      const k=Math.abs(v+.5),width=s<3?4.8:Math.min(3.5,.8+d*.65);
      if(k>width)return;
      if(s<.8||k>width-.9||d<1)return ink;
      if(s<3)return '#e9922c';
      return v<0?'#83bddc':'#f8ffff';
    },
    caneBlade(s,d,v){
      if(s<0||d<0||Math.abs(v)>(s<5?4:2.5))return;
      if(s<.8||d<1||Math.abs(v)>(s<5?3:1.5))return ink;
      return s<5?'#ce3562':v<0?'#9479eb':'#ffe691';
    },
    // Blade and guard share the wood sword's palm-to-tip line. Keep the
    // spine shallow so the cutting edge still crosses the registered hit.
    katana(s,d,v){
      if(s<0||d<0)return;
      const k=Math.abs(v);
      if(s<=4){
        if(k>6.7)return;
        if(k>5.3||s<.9||s>3.2)return ink;
        return k<2.6?'#f6c55e':v<0?'#df923b':'#8a4938';
      }
      const curve=1.2*Math.sin(Math.PI*s/(s+d));
      const edge=v-curve;
      const width=Math.min(3.4,1.2+d*.56);
      if(Math.abs(edge)>width)return;
      if(Math.abs(edge)>width-1.15||d<.85)return ink;
      if(s<6)return '#ffd485';
      if(edge>1||d<3)return '#f2ffff';
      if(edge<-.8)return '#46618c';
      return d>6&&d<9?'#d4f6ff':'#8ccdeb';
    },
    shinai(s,d,v){
      if(s<0||d<0)return;
      const k=Math.abs(v);
      if(s<3&&k<6.2)return s<1||k>5?ink:'#9d5432';
      if(k>3.55)return;
      if(k>2.4||d<1)return ink;
      if(d<4||Math.abs(d-(s+d)*.32)<1.3)return v<0?'#fffdec':'#839498';
      return v<-1?'#ffdb86':v<-.2?'#916035':v<1.3?'#edac52':'#a86131';
    },
    nailBat(s,d,v){
      if(s<0||d<0)return;
      const k=Math.abs(v),length=s+d;
      const radius=Math.min(5.6,3+s*.14,d+3.1);
      if(k>radius){
        if(length<16||s<7||k>10)return;
        const nail=Math.abs(d-(v<0?4:7))%8;
        const width=Math.min(nail,8-nail);
        if(width>1.55||d<2)return;
        return width>.66||k>9?ink:k<7?'#6596c8':'#daffff';
      }
      if(s<1||d<1||k>radius-1.1)return ink;
      if(s<6)return v<0?'#8f668d':'#472a4f';
      if(s<8)return '#efce81';
      if(d<2.6)return '#ffb960';
      return v<-2.2?'#ee905c':v<0?'#bc573d':v<1.5?'#963b2c':'#612837';
    },
    stick(s,d,v){
      const k=Math.abs(v);
      if(s<0||d<0)return;
      if(d>7&&d<14&&v<-2&&Math.abs(v-(d-15))<2)return Math.abs(v-(d-15))<.95?'#c68743':ink;
      const width=d<2?2.85:d<9?3.95:3.7;
      if(k>width)return;
      if(s<1||d<1||k>width-1.1)return ink;
      if(d<3)return '#ffd68a';
      if(s<5)return k>2?'#562826':s<2?'#b23424':v<0?'#ffe7ad':'#b97853';
      if((d>8&&d<9&&v>0)||(s>6&&s<8&&v<0))return '#67362a';
      return v<-.75?'#eeae57':v<.6?'#a46036':'#66322a';
    },
    pipe(s,d,v){
      if(s<0||d<0)return;
      const k=Math.abs(v);
      if(d<5){
        const r=Math.hypot((d-2.5)*1.82,v);
        if(r<2.9)return '#19233c';
        if(r<4.4)return v<0?'#e5ffff':'#739cb8';
        if(r<5.6)return ink;
        if(d<2.5)return;
      }
      if(k>4.15)return;
      if(s<1||k>2.9)return ink;
      if((s>=2&&s<5)||(s>=6&&s<7))return v<0?'#369491':'#123b4c';
      if(d<6)return '#365270';
      return v<-1.6?'#80b5d1':v<-.3?'#e1ffff':v<1?'#66a3b9':'#365673';
    },
    hammer(s,d,v){
      const k=Math.abs(v);
      if(d<0)return;
      if(d<10 && k<=8){
        const face=k>=5;
        if(d<1||d>=9||k>7||(face&&k<6)||(k<5&&(d<2||d>=8)))return ink;
        if(face)return d<3?'#efffff':d<6?'#abc9e5':'#657fa8';
        return d<3?'#a5c7ef':d>=6?'#343355':v<-2?'#7b8fb6':'#536188';
      }
      if(s<0||k>3.3)return;
      if(k>=2||s<.8)return ink;
      if(s<4)return v<0?'#fb6042':'#aa2533';
      return v<-.75?'#f8c266':v<.65?'#c37739':'#753527';
    }
  };
  // Lengths of the shaft crossing hair, fists or a planted foot. Within
  // that run only replace pixels covered by the new shaft, never punch a
  // transparent slot through an opaque part of the figure.
  const overlaps={
    mioKnife:[14,14,14,13,13,10,10,1,1,1,1,0,11,1,1,1,1,1,8,1,8,8,10,9,10],
    sword:[4,4,4,4,29,21,20,15,13,13,13,11,9,4,6,5,5,5,24,21,4,6,4,4,4],
    mioSword:[0,0,0,0,11,18,20,16,14,13,12,12,8,0,0,0,0,0,20,19,0,0,0,0,0],
    mioBat:[3,4,4,7,4,6,7,6,7,5,3,5,1,1,1,3,6,0,6,6,2,2,2,2,3],
    wrench:[2,3,3,3,3,4,4,2,2,2,4,2,2,2,2,2,4,7,2,2,2,2,2,2,2]
  };
  function halfWidth(base,s,d){
    if(base==='knife')return 3.4;
    if(base==='wrench')return d<12?7.8:3.3;
    if(base==='bat')return 4.5+Math.min(4.5,s*.36);
    return 6.8;
  }
  const cache=new Map();
  function compose(id,weapon){
    const clip=AttackData[id],track=axes[clip.id],skin=skins[weapon];
    const key=id+'/'+weapon;
    if(cache.has(key))return cache.get(key);
    if(!track||!skin)throw Error('Missing weapon track or skin: '+key);
    const sheet=document.createElement('canvas');
    sheet.width=640;sheet.height=560;
    const c=sheet.getContext('2d');
    const index=clip.sheet?0:id;
    c.drawImage(art[clip.sheet||'partyAttacks'],index%5*640,Math.floor(index/5)*560,640,560,0,0,640,560);
    // Remove the stock weapon on the native pixel grid. Draw the new one
    // BEHIND the remaining foreground so no grip ever covers the fingers.
    c.globalCompositeOperation='destination-over';
    track.forEach((axis,i)=>{
      if(!axis)return;
      const [x,y,tx,ty]=axis,L=Math.hypot(tx-x,ty-y),u=(tx-x)/L,w=(ty-y)/L;
      const left=i%5*128,top=Math.floor(i/5)*112;
      for(let b=Math.max(top+1,Math.min(y,ty)-12);b<=Math.min(top+110,Math.max(y,ty)+12);b++){
        for(let a=Math.max(left+1,Math.min(x,tx)-12);a<=Math.min(left+126,Math.max(x,tx)+12);a++){
          const s=(a-x)*u+(b-y)*w,v=(b-y)*u-(a-x)*w,d=L-s;
          const color=skin(s,d,v);
          if(s>=0&&d>=-3.5&&Math.abs(v)<=halfWidth(clip.weapon||clip.id,s,d)
             &&(color||s>=overlaps[clip.id][i]))c.clearRect(a,b,1,1);
          if(color){c.fillStyle=color;c.fillRect(a,b,1,1)}
        }
      }
    });
    cache.set(key,sheet);
    return sheet;
  }
  return {compose};
})();
