import test from 'node:test';
import assert from 'node:assert/strict';
import { api } from '../worker/api.mjs';
import { localD1 } from './local-d1.mjs';
import { questions, validAnswers, surveyVersion, landscapes } from '../web/survey.js';
import { generateReading } from '../web/reading.js';
import { drawContext, shortRole, jobCards, settingForAnswers } from '../web/history.js';
const base=[2,3,1,0,1,1,2,2,0];
const generated = {
  title:'갈림길에서', role:'짐꾼', summary:'누구의 짐을 먼저 나를지 정하는 날입니다.',
  opening:'당신은 짐을 나를 차례를 기다렸습니다.', deed:'당신은 기다리던 이에게 자기 차례를 내주었습니다.',
  choiceMade:'뒤에 선 이에게 차례를 내준다', choiceOther:'내 짐부터 배에 싣는다',
  habitCue:'친구에게 먼저 가서 무슨 도움이 필요한지 묻는다',
  middle:'그는 해가 지기 전에 집에 닿았습니다.', ending:'그다음 날에는 그가 당신의 짐을 받아 들었습니다.',
  crossroads:'뱃사공이 빈자리 하나를 가리켰습니다.', consequence:'배가 떠난 뒤 당신의 짐은 강가에 남았습니다.',
  later:'이제는 두 사람이 번갈아 먼저 배에 올랐습니다.', keepsake:'닳은 짐끈',
  keepsakeStory:'짐끈을 건네받은 동무가 자기 짐에 둘렀습니다.', otherOutcome:'먼저 탔다면 동무는 강가에서 하룻밤을 더 보냈을 겁니다.',
  presentFortune:'급한 날이면 먼저 자리를 비워 주는 동료가 곁에 있습니다.',
  focusHabit:'급한 동료의 짐을 챙겼습니다.',
};

function makeRequest(answers,extra={}) {
  return new Request('https://site.test/api/reading',{
    method:'POST',headers:{'Content-Type':'application/json','X-Survey-Version':String(surveyVersion)},
    body:JSON.stringify({answers,...extra}),
  });
}
async function run(profile, story=generated) {
  let input, schema;
  const db=localD1();
  const response=await api(makeRequest(profile),{OPENAI_API_KEY:'test',DB:db},async (_url,options)=>{
    const payload=JSON.parse(options.body);
    input=JSON.parse(payload.input);
    schema=payload.text.format.schema;
    return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify(story)}]}]});
  });
  db.close();
  assert.equal(response.status,200);
  const {reading}=await response.json();
  return {input,reading,schema};
}

test('only selected responses and an editorial Korean setting reach the writer',async()=>{
  const {input,reading,schema}=await run(base);
  assert.deepEqual(Object.keys(input).sort(),['answers','setting']);
  assert.deepEqual(input.answers,questions.map((q,i)=>({question:q.title,answer:q.options[base[i]]})));
  assert.ok(reading.clues.find(c=>c.label==='이야기의 무대').detail.includes(questions[0].options[base[0]]));
  assert.equal(input.setting.history,reading.history);
  assert.deepEqual(schema.properties.role.enum,input.setting.roles);
  assert.ok(reading.sources.length);
  const [fortune]=reading.clues.filter(clue=>clue.label==='전생에 쌓은 복');
  assert.ok(fortune.detail.includes(generated.deed));
  assert.deepEqual(reading.paragraphs,[
    generated.opening+'\n\n'+generated.crossroads,
    generated.deed+' '+generated.middle+'\n\n'+generated.consequence,
    generated.ending+'\n\n'+generated.later,
  ]);
  assert.equal(reading.keepsakeStory,generated.keepsakeStory);
  assert.equal(reading.otherOutcome,generated.otherOutcome);
  assert.equal(reading.choiceMade,generated.choiceMade);
  assert.equal(reading.choiceOther,generated.choiceOther);
  assert.equal(reading.fortune,fortune.detail);
  assert.equal(reading.habitCue,generated.habitCue);
});

