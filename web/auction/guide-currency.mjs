import { prices, rateNote, referenceRate, watchRate } from './currency.mjs';
import { coffeeCost, filterPrices, searchKey } from './guide-tools.mjs';

const lang = document.documentElement.lang;
const ko = lang==='ko';
const get = id => document.getElementById(id);
let currentRate=referenceRate;
const finder=document.querySelector('.price-finder');
const brew=document.querySelector('.brew');

function installFinder() {
  const grid=document.querySelector('.archive-grid');
  const entries=Array.from(grid.children, node=>({
    node,
    key:searchKey([node.id,node.querySelector('h3').textContent,node.querySelector('.archive-price + p').textContent,
      node.querySelector('.seller-name').textContent].join(' ')),
    price:Number(node.querySelector('.archive-price').dataset.usd)
  }));
  const query=get('find-product'),budget=get('max-budget'),order=get('price-order');
  const added=get('new-only');
  let sort='';
  added.setAttribute('aria-pressed',String(location.hash==='#new'));
  function refresh(){
    const pool=added.getAttribute('aria-pressed')==='true'?entries.filter(x=>x.node.hasAttribute('data-expansion')):entries;
    const visible=filterPrices(pool,{query:query.value,budget:budget.value,sort:order.value,
      multiplier:ko?currentRate.rate:1});
    const matches=new Set(visible);
    for(const entry of entries) entry.node.hidden=!matches.has(entry);
    if (order.value!==sort){
      sort=order.value;
      grid.append(...filterPrices(entries,{sort}).map(entry=>entry.node));
    }
    get('found-count').textContent=visible.length
      ? (ko?visible.length+'개 / 전체 '+entries.length+'개':visible.length+' of '+entries.length+' products')
      : (ko?'조건에 맞는 상품이 없어요.':'No matches. Try a different search.');
  }
  function toggleNew(active){
    added.setAttribute('aria-pressed',String(active));
    history.replaceState(null,'',location.pathname+location.search+(active?'#new':''));
    refresh();
  }
  added.addEventListener('click',()=>toggleNew(added.getAttribute('aria-pressed')!=='true'));
  query.addEventListener('input', refresh);
  budget.addEventListener('change',refresh);
  order.addEventListener('change',refresh);
  get('reset-find').addEventListener('click',()=>{
    query.value=budget.value=order.value='';
    toggleNew(false);
    query.focus();
  });
  finder.hidden=false;
  return refresh;
}

function updateBrew(){
  if(!brew)return;
  const dose=Number(get('dose').value);
  const {amount,cups,remaining}=coffeeCost(Number(brew.dataset.box),Number(brew.dataset.grams),dose);
  const value=prices(amount,lang,currentRate);
  get('dose-grams').textContent=dose+' g';
  get('cup-price').textContent=value.primary;
  get('cup-alt').textContent=value.secondary;
  get('cup-yield').textContent=ko
    ? '한 상자로 '+cups+'잔'+(remaining?' · '+remaining+'g 남음':'')
    : 'Makes '+cups+(cups===1?' cup':' cups')+(remaining?' · '+remaining+' g left':'');
}
const refreshFinder=finder ? installFinder() : null;
get('dose')?.addEventListener('input',updateBrew);
watchRate(fx => {
  currentRate=fx;
  for(const node of document.querySelectorAll('[data-guide-usd]')){
    node.textContent=prices(Number(node.dataset.guideUsd),lang,fx).primary;
  }
  for (const row of document.querySelectorAll('.archive-price[data-usd]')) {
    const value = prices(Number(row.dataset.usd), lang, fx);
    row.querySelector('strong').textContent = value.primary;
    row.querySelector('small').textContent = value.secondary;
  }
  document.querySelector('.guide-rate').textContent = rateNote(lang, fx);
  refreshFinder?.();
  updateBrew();
});

function enableGuideQuiz(quiz) {
  const buttons=[...quiz.querySelectorAll('.guide-pick')];
  const high=Math.max(...buttons.map(b=>Number(b.dataset.usd)));
  const heading=quiz.querySelector('h2');
  for(const button of buttons)button.addEventListener('click',()=>{
    const right=Number(button.dataset.usd)===high;
    for(const b of buttons){
      const win=Number(b.dataset.usd)===high;
      const badge=b.querySelector('.guide-verdict');
      b.disabled=true;
      b.classList.toggle('is-winner',win);
      b.classList.toggle('is-wrong',!win&&b===button);
      badge.hidden=false;
      badge.textContent=(b===button?(ko?'내 선택 · ':'Your pick · '):'')+
        (win?(ko?'✓ 정답':'✓ Higher'):(ko?'낮은 가격':'Lower'));
      b.parentElement.querySelector('.guide-reveal').hidden=false;
    }
    quiz.querySelector('.guide-answer').hidden=false;
    heading.textContent=right?(ko?'정답!':'Correct!'):(ko?'오답!':'Incorrect!');
    heading.className=right?'guide-correct':'guide-incorrect';
    heading.focus({preventScroll:true});
  });
}
const quiz=document.querySelector('.guide-quiz');
if(quiz)enableGuideQuiz(quiz);

const meter=document.querySelector('.guide-meter');
if(meter){
  const input=meter.querySelector('input');
  input.addEventListener('input',()=>{
    const usd=Number(meter.dataset.total)*input.valueAsNumber/Number(meter.dataset.grams);
    meter.querySelector('b').textContent=input.value+' g';
    const amount=meter.querySelector('.archive-price');
    amount.dataset.usd=String(usd);
    const value=prices(usd,lang,currentRate);
    amount.querySelector('strong').textContent=value.primary;
    amount.querySelector('small').textContent=value.secondary;
  });
}
