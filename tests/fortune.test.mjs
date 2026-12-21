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
