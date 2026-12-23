// Shared by the writer and the browser. Keep the original stored record immutable.
const approaches=['사람들 앞','무슨 일이','친구에게','나까지'];
const today=/단톡|단체방|메신저|카톡|채팅|알림|택시|카드|영수증|정산|결제|이체|휴대폰|폰을|배달|계좌|더치페이|메뉴|팀플|모임|동아리|밥은|회식|회사|근무|퇴근|회의|보고서|팀장|동료|메일|단체 사진|사진첩|캡처|예약|식당|카페|버스|지하철|노래방|편의점|중고|엘리베이터|비밀번호|댓글|SNS|구독|공유|로그인|리뷰|앱|노트북|채팅방|택배|읽음|보낸 메시지|주문|프린터|밥값|약속 시간/;
const periodProps=/볍씨|곡식 자루|조정에|임금님|사또|관아|봉화|밀서|조선군|왕명|왜군|포졸|품삯|목간|엽전|돌칼|청자 가마|고을|왕릉|호패|나룻배|주먹도끼|벼슬|수라상/;
const otherActor=/^(?:그는|그녀는|그가|그녀가|상대는|상대방이|친구는|동무가|동료는|범인이|배신자가|그 사람이)\s/;
const ordinary=[
  ['단톡방에 “그건 제가 책임질게요”라고 쓴 지 3초. 친구가 올린 정산표에는 벌써 당신 계좌가 적혀 있습니다.','식당에서 친구 대신 항의해 새 메뉴를 받아냈습니다. 정작 친구는 화장실에 갔다 와서 “내가 남겨 둔 거 어디 갔어?”라고 묻습니다.'],
  ['중고 거래를 앞두고 판매자의 후기 86개를 다 읽었습니다. 마지막 후기는 방금 그 물건을 사 간 사람이 남겼네요.','약속 장소까지 가는 버스를 세 번 확인했습니다. 단톡방의 “오늘 취소”는 버스에 타고 나서 읽었습니다.'],
  ['친구한테 뭐 도와줄지 물었다가 이사 날 운전까지 맡았습니다. 단톡방에 새로 올라온 공지는 “기사님 구했어” 한 줄입니다.','회식 장소를 정하기 전에 한 명씩 못 먹는 걸 물었습니다. 열두 명이 다 먹을 수 있는 건 생수뿐이었습니다.'],
  ['식당에서 계산할 때 조용히 뒤로 빠졌습니다. 점원이 일행인 줄 모르고 당신 몫만 따로 결제했는데 단톡방 정산에도 또 끼었네요.','단톡방에서 총무를 뽑길래 알림을 껐습니다. 다시 켜 보니 방 이름이 “총무님 빼고 다 동의함”으로 바뀌어 있습니다.']
];
// A present-day prop alone is not a callback. Check the behaviour as well.
const echoes=[
  /편을?\s*(?:들|든|들었|듭)|감싸|감쌌|변호|두둔|보증|책임|대신|믿어|장담|앞장|나섰|나서|쉴드|지지|거들/,
  /확인|점검|살피|살펴|찾아|검토|검증|비교|따져|세어|알아보|알아봤|후기|대조|뒤져|기다리|읽었/,
  /물어|물었|물으|물어봤|묻|여쭤|필요|뭐 해|도와|도움|원하|원할|괜찮|어떻게 해|부탁/,
  /빠졌|빠지|빠져|외면|피했|피하|모른 척|조용히|침묵|물러|뒷걸음|슬쩍|한발|구경|못 본|관여|알림을 껐|눈치|입을 닫|가만히|숨었|자리.*떴|읽씹/
];
const notes=/서버(?:가|에서|의|에\s*기록)|본편(?:에서|의)?\s*(?:원문|행동|선택|장면|기록)|(?:선택|행동)\s*원문|[Dd]eed|choiceMade|presentFortune|프롬프트|작성 지침|AI가 (?:쓴|생성|작성)/i;
const moveFor=r=>approaches.findIndex(prefix=>typeof r.habitCue==='string'&&r.habitCue.startsWith(prefix));
const returned=[
  '회의에서 실수 하나로 다들 당신을 몰아세웁니다. 맨 끝에 앉은 동료가 의자를 당깁니다. “잠깐만요. 지난번에 다들 제 탓이라고 할 때, 저분 혼자 제 편 들어 줬어요.”',
  '출발 직전 친구가 표를 한 번 더 봅니다. “우리, 공항 반대쪽으로 가고 있는데?” 여태 당신더러 뭘 그렇게 두 번씩 보냐던 친구입니다.',
  '이삿날, 친구가 전화를 합니다. “뭐가 제일 급해?” 박스 대신 고양이를 부탁했더니 친구가 이동장까지 들고 왔습니다.',
  '모두 한마디씩 거드는 날, 한 친구만 조용히 단톡방에서 화제를 돌립니다. 당신이 변명 한마디 안 해도 되는 십 분이 생겼습니다.'
];
export function modernScene(text,reading){
  const scene=typeof text==='string'?text.trim():'';
  const index=moveFor(reading);
  if(scene.length>=12&&scene.length<=190&&today.test(scene)&&!periodProps.test(scene)&&!notes.test(scene)&&
    !scene.includes('전생에서')&&scene!==reading.fortune&&(index<0||echoes[index].test(scene)))return scene;
  const bond=reading.clues?.find(c=>c.label==='그날의 인연')?.detail||'';
  if(index===0&&/배신|떠넘|덮으려|가로채|자기 몫|뒤집어씌/.test(bond)){
    return '팀플 발표에서 친구가 만든 자료는 제가 보증한다고 큰소리쳤습니다. 교수님이 출처를 묻자 친구가 다음 장을 띄웁니다. “최종 검수 담당자” 아래 당신 이름만 큼지막합니다.';
  }
  const seed=Array.from(reading.title||'').reduce((s,c)=>s+c.codePointAt(0),0);
  return ordinary[index<0?seed%4:index][seed%2];
}

