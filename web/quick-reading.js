// The quick games keep both players' choices in this page only.
const root=document.querySelector('[data-game]');
const pair=root.dataset.game==='match';
const title=root.querySelector('h2');
const status=root.querySelector('small');
const desc=root.querySelector('p');
const actions=root.querySelector('[data-actions]');
const jobScenes=[
 ['주인 없는 돈주머니가 떨어졌다.','주인이라며 두 사람이 달려옵니다. 둘 다 동전이 열 냥이라네요.', ['누가 놓쳤는지 좌판 사람들에게 묻는다','매듭 모양을 설명해 보라고 한다','들고 온 짐부터 내려놓고 길을 막는다']],
 ['주인이 사례로 비단을 한 필 줬다.','해 지기 전까지 이걸로 오늘 저녁을 해결해야 합니다.', ['가게마다 값을 물어 가장 비싸게 판다','자투리를 잘라 주머니 여럿을 만든다','객주에게 맡기고 사람들 밥값을 흥정한다']],
 ['밤이 되자 가짜 주인이 돌아왔다.','“저자가 내 돈을 훔쳤소!” 아까 그 구경꾼이 죄다 모였습니다.', ['처음부터 끝까지 재연해 구경꾼을 내 편으로 만든다','그 사람이 처음에 했던 말을 토씨까지 짚어 준다','진짜 주인이 올 때까지 곁을 지킨다']]
];
const roles=[
 ['이야기꾼','누명을 벗는 데 한나절, 그 얘기로 밥 벌어먹는 데 평생. 제일 억울했던 날이 대표작이 됐습니다.'],
 ['장인','매듭 하나로 거짓말을 알아봤습니다. 다음 날 가게 앞에는 수선할 주머니 마흔 개가 쌓였습니다.'],
 ['포졸','길을 막았다가 그 자리에 취직했습니다. 이젠 도둑보다 교대할 사람이 더 간절합니다.'],
 ['보부상','사람과 물건이 어디로 가는지 봅니다. 비단은 제값에 팔았는데 사연을 듣느라 마지막 배가 떠났습니다.'],
 ['서리','어제 한 말을 오늘 바꾼 사람만 셋. 다 적어 놨습니다. 외상값을 내일 갚겠다는 당신 말까지요.'],
 ['객주','사람을 모으면 밥값이 생긴다는 걸 압니다. 열두 명을 한 상에 앉혔는데 정작 당신이 먹은 건 식은 숭늉입니다.']
];
const pairScenes=[
 ['나루에 자리가 하나 남았다.','다음 배는 내일 새벽입니다. 친구가 당신에게 먼저 타라고 합니다.', ['같이 남는다','먼저 건너가 잠자리를 구한다']],
 ['주막에서 손님들 앞에 친구가 노래를 시작했다.','첫 소절부터 음이 한참 높습니다.', ['옆에서 같이 부른다','장단만 치고 퇴로를 확보한다']],
 ['둘이 받은 상금은 엽전 일곱 닢.','셋씩 나누고 딱 한 닢이 남았습니다.', ['다음에 만날 핑계로 함께 보관한다','지금 떡을 사서 반으로 나눈다']]
];
const pairs=[
 ['같은 배를 두 번 놓친 앙숙','하나는 타자고 하고 하나는 기다리자고 했습니다. 둘이 싸우는 동안 배가 떠났고, 둘 다 똑같은 목소리로 “거봐”라고 했습니다.'],
 ['하루도 조용할 날 없는 장사 동업자','한 명이 손님과 흥정할 때 한 명은 슬쩍 짐을 쌌습니다. 손님이 붙잡을 때마다 값이 올랐죠. 첫날만 진짜로 싸웠습니다.'],
 ['한 닢 때문에 또 만난 벗','웬만한 일에는 죽이 맞았는데 딱 하나가 걸렸습니다. 그 얘기를 마저 하려고 삼십 년째 같은 주막에서 만납니다.'],
 ['말을 맞춘 적도 없는 완벽한 공범','포졸이 두 사람을 따로 불러 물었습니다. 둘 다 같은 대답을 내놨습니다. 틀린 날짜까지 정확히 같았습니다.']
];
let rows=[[],[]],turn=0,busy=false;
const emit=name=>window.jrMeasure?.(name);
function action(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=e=>{if(!busy&&e.detail<2)fn()};actions.append(b);}
function screen(label,t,d){status.textContent=label;title.textContent=t;desc.textContent=d;actions.replaceChildren();title.focus({preventScroll:true});root.scrollIntoView({block:'nearest'});}
function start(){turn=0;rows=[[],[]];emit(pair?'match_start':'job_start');round();}
function round(){
  const i=rows[turn].length;
  if(i===3){
    if(pair&&!turn){turn=1;screen('첫 번째 답 봉인 완료','친구에게 건네주세요','서로 답을 보여주지 마세요. 두 번째 사람이 세 장면을 모두 고르면 두 사람의 선택이 공개됩니다.');action('두 번째 사람 시작',round);return;}
    return finish();
  }
  const [q,d,opts]=(pair?pairScenes:jobScenes)[i];
  screen((pair?(turn?'두 번째 사람':'첫 번째 사람'):'장터의 하루')+'  ·  '+(i+1)+' / 3',q,d);
  opts.forEach((label,j)=>action(label,()=>{rows[turn].push(j);round();}));
}
function finish(){
  const a=rows[0],same=a.filter((v,i)=>v===rows[1][i]).length;
  const [name,blurb]=pair?pairs[same]:roles[a.every(v=>v===a[0])?a[0]:3+((a[0]+2*a[1]+a[2])%3)];
  const line=pair?'세 번 중 '+same+'번 같은 선택':'나의 전생 직업';
  screen(line,name,blurb);
  const recap=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent=pair?'어디서 마음이 갈렸을까?':'내가 고른 세 장면';recap.append(summary);
  a.forEach((j,i)=>{const [q,,opts]=(pair?pairScenes:jobScenes)[i];const p=document.createElement('p');p.textContent=(i+1)+'. '+q+' '+opts[j]+(pair?' / '+opts[rows[1][i]]:'');recap.append(p);});actions.append(recap);
  emit(pair?'match_complete':'job_complete');
  action('결과와 테스트 링크 공유',async()=>{
    busy=true;const text=(pair?'우리의 전생은 ':'내 전생은 ')+name+'! '+(pair?'우리도 같은 답일까?':'너는 장터에서 뭐가 될까?');
    const url=location.origin+location.pathname;
    try{if(navigator.share){await navigator.share({title:document.title,text,url});emit('share');}else{await navigator.clipboard.writeText(text+' '+url);status.textContent='결과 한 줄과 테스트 주소를 복사했어요.';emit('share_copy');}}
    catch(e){if(e.name!=='AbortError'){const box=document.createElement('textarea');box.readOnly=true;box.value=text+' '+url;box.setAttribute('aria-label','복사할 문구');actions.append(box);box.select();}}finally{busy=false;}
  });
  action('처음부터 다시 하기',start);
}
root.querySelector('button').onclick=start;
