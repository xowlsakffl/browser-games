import { abilities, character } from './history.js';

// Draw a small woodblock-style portrait once for both web and PNG. No third-party assets.
export function portrait(canvas,r){
  const {role,period,seed,stats}=character(r);
  const ctx=canvas.getContext('2d');
  canvas.width=canvas.height=600;
  ctx.scale(2,2);
  const ink='#202d2e',paper='#fae8bf',skin=['#f1c08a','#e9af7a','#f8ca93','#e9b686'][seed%4];
  const coat=['#30675b','#495e74','#a8412a','#7a503b','#375563','#733f45'][seed%6];
  const recent=period==='recent'||period==='modern';
  const early=period==='early';
  const guard=/병|장수|장교|정찰|포로/.test(role);
  const noble=/유생|서기|역관|내시|장수|밀정|의원|약재상|감독관|필사공/.test(role);
  const braid=/직조|무당|기생|재봉|안내|매표|교사/.test(role);
  const shade='#c3724d';
  function shape(path,color,line=2.5){
    const p=new Path2D(path);
    if(color){ctx.fillStyle=color;ctx.fill(p);}
    if(line){ctx.lineWidth=line;ctx.strokeStyle=ink;ctx.stroke(p);}
  }
  function oval(x,y,rx,ry,fill,line=0){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
    if(line){ctx.lineWidth=line;ctx.strokeStyle=ink;ctx.stroke();}
  }
  oval(150,150,146,146,paper);oval(150,150,141,141,'#dfc596',2);ctx.clip();
  oval(196,100,85,85,'#cb5137');
  shape('M0 162 L40 139 64 145 109 120 228 173 273 142 300 144 V300 H0Z','#987b50',0);
  shape('M0 198 L43 157 61 168 94 159 255 198 300 170 V300 H0Z','#566a5b',0);
  for(let y=191;y<263;y+=6){ctx.fillStyle='#eedaae66';ctx.fillRect(0,y,300,1);}
  if(seed%2){ctx.translate(300,0);ctx.scale(-1,1);}
  if(braid||early)shape('M93 89 Q66 118 75 178 L50 227 L140 212 218 206 Q228 113 186 76Z',ink);
  shape('M11 302 L25 248 Q30 231 104 207 L144 192 203 210 Q259 223 269 255 L292 302Z',coat,4);
  shape('M120 170 L116 207 L157 243 196 205 183 159Z',skin);
  shape('M119 173 L119 199 L176 227 191 206 180 160Z',shade,0);
  if(early){shape('M70 219 L103 201 124 226 128 212 162 245 179 216 189 224 206 208 243 228 226 239 232 251 197 258 199 270 138 295 118 271 103 273 96 250 75 242 85 229Z','#b47a45');}
  else if(recent){shape('M99 207 L115 194 157 237 191 195 211 211 184 259 158 239 125 264Z',paper);shape('M154 244 L157 295 M165 254 L165 290',null);oval(174,271,3,3,paper);}
  else{shape('M108 198 L171 251 198 217 209 230 127 301 94 301 150 260 89 212Z',paper);shape('M205 205 L216 217 123 303 96 304Z',paper);shape('M198 226 L128 291 M102 209 L156 254',null,1);}
  if(guard){for(const x of [42,209])for(let y=234;y<285;y+=13)shape('M'+x+' '+y+' l48 4 -4 10 -48 -4Z','#43535c',2);}
  shape('M99 146 Q79 138 84 160 Q93 183 109 171 Q124 201 159 207 Q192 207 205 166 L211 117 Q197 69 134 76 Q85 80 99 146Z',skin,3);
  shape('M97 144 L104 155 108 172 Q122 206 159 207 Q132 194 126 166 L126 120 111 122Z','#ce8259',0);
  oval(133,163,11,5,'#d88963');oval(193,162,8,4,'#d88963');
  shape('M92 153 Q99 152 100 163 M158 143 L153 161 163 163',null,2);
  const wary=Number(stats[2])>3;
  shape(wary?'M116 134 Q130 124 148 137 Q130 133 116 134 M173 136 Q189 122 200 132':'M117 127 L147 133 145 136Z M173 135 L198 126 176 138Z',ink,3);
  for(const x of [135,185]){
    oval(x,147,10,4,paper);oval(x+2,146,3.6,4,ink);
    shape('M'+(x-11)+' 146 q9 -6 22 0',null,2.6);
  }
  shape(wary?'M144 180 Q164 186 181 172 M179 171 l5 4':'M147 179 Q160 174 175 180 M153 184 l11 0',null,2.8);
  if(guard||noble||(!braid&&!recent&&seed%3===0)){
    shape('M160 168 Q145 164 130 180 Q144 177 160 168 M163 168 Q174 165 187 178Z',ink,1);
    shape('M143 197 Q159 202 176 196 L163 220 159 211 154 221Z',ink,1);
  }
  if(role==='승려')shape('M96 143 Q70 73 150 61 Q215 61 210 128 Q135 100 96 143',skin,2);
  else shape('M88 144 Q62 99 103 74 C137 44 214 66 215 125 Q192 120 172 102 Q153 119 123 121 L114 152 104 142Z',ink);
  if(guard){shape('M73 133 Q71 49 143 44 Q209 44 224 112 L210 126 Q143 95 73 133Z','#405560',4);shape('M143 44 Q168 80 165 112 L151 110 Q155 79 136 44Z','#d0a95a');shape('M71 127 Q128 95 228 113 L227 124 Q132 108 73 141Z','#d4aa60');oval(142,41,11,11,'#bf4f32',2);}
  else if(noble&&!recent){shape('M87 104 L104 37 Q152 18 197 39 L206 96Z',ink);oval(146,102,119,14,ink);shape('M113 40 L103 89 M120 43 L114 71 M30 101 Q111 89 254 100','#394947',0);}
  else if(braid&&!recent){oval(89,94,31,27,ink);shape('M65 99 L142 74',null,6);oval(75,96,11,11,'#b02924',2);oval(75,96,4,4,'#e7c773');}
  else if(recent&&seed%2===1){shape('M83 112 Q56 50 146 56 Q209 55 215 102 Q141 85 83 112Z',coat);shape('M90 112 Q156 78 242 103 Q234 126 90 112Z',ink);}
  else if(!recent&&role!=='승려'){
    if(!early)oval(144,66,27,32,ink);
    shape('M86 112 Q140 86 210 102 L214 119 Q159 102 86 133Z',early?'#ae5e3d':paper);
    shape('M85 115 L42 99 60 122 43 133 88 127Z',paper);
  }
  if(recent&&/사장|교사|회사원|학생|기자/.test(role)){
    for(const x of [134,186])oval(x,148,19,15,'#fff3',2.5);
    shape('M152 146 L168 146 M114 146 L97 139',null);
  }
}