test('the fortune uses the deed from the main scene even when the other ending would be more generous',async ()=>{
  const story={...generated,
    choiceMade:'터진 자루를 꿰매요', deed:'당신은 볍씨를 옮겨 담고 터진 자루를 꿰맵니다.',
    choiceOther:'볍씨를 나눠 줘요', otherOutcome:'당신은 볍씨 한 됫박을 퍼서 건넵니다.',
    presentFortune:'개발자로 일하는 지금, 빈틈을 먼저 발견하면 함께 손볼 시간을 내 주는 동료가 곁에 있습니다.'};
  const {reading,schema}=await run(base,story);
  assert.ok(reading.paragraphs[1].startsWith(story.deed));
  assert.equal(reading.fortune,'“'+story.deed+'” '+story.presentFortune);
  assert.equal(reading.clues.find(clue=>clue.label==='전생에 쌓은 복').detail,reading.fortune);
  const order=Object.keys(schema.properties);
  assert.ok(order.indexOf('habitCue') < order.indexOf('choiceMade'));
  assert.ok(order.indexOf('choiceMade') < order.indexOf('deed'));
  assert.ok(order.indexOf('ending')<order.indexOf('presentFortune'));
  for(const field of ['choiceOther','otherOutcome'])assert.ok(order.indexOf('presentFortune')<order.indexOf(field));
  const changed=await run(base,{...story,choiceOther:'일을 쉬어요',otherOutcome:'당신은 일을 덮어 두고 쉽니다.'});
  assert.equal(changed.reading.fortune,reading.fortune);
});

test('a deed echoed by the model appears just once before the present-day scene',async ()=>{
  for(const opening of [generated.deed, '“'+generated.deed+'”', '"'+generated.deed+'"']){
    const {reading}=await run(base,{...generated,presentFortune:opening+' '+generated.presentFortune});
    assert.equal(reading.fortune,'“'+generated.deed+'” '+generated.presentFortune);
  }
});

test('the full card survives truncation in optional annotations, while incomplete scenes and refusals do not',async t=>{
  const {focusHabit,...required}=generated;
  const complete=JSON.stringify(required).slice(0,-1);
  const cases=[
    [complete+',"focusHabit":"도중에', 'max_output_tokens',200],
    [complete+',"focusHabit":'+JSON.stringify(focusHabit), 'max_output_tokens',200],
    ['{"title":"끝난 제목","opening":"미완성 본문', 'max_output_tokens',502],
    [complete+',"focusHabit":"도중에','content_filter',422],
  ];
  for(const [text,reason,status] of cases){
    const db=localD1();t.after(()=>db.close());
    const response=await api(makeRequest(base),{DB:db,OPENAI_API_KEY:'test'},async()=>Response.json({
      status:'incomplete',incomplete_details:{reason},output:[{content:[{type:'output_text',text}]}],
    }));
    assert.equal(response.status,status);
    if(status===200){
      const {reading}=await response.json();
      assert.equal(reading.otherOutcome,generated.otherOutcome);
      assert.ok(reading.paragraphs[2].endsWith(generated.later));
    }
  }
});

test('only transient provider errors invite an automatic retry, including short Retry-After hints',async t=>{
  const cases=[
    [429,'rate_limit_exceeded','2',429,'provider_rate_limit',2000],
    [429,'rate_limit_exceeded','60',429,'provider_rate_limit',null],
    [429,'insufficient_quota',null,429,'provider_quota',null],
    [403,'permission_denied',null,502,'provider_http_403',null],
    [503,'unavailable',null,502,'provider_http_503',1200],
  ];
  for(const [upstream,code,after,status,reason,delay] of cases){
    const db=localD1();t.after(()=>db.close());
    const response=await api(makeRequest(base),{DB:db,OPENAI_API_KEY:'test'},async()=>Response.json(
      {error:{code}},{status:upstream,headers:after?{'retry-after':after}:{}}
    ));
    assert.equal(response.status,status);
    const body=await response.json();
    assert.equal(body.reason,reason);
    assert.equal(body.autoRetryAfterMs,delay);
  }
});

