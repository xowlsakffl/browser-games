// The order and option indices are shared by the form, tab drafts and the Worker.
export const surveyVersion = 5;
export const landscapes = [
  {key:'mountain',label:'산속 마을'},
  {key:'coast',label:'바닷가'},
  {key:'market',label:'북적이는 시장'},
  {key:'field',label:'넓은 들판'},
  {key:'any',label:'딱히 없음'},
];

export const questions = [
  {title:'왠지 모르게 그리운 장소는 어디예요?', options:landscapes.map(place=>place.label)},
  {title:'오래된 물건 중 하나를 간직한다면요?', options:['작은 칼','손거울','낡은 지도','은반지','나무 피리']},
  {title:'꿈에서 본 장면 중 가장 기억에 남는 건 뭐예요?', options:['누군가에게 쫓기는 꿈','먼 길을 떠나는 꿈','누군가를 기다리는 꿈','낯선 집이 내 집처럼 느껴지는 꿈','기억나는 꿈 없음']},
  {title:'사람들과 함께 있을 때 나는 어떤 편이에요?', options:['앞장서는 편','곁에서 챙기는 편','조용히 지켜보는 편','분위기를 띄우는 편','혼자 움직이는 편']},
  {title:'이유 없이 겁이 나는 게 있나요?', options:['깊은 물','큰 불길','높은 곳','어둡고 좁은 곳','딱히 없음']},
  {title:'내 삶에서 가장 소중한 건 뭐예요?', options:['사랑하는 사람들','내 자유','넉넉한 살림','사람들의 인정','내가 옳다고 믿는 것']},
  {title:'중요한 결정을 할 때 가장 믿는 건 뭐예요?', options:['내 직감','직접 확인한 사실','믿는 사람의 조언','지금까지의 경험']},
  {title:'친한 사람이 억울하게 의심받고 있어요. 나는 어떻게 할까요?', options:['사람들 앞에서 바로 편을 든다','무슨 일이 있었는지 조용히 알아본다','친구에게 먼저 가서 무슨 도움이 필요한지 묻는다','나까지 의심받을까 봐 한발 물러선다']},
  {title:'전생의 인연을 한 명만 만날 수 있다면, 누가 가장 궁금해요?', options:['내가 사랑했던 사람','내 목숨을 구해 준 사람','나를 배신한 사람','내가 끝내 지키지 못한 사람']},
];

export function validAnswers(answers) {
  return Array.isArray(answers) && answers.length === questions.length &&
    questions.every(({options}, i) => Number.isInteger(answers[i]) && answers[i] >= 0 && answers[i] < options.length);
}