// Fixed 25×25 QR, byte mode, version 2-L, mask 0. Only the public homepage is encoded.
export function homeQR(){
  const url='https://jeonsaengrok.com/';
  const bits='0100'+url.length.toString(2).padStart(8,'0')+[...url].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join('')+'0000';
  const data=bits.match(/.{8}/g).map(s=>parseInt(s,2));
  for(let i=0;data.length<34;i++)data.push(i%2?17:236);
  function mul(a,b){
    let p=0;
    while(b){if(b&1)p^=a;b>>>=1;a=(a<<1)^((a&128)?285:0);}
    return p;
  }
  const generator=[216,194,159,111,199,94,95,113,157,193];
  const ecc=Array(10).fill(0);
  for(const n of data){const lead=n^ecc.shift();ecc.push(0);generator.forEach((g,i)=>ecc[i]^=mul(lead,g));}
  const bytes=data.concat(ecc);
  const q=Array.from({length:25},()=>Array(25).fill(null));
  for(let i=0;i<25;i++)q[6][i]=q[i][6]=!(i%2);
  for(const [x,y] of [[3,3],[21,3],[3,21],[18,18]]){
    const align=x===18,r=align?2:4;
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      const d=Math.max(Math.abs(i),Math.abs(j));
      if(q[y+i] && x+j>=0 && x+j<25)q[y+i][x+j]=align?d!==1:d!==2&&d!==4;
    }
  }
  for(let i=0;i<15;i++){
    const on=Boolean(0x77c4&(1<<i));
    if(i<8)q[i<6?i:i+1][8]=on;else q[8][i===8?7:14-i]=on;
    if(i<8)q[8][24-i]=on;else q[10+i][8]=on;
  }
  q[17][8]=true;
  let bit=0,up=true;
  for(let right=24;right>0;right-=2){
    if(right===6)right--;
    for(let v=0;v<25;v++)for(const x of [right,right-1]){
      const y=up?24-v:v;
      if(q[y][x]!==null)continue;
      q[y][x]=Boolean((bytes[bit>>3]>>>(7-bit%8))&1)!==((x+y)%2===0);bit++;
    }
    up=!up;
  }
  return q;
}