test('the loading flow recovers with the same input while each upstream attempt consumes one site slot',async t=>{
  const db=localD1();t.after(()=>db.close());
  const ids=[],inputs=[];
  t.mock.method(globalThis,'fetch',async(_url,options)=>{
    ids.push(options.headers['X-Reading-Id']);
    return api(new Request('https://site.test/api/reading',options),{DB:db,OPENAI_API_KEY:'test'},async(_provider,opts)=>{
      inputs.push(JSON.parse(opts.body).input);
      return inputs.length===1 ? Response.json({error:{}},{status:503,headers:{'retry-after':'0'}})
        : Response.json({output:[{content:[{type:'output_text',text:JSON.stringify(generated)}]}]});
    });
  });
  const reading=await generateReading(base,new AbortController().signal,crypto.randomUUID());
  assert.equal(reading.title,generated.title);
  assert.equal(inputs.length,2);
  assert.equal(inputs[0],inputs[1]);
  assert.notEqual(ids[0],ids[1]);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM reading_attempts').first()).n,2);
});

test('lost browser responses reuse the same ID and recovery stops after a single replay',async t=>{
  const ids=[];
  t.mock.method(globalThis,'fetch',async(_url,options)=>{
    ids.push(options.headers['X-Reading-Id']);
    throw new TypeError('network interrupted');
  });
  const id=crypto.randomUUID();
  await assert.rejects(generateReading(base,new AbortController().signal,id));
  assert.deepEqual(ids,[id,id]);
});

test('leaving the loading page cancels a pending recovery',async t=>{
  const controller=new AbortController();let calls=0;
  t.mock.method(globalThis,'fetch',async()=>{
    calls++;
    return Response.json({error:'다시 연결',autoRetryAfterMs:1000},{status:503});
  });
  await assert.rejects(generateReading(base,controller.signal,crypto.randomUUID(),{
    onRecovery:()=>controller.abort(),
  }),{name:'AbortError'});
  assert.equal(calls,1);
});

test('interrupted outputs, invalid JSON, and timeouts are reported separately',async t=>{
  const cases=[
    [()=>Response.json({status:'incomplete',incomplete_details:{reason:'max_output_tokens'},output:[{content:[{type:'output_text',text:'{"title":'}]}]}),'output_limit',502],
    [()=>Response.json({output:[{content:[{type:'output_text',text:'{"title":'}]}]}),'invalid_response',502],
    [()=>{throw new DOMException('deadline','TimeoutError')},'timeout',504],
    [()=>{throw new TypeError('disconnected')},'connection_lost',503],
  ];
  for(const [provider,reason,status] of cases){
    const db=localD1();t.after(()=>db.close());
    const response=await api(makeRequest(base),{DB:db,OPENAI_API_KEY:'test'},provider);
    assert.equal(response.status,status);
    assert.equal((await response.json()).reason,reason);
  }
});

test('one extra attempt follows an upstream failure while duplicate and daily limits hold',async t=>{
  const db=localD1();t.after(()=>db.close());
  const env={DB:db,OPENAI_API_KEY:'test'};
  const send=(id,provider)=>{
    const req=makeRequest(base);
    req.headers.set('X-Reading-Id',id);
    return api(req,env,provider);
  };
  const fail=()=>{throw new TypeError('connection closed')};
  const success=()=>Response.json({output:[{content:[{type:'output_text',text:JSON.stringify(generated)}]}]});
  const id=crypto.randomUUID();
  assert.equal((await send(id,fail)).status,503);
  assert.equal((await send(id,success)).status,409);
  assert.equal((await send(crypto.randomUUID(),fail)).status,503);
  assert.equal((await send(crypto.randomUUID(),success)).status,200);
  assert.equal((await send(crypto.randomUUID(),success)).status,429);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM reading_attempts').first()).n,3);
});

