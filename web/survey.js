// The order and option indices are shared by the form, tab drafts and the Worker.
export const surveyVersion = 4;
export const workInterests = [
  {key:'provisions',label:'먹을 것과 살림살이를 챙긴다'},
  {key:'craft',label:'손으로 물건을 만들거나 고친다'},
  {key:'transport',label:'길을 안내하거나 짐을 나른다'},
  {key:'stories',label:'사람들의 이야기를 듣고 전한다'},
];

export const questions = [
  {title:'한 마을에 며칠 머물게 됐습니다. 어떤 일을 거들고 싶나요?', options:workInterests.map(interest=>interest.label)},
  {title:'낯선 곳에 도착했습니다. 무엇부터 눈에 들어오나요?', options:['누가 누구에게 고개를 숙이는지','사람들이 무엇을 주고받는지','어디로 빠져나갈 수 있는지','혼자 떨어져 있는 사람이 있는지']},
  {title:'일행이 길을 잃었습니다. 내가 먼저 할 일은?', options:['높은 곳에 올라 길을 살핀다','지나온 길을 되짚는다','근처 사람에게 길을 묻는다','내가 앞장서서 한 길을 택한다']},
  {title:'내일이면 떠납니다. 딱 하나 지킬 수 있다면?', options:['기다리는 사람과 한 약속','여럿이 고생해서 모은 몫','어렵게 얻은 내 자유','오해받은 사람의 진실']},
  {title:'어느 쪽이 가장 두렵나요?', options:['믿었던 사람이 나를 파는 것','남이 내 운명을 정하는 것','내 판단 때문에 동료가 다치는 것','아무도 내 말을 믿어주지 않는 것']},
  {title:'네 사람이 나눌 식량이 세 몫뿐입니다. 어떻게 할까요?', options:['모두 보는 앞에서 똑같이 나눈다','가장 지친 사람부터 챙긴다','내 몫을 먼저 떼고 나머지를 나눈다','누가 먼저 먹을지 제비를 뽑는다']},
  {title:'아직 아무도 내 실수를 모릅니다. 다음 행동은?', options:['들키기 전에 내가 먼저 말한다','아무도 모르게 원래대로 돌려놓는다','믿을 만한 한 사람에게만 털어놓는다','누가 물을 때까지 입을 다문다']},
  {title:'오랜 세월이 흘렀습니다. 다시 찾아가고 싶은 사람은?', options:['끝내 사과하지 못한 사람','내 편을 들어주고 떠난 사람','내 몫을 가로채고 잘살던 사람','어디로 갔는지 모르는 옛 동료']},
];

export function validAnswers(answers) {
  return Array.isArray(answers) && answers.length === questions.length &&
    questions.every(({options}, i) => Number.isInteger(answers[i]) && answers[i] >= 0 && answers[i] < options.length);
}