export async function drawPoster(canvas,r,avatar,background){
  const ink='#193c35',red='#9b3827',gold='#dcc289',paper='#fbf2de';
  canvas.width=1080;canvas.height=1600;
  const c=canvas.getContext('2d');
  function block(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function text(s,x,y,size,color,w=915,serif=false){
    c.font='700 '+size+'px '+(serif?'LocalMyeongjo,serif':'LocalSuit,sans-serif');
    c.fillStyle=color;c.fillText(s,x,y,w);
  }
  await Promise.allSettled([document.fonts.load('700 48px LocalMyeongjo',r.role+r.headline+r.verdict),document.fonts.load('700 36px LocalSuit',r.cause),background.decode()]);
  const top=Math.max(...Array.from(r.stats,Number));
  const lead=abilities[Array.from(r.stats,Number).indexOf(top)];
  const seal=({배짱:'겁보다 발이 먼저',물욕:'손해는 못 참지',처세:'눈치로 먹고산다',의리:'결국 또 내 몫'})[lead]||'이름을 남기다';
  // A folded register, a cut-paper portrait and a stamp in the strongest stat's colour.
  block(0,0,1080,1600,ink);block(23,23,1034,1554,paper);
  if(background.naturalWidth){
    const h=Math.min(background.naturalHeight,background.naturalWidth*530/1034);
    c.drawImage(background,0,(background.naturalHeight-h)/2,background.naturalWidth,h,23,23,1034,530);
  }
  const fade=c.createLinearGradient(0,23,0,553);fade.addColorStop(0,'#faefd836');fade.addColorStop(1,paper);
  c.fillStyle=fade;c.fillRect(23,23,1034,530);
  const wash=c.createLinearGradient(25,0,700,0);wash.addColorStop(0,paper);wash.addColorStop(.64,'#fbf2dede');wash.addColorStop(1,'#fbf2de00');c.fillStyle=wash;c.fillRect(23,23,710,529);
  block(71,74,184,66,red);text('전 생 록',95,120,38,paper,143,true);
  text('전생 인물첩',280,120,33,ink,248,true);
  c.save();c.beginPath();c.arc(790,294,211,0,Math.PI*2);c.fillStyle='#f6e2b5';c.fill();c.clip();c.drawImage(avatar,568,72,444,444);c.restore();
  c.beginPath();c.arc(790,294,211,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=4;c.stroke();
  text(r.era,82,238,41,ink,463,true);
  text(r.role,72,377,120,ink,483,true);
  block(79,431,460,68,ink);text(seal,104,479,39,paper,408,true);
  text(r.place,82,585,36,'#604d35',920,true);block(80,622,920,2,'#baa279');
  text('그날의 선택',82,688,32,red,193);
  text(r.headline,288,689,38,ink,710,true);
  text('“'+r.verdict+'”',78,786,53,red,923,true);
  abilities.forEach((label,i)=>{
    const x=83+i%2*475,y=887+Math.floor(i/2)*77;
    text(label,x,y,34,ink,106);
    for(let j=0;j<5;j++)block(x+104+j*60,y-29,48,29,j<Number(r.stats[i])?(label===lead?red:ink):'#dfd4b9');
    text(String(r.stats[i]),x+411,y,31,ink,44);
  });
  block(52,1022,976,292,ink);
  text('마지막 유언   ·   향년 '+r.age+'세'+(r.appendix?'   ·   외전':''),92,1096,35,gold,880);
  text('“'+r.lastWords+'”',90,1190,56,paper,890,true);
  text('사인  '+r.cause,94,1262,33,'#ede4cd',887);
  text('너라면 뭘 골랐을까?',78,1422,54,ink,690,true);
  text('전생 테스트    jeonsaengrok.com',82,1502,34,red,663);
  block(801,1354,198,198,'#fff');
  homeQR().forEach((row,y)=>row.forEach((on,x)=>{if(on)block(825+x*6,1378+y*6,6,6,'#101010');}));
  return new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(new Error('PNG')),'image/png'));
}