test('all 34 settings are reachable and each landscape is drawn from related historical settings', ()=>{
  const visited=new Set(), periods=new Set();
  for(const interest of landscapes){
    const possible=new Set();
    for(let i=0;i<60;i++){
      for(let j=0;j<30;j++){
        const sample=[(i+0.5)/60,(j+0.5)/30];
        const result=drawContext(interest,()=>sample.shift());
        assert.ok(result.roles.length && result.roles.every(role=>/^[가-힣]{1,10}$/.test(role)));
        assert.ok(result.selectionNote.includes(interest.key==='any'?'장소를 따로 고르지 않아':interest.label));
        visited.add(result.place);
        periods.add(result.period);
        possible.add(result.period);
      }
    }
    assert.ok(possible.size>=1,interest.key);
  }
  assert.deepEqual([...periods].sort(),['ancient','early','joseon','modern','recent']);
  assert.equal(visited.size,34);
  for(const side of ['수나라 군대','거란군','여진 마을','일본군'])assert.ok([...visited].some(place=>place.includes(side)));
  assert.equal(shortRole('품삯을 셈하는 서기','수원 화성'),'서기');
});

test('every answer reaches the writer and the returned clue always quotes the answer about the accused friend',async()=>{
  const changed=[...base];changed[7]=0;
  const {input,reading}=await run(changed,{...generated,habitCue:'입력하지 않은 말'});
  assert.equal(input.answers[7].answer,questions[7].options[0]);
  assert.equal(reading.habitCue,questions[7].options[0]);
});

test('invalid, missing and legacy fields are rejected before quota or model access',async()=>{
  let calls=0;
  const old=makeRequest(base);old.headers.delete('X-Survey-Version');
  const requests=[old,makeRequest(undefined),makeRequest([...base,1]),makeRequest(base.slice(1)),makeRequest([9,...base.slice(1)]),makeRequest(['이름',...base.slice(1)]),makeRequest(base,{candidates:[]}),makeRequest(base,{job:'비공개'}),makeRequest(null,{face:['측정값']})];
  for(const req of requests)assert.equal((await api(req,{OPENAI_API_KEY:'test'},()=>{calls++})).status,422);
  assert.equal(validAnswers(Array(9)),false);
  assert.equal(calls,0);
});

test('a declined input lets the reader return to the form', async ()=>{
  const failures=[
    Response.json({error:{code:'invalid_prompt'}},{status:400}),
    Response.json({output:[{content:[{type:'refusal',refusal:'declined'}]}]}),
  ];
  for(const failure of failures){
    const db=localD1();
    const response=await api(makeRequest(base),{OPENAI_API_KEY:'test',DB:db},async ()=>failure);
    db.close();
    assert.equal(response.status,422);
    assert.match((await response.json()).error,/입력으로 돌아가/);
  }
});

test('missing quota storage blocks a valid request before any provider call',async()=>{
  let calls=0;
  const res=await api(makeRequest(base),{OPENAI_API_KEY:'test'},async()=>{calls++});
  assert.equal(res.status,503);
  assert.equal((await res.json()).code,'quota_unavailable');
  assert.equal(calls,0);
});

test('직업 맞히기는 응답마다 서로 다른 카드 세 장과 집필 가능한 모든 직업을 담는다',()=>{
  const places=new Set();
  for(let n=0;n<1500;n++) {
    let seed=n*104729;
    const answers=questions.map((q,i)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return i===0?n%landscapes.length:seed%q.options.length;});
    const setting=settingForAnswers(landscapes[answers[0]],answers);
    places.add(setting.place);
    const cards=jobCards(landscapes[answers[0]],answers);
    assert.equal(cards.length,3);
    assert.equal(new Set(cards.map(c=>c.role)).size,3);
    assert.ok(setting.roles.every(role=>cards.some(c=>c.role===role && c.period===setting.period)));
    assert.deepEqual(cards,jobCards(landscapes[answers[0]],answers));
  }
  assert.ok(places.size>=30);
});