// Resolve an ambiguous role only when the dilemma and relationship agree.
function namedSide(r,bond){
  const choice=r.choiceMade||'';
  const scene=r.paragraphs[0]||'';
  const found=[...scene.matchAll(/(?:^|\s)([가-힣]{2,4})의 편을 (?:들|든|듭)/gu)];
  const names=new Set(found.map(m=>m[1]));
  if(names.size!==1||!bond.includes(found[0][1])||/편을 들지 않|편을 들 수 없/.test(scene))return choice;
  const named=choice.replace(/(^|\s)(?:상인|친구|동료|동무|상대|일꾼|사내|병사|농민|뱃사공|장사꾼)(?:의)? 편을 /u,'$1'+found[0][1]+'의 편을 ');
  return named!==r.choiceOther&&named.length<=80?named:choice;
}

function narrated(action){
  const endings=[['편을 든다','편을 들었습니다'],['한다','했습니다'],['물러선다','물러섰습니다'],['묻는다','물었습니다'],['나선다','나섰습니다'],['지킨다','지켰습니다'],['밝힌다','밝혔습니다']];
  for(const [end,verb] of endings)if(action.endsWith(end))return '당신은 '+action.slice(0,-end.length)+verb+'.';
  return '당신은 '+action.replace(/[.!?]+$/u,'')+'.';
}

// Do not promise an inscription or a piece of evidence that never appears.
const evidence=[[/글자|글씨|새긴 이름/,/글자|글씨|글귀|문자|각인|새긴 이름|이름.{0,8}새/],
  [/핏자국|핏방울/,/핏자국|핏방울|피가|피를|피에|피 묻/],
  [/도장|인장/,/도장|인장|낙관|직인|날인/],
  [/밀서|편지/,/밀서|편지|쪽지|서찰|글월/]];
