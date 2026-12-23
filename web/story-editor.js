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
export function modernScene(text,reading){
  const scene=typeof text==='string'?text.trim():'';
  if(scene.length>=12&&scene.length<=190&&today.test(scene)&&!periodProps.test(scene)&&!scene.includes('전생에서')&&scene!==reading.fortune)return scene;
  const index=approaches.findIndex(prefix=>reading.habitCue?.startsWith(prefix));
  const seed=Array.from(reading.title||'').reduce((s,c)=>s+c.codePointAt(0),0);
  return ordinary[index<0?seed%4:index][seed%2];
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
  if(r.karma)result.karma=modernScene(r.karma,r);
  if(r.fortune){
    const corrected=checkPossession([paragraphs[0],r.fortune],names,'')[1];
    if(corrected!==r.fortune){
      result.fortune=corrected;
      result.clues=(r.clues||[]).map(c=>c.label==='전생에 쌓은 복'?{...c,detail:corrected}:c);
    }
  }
  return result;
}