test('아홉 번째 인연은 본편의 단서로 남고 세 가지 예상 중 하나가 실제 직업이 된다',async()=>{
  const answers=[1,2,2,1,0,0,1,1,2];
  const bond='만복은 당신이 맡긴 지도를 팔아 자기 삯을 챙겼습니다.';
  const {reading,input,schema}=await run(answers,{...generated,bond});
  assert.equal(input.answers[8].answer,'나를 배신한 사람');
  assert.ok(schema.required.includes('bond'));
  assert.equal(reading.clues.find(c=>c.label==='그날의 인연').detail,bond);
  assert.ok(jobCards(landscapes[1],answers).some(c=>c.role===reading.role));
  assert.equal('jobGuess' in input,false);
});

test('네 가지 설문 태도가 본편 행동과 다른 결말의 지침을 따로 결정한다',async()=>{
  const actions=['대신 책임을 진다','남몰래','도움을 원하는지 묻는다','한발 물러선다'];
  const opposite=['조용히 사실부터','남들 앞에서','묻지 않고','위험을 감수하고'];
  for (let i=0;i<actions.length;i++) {
    const answers=[...base];
    answers[7]=i;
    answers[8]=2;
    const {schema}=await run(answers);
    const fields=schema.properties;
    assert.ok(fields.choiceMade.description.includes(actions[i]));
    assert.ok(fields.deed.description.includes(actions[i]));
    assert.ok(fields.choiceOther.description.includes(opposite[i]));
    assert.ok(fields.keepsake.description.includes(questions[1].options[answers[1]]));
    assert.ok(fields.bond.description.includes('배신'));
  }
});

import { validCharacter, quickCharacter, ratings, character } from '../web/history.js';
import { relationship } from '../web/pair.js';
import { homeQR } from '../web/fate-art.js';
import { withEpilogue, fullRecordLink, readFullRecord, recordSections } from '../web/result-export.js';

test('전생 인물과 사망 기록을 한 번에 생성하고 공유본과 전체 이미지에 유지한다',async()=>{
  const extra={verdict:'배짱 하나는 인정',age:'52',cause:'솥을 들다 넘어짐',lastWords:'뚜껑은 어딨지',mourners:'옆집 한 명',estate:'뚜껑 없는 솥',karma:'친구에게 메뉴를 물었더니 밥값까지 제가 냈습니다.'};
  const {reading,schema}=await run(base,{...generated,...extra});
  const copy=await readFullRecord(new URL(await fullRecordLink(reading,'choiceOther')).hash);
  const image=JSON.stringify(recordSections(copy.reading));
  for(const [field,text] of Object.entries(extra)){
    assert.ok(schema.required.includes(field));assert.equal(copy.reading[field],text);assert.ok(image.includes(text));
  }
  assert.equal(reading.headline,generated.choiceMade);
  assert.equal(copy.reading.headline,reading.headline);
  assert.ok(image.includes(reading.headline));
  assert.equal(reading.stats,ratings(base));
  assert.equal(withEpilogue(reading).appendix,undefined);
  assert.equal(withEpilogue(generated).appendix,'외전');
  assert.equal(character(withEpilogue(generated)).stats.length,4);
});