export function groundedTitle(r){
  const body=[...(r.paragraphs||[]),r.keepsakeStory].join(' ');
  function fits(title){return !evidence.some(([claim,proof])=>claim.test(title)&&!proof.test(body));}
  if(!r.title||!body.trim()||fits(r.title))return r.title;
  const quote=body.match(/^\s*[“「"]([^”」"\n]{4,32})[”」"]/u)?.[1]?.replace(/\.$/u,'');
  return quote&&fits(quote)?quote:r.title;
}

function polish(r){
  if(r.title)r.title=groundedTitle(r);
  const bond=r.clues?.find(c=>c.label==='그날의 인연')?.detail||'';
  const old=r.choiceMade;
  const index=moveFor(r);
  let fortune=r.fortune||r.clues?.find(c=>c.label==='전생에 쌓은 복')?.detail;
  if(old){
    const made=namedSide(r,bond);
    const button='당신은 '+old;
    const sentence=narrated(made);
    const main=r.paragraphs[1]||'';
    // Some replies copy the button verbatim with no stop before the next sentence.
    if(main.startsWith(button+' ')&&old.endsWith('다')){
      r.paragraphs[1]=sentence+main.slice(button.length);
    }else if(old!==made){
      r.paragraphs[1]=main.replace(old,made);
    }
    if(fortune){
      fortune=fortune.replace('“'+button+'”','“'+sentence+'”').replace(old,made);
      const quote=fortune.match(/^“([^”]+)”\s*/u);
      const tail=fortune.slice(quote?.[0].length||0);
      if(notes.test(fortune)||!tail.trim()||(quote&&tail.startsWith(quote[1]))){
        const act=quote&&!notes.test(quote[1])&&r.paragraphs[1]?.startsWith(quote[1])?quote[1]:sentence;
        fortune='“'+act+'” '+(returned[index]||'잊고 지낸 그날의 호의를 누군가 기억합니다. 이번에는 당신이 부탁을 꺼내기도 전에 옆자리를 내어 줍니다.');
      }
    }
    if(r.headline===old)r.headline=made;
    r.choiceMade=made;
  }
  if(fortune&&fortune!==r.fortune){
    r.fortune=fortune;
    r.clues=(r.clues||[]).map(c=>c.label==='전생에 쌓은 복'?{...c,detail:fortune}:c);
  }
  if(index===0&&r.verdict?.length>23&&/공을|공은|공로/.test(bond)&&/자기 몫|가로채|가져갔/.test(bond)&&/책임|떠안/.test(r.paragraphs[2]||'')){
    r.verdict='공은 그 사람 몫, 내 이름은 책임자 칸에.';
  }
  if(r.karma)r.karma=modernScene(r.karma,r);
  return r;
}

// Track explicit loss, recovery and handling in story order. The alternate ending
// restarts at the fork, never inheriting the main character's later possessions.
function propNames(name){
  if(typeof name!=='string'||!name.trim())return [];
  const noun=name.trim().split(/\s+/).at(-1);
  const family=[['칼','돌칼','작은 칼','작은 돌칼','단도','손칼'],['손거울','거울','청동거울'],['반지','가락지','은반지'],['나무 피리','피리'],['낡은 지도','지도','길그림']].find(g=>g.some(word=>noun.endsWith(word)));
  return [...new Set([name,noun,...(family||[])])].filter(Boolean).sort((a,b)=>b.length-a.length);
}
const missing=/사라졌|사라집|없어졌|없어집|잃어버|도둑맞|빼앗겼|빼앗깁|분실|온데간데없|감쪽같이 없어/;
const back=/찾았|찾아냈|되찾|찾아냅|되돌려 받|돌려받|돌려주었|돌려줬|주웠|주워|눈에 띄|발견|집어 들|나타났|건네받|꺼내 들/;
const use=/쥐|쥔|쥐었|들고|들었|휘둘|휘두|꺼내|꺼냈|내밀|내밉|건넸|건네|불었|베었|잘랐|잘라|손에 든|펴서|펼쳤|펼칩|비추|깎았|긋습|그었/;
function checkPossession(lines,names,bridge){
  let lost=false;
  return lines.map(value=>{
    if(typeof value!=='string'||!value||!names.length)return value;
    return value.split(/(?<=[.!?。])(?=\s)|(?=\n\n)/u).map(sentence=>{
      const word=names.find(n=>sentence.includes(n));
      if(!word)return sentence;
      const at=sentence.indexOf(word);
      const context=sentence.slice(Math.max(0,at-10),at+word.length+21);
      if(missing.test(context)){lost=true;return sentence;}
      if(!lost)return sentence;
      if(back.test(context)&&!/못 찾|찾지 못|돌려주지 않|돌려받지 못|찾았지만 없/.test(context)){
        lost=false;return sentence;
      }
      if(!use.test(context)||!/(당신|나는|내가|손에)/.test(sentence))return sentence;
      // An incidental gesture can be dropped without inventing a new event.
      const tail=sentence.slice(at+word.length);
      const shorter=tail.replace(/^(?:을|를)\s*(?:손에\s*)?(?:쥔 채|든 채|들고서|움켜쥐고)\s+/,'');
      if(shorter!==tail)return sentence.slice(0,at)+shorter;
      if(!bridge)return sentence;
      lost=false;
      return sentence.replace(/^(\s*)/u,(_,space)=>space+bridge+' ');
    }).join('');
  });
}
export function editScenes(r,recovery=''){
  const names=propNames(r.keepsake);
  const bridge=typeof recovery==='string'&&recovery.length<130&&names.some(n=>recovery.includes(n))&&back.test(recovery)?recovery.trim():'';
  const paragraphs=Array.isArray(r.paragraphs)?r.paragraphs:[];
  const edited=checkPossession([...paragraphs,r.keepsakeStory],names,bridge);
  const [_,otherOutcome]=checkPossession([paragraphs[0],r.otherOutcome],names,bridge);
  const keepsakeStory=edited.pop();
  const result={...r,paragraphs:edited,keepsakeStory,otherOutcome};
  if(r.choiceMade&&(!r.headline||otherActor.test(r.headline)||r.headline===r.choiceOther))result.headline=r.choiceMade;
  if(r.fortune){
    const corrected=checkPossession([paragraphs[0],r.fortune],names,'')[1];
    if(corrected!==r.fortune){
      result.fortune=corrected;
      result.clues=(r.clues||[]).map(c=>c.label==='전생에 쌓은 복'?{...c,detail:corrected}:c);
    }
  }
  return polish(result);
}