test('친구가 응답하기 전에는 두 좌석에서 진술이 감춰지고 먼저 저장한 답만 남는다',async t=>{
  const db=localD1();t.after(()=>db.close());
  const send=async(action,key,player,pick,origin='https://site.test')=>{
    const body=JSON.stringify({action,key,player,pick});
    return api(new Request('https://site.test/api/duel',{method:'POST',headers:{origin,'content-type':'application/json','content-length':String(Buffer.byteLength(body))},body}),{DB:db},()=>assert.fail('AI 호출 금지'));
  };
  const host=crypto.randomUUID(),a=quickCharacter(base,landscapes[base[0]]),b=quickCharacter(Array(9).fill(0),landscapes[0]);
  assert.ok(validCharacter(a)&&validCharacter(b));
  assert.equal((await send('create',host,a,0,'https://other.test')).status,403);
  assert.equal((await send('create',host,{...a,role:'임의문구'},1)).status,400);
  const created=await (await send('create',host,{...a,title:'집필 원문'},0)).json();
  const guest=created.invite;assert.ok(guest&&host!==guest);
  assert.equal(created.ready,false);assert.ok(!created.pair);
  const pending=await (await send('guest',guest)).json();
  assert.deepEqual(Object.keys(pending).sort(),['expires','ready']);
  assert.equal((await send('host',guest)).status,404);
  assert.equal((await send('join',guest,b,5)).status,400);
  await send('create',host,a,1);
  await send('join',guest,b,1);
  const retry=await (await send('join',guest,b,0)).json();
  const final=await (await send('host',host)).json();
  assert.deepEqual(final.pair,[{...a,pick:0},{...b,pick:1}]);
  assert.deepEqual(retry.pair,final.pair);
  assert.deepEqual(relationship(retry.pair),relationship(final.pair));
  const outcomes=new Set();
  for(const x of [0,1])for(const y of [0,1])outcomes.add(relationship([{...a,pick:x},{...b,pick:y}]).ruling);
  assert.equal(outcomes.size,4);
  await db.prepare('UPDATE fate_rooms SET expires=1').run();
  assert.equal((await send('guest',guest)).status,404);
  await send('create',crypto.randomUUID(),b,1);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM fate_rooms').first()).n,1);
});

test('카드 QR의 데이터와 오류 정정 부호가 공개 홈페이지에만 대응한다',()=>{
  const q=homeQR(),bits=[];
  assert.equal(q.length,25);
  for(let k=0;k<12;k++){
    const right=24-2*k-(k>=9?1:0);
    for(let i=0;i<25;i++)for(const x of [right,right-1]){
      const y=k%2?i:24-i;
      if(x===6||y===6||(x<9&&y<9)||(x>=17&&y<9)||(x<9&&y>=17)||(x>=16&&x<=20&&y>=16&&y<=20))continue;
      bits.push(Number(q[y][x])^Number((x+y)%2===0));
    }
  }
  assert.equal(bits.length,359);
  const number=s=>parseInt(s.join(''),2);
  const size=number(bits.slice(4,12));
  const url=Array.from({length:size},(_,i)=>String.fromCharCode(number(bits.slice(12+8*i,20+8*i)))).join('');
  assert.equal(url,'https://jeonsaengrok.com/');
  const codes=Array.from({length:44},(_,i)=>number(bits.slice(8*i,8*i+8)));
  for(let power=0;power<10;power++){
    let acc=0;
    for(const byte of codes){for(let i=0;i<power;i++)acc=acc>127?(acc*2)^285:acc*2;acc^=byte;}
    assert.equal(acc,0);
  }
});

test('두 인물의 성향에 따라 판결마다 여섯 편씩 총 24편이 열리고 다른 판결과 겹치지 않는다',()=>{
  const seen=new Set();
  for(const x of [0,1])for(const y of [0,1]){
    const titles=new Set();
    for(const stats of ['5111','1511','1151','1115'])for(let seed=0;seed<24;seed++){
      const pair=[{stats,seed,pick:x},{stats,seed:500,pick:y}];
      const result=relationship(pair);
      assert.equal(result.score,100);
      assert.equal(new Set(result.comments).size,2);
      assert.deepEqual(relationship(pair),result);
      assert.ok(result.title&&result.punch&&result.story);
      assert.ok(!seen.has(result.title));
      titles.add(result.title);
    }
    assert.equal(titles.size,6);
    for(const title of titles)seen.add(title);
  }
  assert.equal(seen.size,24);
});

import {editScenes,modernScene} from '../web/story-editor.js';

test('빼앗긴 곡식은 빼앗은 쪽의 행적으로 둔갑하지 않고 사라진 칼은 손에서 지운다',async()=>{
  const story={...generated,keepsake:'작은 돌칼',title:'볍씨 자루의 매듭',
    opening:'당신이 볍씨 자루에 묶어 둔 작은 칼이 사라졌습니다. 매듭 자국만 남았습니다.',
    choiceMade:'볍씨 자루를 놓고 물러선다',choiceOther:'매듭의 거짓말을 먼저 밝힌다',
    deed:'당신은 매듭의 말을 바로잡지 않고 작은 칼을 쥔 채 볍씨 자루에서 한발 물러섭니다.',
    middle:'동무가 당신의 볍씨를 차지했습니다.',consequence:'그의 볍씨 자루에서 칼이 나왔습니다.',
    headline:'그는 볍씨를 빼앗고 작은 칼을 숨겼다',
    whisper:'나를 믿은 게 아니라 네 몫을 잃을까 겁났겠지.',
    karma:'친구의 말을 듣고 이번에는 물러서지 않고 볍씨를 세어 봅니다.'};
  const {reading,schema}=await run([3,0,0,4,2,2,0,3,2],story);
  assert.ok(!schema.required.includes('headline'));
  assert.equal(reading.headline,story.choiceMade);
  assert.doesNotMatch(reading.paragraphs[1]+reading.fortune,/쥔 채/);
  assert.match(reading.paragraphs[1],/바로잡지 않고 볍씨 자루에서/);
  assert.match(reading.karma,/식당|단톡방/);
  assert.doesNotMatch(reading.karma,/볍씨/);
  assert.equal(reading.clues.find(c=>c.label==='전생에 쌓은 복').detail,reading.fortune);
  assert.ok(recordSections(reading).some(c=>c.body.includes(story.whisper)));
  const restored=await readFullRecord(new URL(await fullRecordLink(reading,'choiceOther')).hash);
  assert.equal(restored.reading.headline,story.choiceMade);
  assert.ok(restored.reading.clues.some(c=>c.detail.includes(story.whisper)));
  assert.equal(restored.pick,'choiceOther');
});

test('회수한 물건은 그대로 쓰고 다른 갈래로 소유 관계를 넘기지 않는다',()=>{
  const bridge='당신은 문턱 아래에서 잃은 은반지를 찾았습니다.';
  const r={keepsake:'은반지',paragraphs:['은반지가 사라졌습니다.',bridge,'당신은 은반지를 내밀었습니다.'],otherOutcome:'당신은 은반지를 꺼냈습니다.'};
  const fixed=editScenes(r,bridge);
  assert.deepEqual(fixed.paragraphs,r.paragraphs);
  assert.equal(fixed.otherOutcome,bridge+' '+r.otherOutcome);
  assert.equal(editScenes(fixed,bridge).otherOutcome,fixed.otherOutcome);
  assert.equal(r.otherOutcome,'당신은 은반지를 꺼냈습니다.');
  assert.equal(modernScene('단톡방에 남긴 말이 캡처돼 돌아왔습니다.',r),'단톡방에 남긴 말이 캡처돼 돌아왔습니다.');
});

test('구형 인물첩도 원본 변경 없이 카드 주어와 현대 장면을 복구한다',()=>{
  const legacy={...generated,headline:'그는 볍씨를 빼앗았다',karma:'당신은 볍씨를 다시 셉니다.',paragraphs:[generated.opening,generated.deed]};
  const result=withEpilogue(legacy);
  assert.equal(result.headline,legacy.choiceMade);
  assert.doesNotMatch(result.karma,/볍씨/);
  assert.equal(legacy.headline,'그는 볍씨를 빼앗았다');
});

test('같은 버튼 두 개 또는 상대의 행동으로 시작하는 가짜 갈림길은 통과하지 않는다',async t=>{
  for(const mismatch of [{choiceOther:generated.choiceMade+'!'},{deed:'그는 당신의 삯을 챙겼습니다.'},{otherOutcome:generated.ending}]){
    const db=localD1();t.after(()=>db.close());let calls=0;
    const response=await api(makeRequest(base),{OPENAI_API_KEY:'test',DB:db},async()=>{
      calls++;return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify({...generated,...mismatch})}]}]});
    });
    assert.equal((await response.json()).reason,'invalid_story');assert.equal(calls,1);
  }
});

test('같은 직업이 둘일 때 편든 사람을 밝히고, 전생과 관계없는 현대 소동이나 작업 지시를 내보내지 않는다',async()=>{
  const story={...generated,title:'은반지의 안쪽 글자',keepsake:'은반지',
    opening:'“내 말은 틀릴 리 없소.” 당신은 상인 만복을 보았습니다.',
    crossroads:'당신이 공개적으로 만복의 편을 들면 누명 쓴 상인이 쫓겨납니다.',
    choiceMade:'사람들 앞에서 상인 편을 든다',deed:'당신은 사람들 앞에서 상인 편을 든다',
    middle:'당신의 말에 대청이 조용해졌습니다.',consequence:'반지 안쪽의 흠을 보았습니다.',
    ending:'당신은 책임을 함께 졌습니다.',bond:'만복은 당신의 공을 자기 몫으로 돌렸습니다.',
    verdict:'인정받으려 앞장섰다가 만복의 배신까지 대신 떠안았습니다',
    presentFortune:'서버가 기록한 본편의 행동: 당신은 사람들 앞에서 상인 편을 든다. 확인을 먼저 하면 좋습니다.',
    karma:'배달 주문 요청란에 문 앞에 두라고 적었습니다. 기사님이 직접 전달을 눌렀습니다.'};
  const {reading:r,schema}=await run([2,3,1,0,1,1,2,0,2],story);
  assert.equal(r.title,'내 말은 틀릴 리 없소');
  assert.equal(r.headline,'사람들 앞에서 만복의 편을 든다');
  assert.equal(r.choiceMade,r.headline);
  assert.ok(r.paragraphs[1].startsWith('당신은 사람들 앞에서 만복의 편을 들었습니다. 당신의 말에'));
  assert.ok(r.fortune.startsWith('“당신은 사람들 앞에서 만복의 편을 들었습니다.”'));
  assert.equal(r.clues.find(c=>c.label==='전생에 쌓은 복').detail,r.fortune);
  assert.doesNotMatch(JSON.stringify(r),/서버가|상인 편을 든다|배달 주문|확인을 먼저/);
  assert.doesNotMatch(schema.properties.presentFortune.description,/서버|deed/);
  assert.match(r.karma,/보증/);
  assert.match(r.verdict,/책임자/);
  assert.deepEqual(editScenes(r),r);
  const copy=await readFullRecord(new URL(await fullRecordLink(r,'choiceMade')).hash);
  assert.equal(copy.reading.fortune,r.fortune);
  assert.equal(copy.reading.karma,r.karma);
});

test('본문에 있는 글자와 문장 끝에 들어간 대사의 닫는 따옴표를 보존한다',async()=>{
  const karma='회식 메뉴를 물었습니다. 막내가 말합니다. “저 오늘 퇴사했어요.”';
  const {reading}=await run(base,{...generated,title:'새겨진 글자',opening:'“제 차례입니다.” 당신은 돌에 새겨진 글자를 읽었습니다.',karma});
  assert.equal(reading.title,'새겨진 글자');
  assert.equal(reading.karma,karma);
  const ambiguous=editScenes({...reading,choiceMade:'상인 편을 든다',paragraphs:['명수의 편을 들면? 만복의 편을 들면?','당신은 상인 편을 들었습니다.'],clues:[{label:'그날의 인연',detail:'만복은 돌아갔습니다.'}]});
  assert.equal(ambiguous.choiceMade,'상인 편을 든다');
});

test('현대 장면이라도 여덟 번째 답과 관계없는 경우에는 행동을 살린 장면으로 교체한다',()=>{
  for(const habitCue of questions[7].options){
    const r={title:'그해 겨울',habitCue};
    const stray='택배 기사님이 계단을 걸어 올라왔습니다.';
    const fixed=modernScene(stray,r);
    assert.notEqual(fixed,stray);
    assert.equal(modernScene(fixed,r),fixed);
  }
});
