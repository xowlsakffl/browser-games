import assert from 'node:assert/strict';
import { prices } from '../web/auction/currency.mjs';
import { topics } from './price-topics.mjs';

export function priceTopicRenderer({byId, lang, esc, words, href, quizUrl, priceGuide}) {
  const ko=lang==='ko';
  const page=t=>href('products/'+t.slug);
  const home=href('');
  const price=usd=>'<span data-guide-usd="'+usd+'">'+prices(usd,lang).primary+'</span>';
  const both=usd=>{
    const p=prices(usd,lang);
    return '<span class="archive-price" data-usd="'+usd+'"><strong>'+p.primary+'</strong> <small>'+p.secondary+'</small></span>';
  };
  const jump=(t)=>'<a href="'+page(t)+'">'+esc(t[lang][0])+'<span aria-hidden="true"> ↗</span></a>';
  function links(){
    return '<nav class="price-topics" aria-label="'+(ko?'주제별 가격 비교':'Price guides')+'"><h2>'+
      (ko?'한 알부터 한 통까지, 가격 비교 10편':'10 price guides with a photo quiz')+'</h2><div>'+topics.map(jump).join('')+'</div></nav>';
  }
  function mentions(p){
    return topics.filter(t=>t.items.some(([id])=>id===p.id)).map(t=>
      '<p><a class="price-story" href="'+page(t)+'">'+esc(t[lang][0])+' →</a></p>').join('');
  }
  function details(t) {
    const rows=t.items.map(([id,k,e,variant,tag])=>{
      const p=byId.get(id);
      assert.ok(p && !p.outOfStock,id);
      const url=new URL(p.source);
      if (variant) {
        assert.match(variant,/^\d+$/);
        assert.ok(tag>0 && url.searchParams.has('variant'));
        url.searchParams.set('variant',variant);
      } else assert.equal(tag,undefined);
      return {p,label:ko?k:e,usd:tag??p.price,source:variant?url.href:p.source};
    });
    const base=rows[0].p, other=byId.get(t.rival);
    assert.ok(other && !other.outOfStock && base.price!==other.price,t.slug);
    assert.equal(base.price,rows[0].usd);
    const pair=t.reverse?[other,base]:[base,other];
    const [short,title,lead,h2,body,h3,tip,note]=t[lang];
    const values=t.amounts?.(rows.map(r=>r.usd))||[];
    const prose=s=>esc(s).replace(/\{(\d+)\}/g,(_,i)=>{
      assert.ok(Number.isFinite(values[i]) && values[i]>0,t.slug);
      return price(values[i]);
    });
    const next=topics[(topics.indexOf(t)+1)%topics.length];
    const nextLink='<a class="guide-next" href="'+page(next)+'">'+(ko?'다음 대결':'Next quiz')+' →</a>';
    const quiz=quizUrl(pair.map(p=>p.id));
    const card=(p,i)=>{
      const name=esc(words(p,lang).name);
      return '<div class="guide-contender"><button class="guide-pick" type="button" data-pick="'+p.id+'" data-usd="'+p.price+'">'+
        '<span class="guide-picture"><img src="'+p.photo+'" alt="'+name+'" width="320" height="190" fetchpriority="high"><b aria-hidden="true">'+(i?'B':'A')+'</b></span>'+
        '<span class="guide-object" aria-hidden="true">'+name+'</span>'+
        '<span class="guide-verdict" hidden></span></button>'+
        '<div class="guide-reveal" hidden>'+both(p.price)+'<a href="'+esc(p.source)+'" target="_blank" rel="noopener noreferrer external">'+(ko?'판매처':'Seller')+' ↗</a></div></div>';
    };
    const hero='<nav class="sale-crumbs"><a href="'+href('products')+'">'+(ko?'상품 도감':'Products')+'</a><span> / </span>'+esc(short)+'</nav>'+
      '<div class="guide-hero"><header><div class="guide-number">'+(ko?'가격 탐구':'PRICE GUIDE')+' &nbsp; '+String(topics.indexOf(t)+1).padStart(2,'0')+' / 10</div>'+
      '<h1>'+esc(title)+'</h1><p>'+esc(lead)+'</p><a class="guide-skip" href="#listings">'+(ko?'가격표 바로 보기':'Jump to prices')+' ↓</a></header>'+
      '<section data-nosnippet class="guide-quiz" aria-labelledby="round-title">'+
      '<h2 id="round-title" aria-live="polite" tabindex="-1">'+(ko?'어느 쪽이 더 비쌀까?':'Which costs more?')+'</h2>'+
      '<div class="guide-duel">'+card(pair[0],0)+card(pair[1],1)+'</div>'+
      '<div class="guide-answer" hidden><p>'+esc(note)+'</p>'+
      '<div><strong>'+(ko?'가격 차이 ':'Difference ')+price(Math.abs(Math.round(base.price*100)-Math.round(other.price*100))/100)+'</strong>'+nextLink+'</div></div>'+
      '<div class="guide-open"><a href="'+quiz+'">'+(ko?'게임 화면에서 이 대결 열기':'Open this pair in the game')+' ↗</a></div></section></div>';
    const cost=rows.map(({p,label,usd,source})=>
      '<tr><th scope="row">'+esc(label)+'</th><td>'+both(usd)+'</td><td><a href="'+esc(source)+'" rel="external noopener noreferrer" target="_blank" aria-label="'+
      esc(label+' · '+p.seller)+'">'+esc(p.seller)+' ↗</a></td></tr>').join('');
    const dates=rows.map(r=>r.p.checked).sort();
    const listings='<section class="guide-listings" id="listings"><h2>'+esc(short)+' · '+(ko?'판매처별 표시가':'Listed prices')+'</h2>'+
      '<table><thead><tr>'+(ko?'<th>제품과 구성</th><th>판매가</th><th>판매처</th>':'<th>Product and size</th><th>Price</th><th>Seller</th>')+
      '</tr></thead><tbody>'+cost+'</tbody></table><p>'+(ko?'확인일 ':'Checked ')+dates[0]+(dates.at(-1)!==dates[0]?' – '+dates.at(-1):'')+' · '+
      (ko?'미국 판매처의 해당 옵션 기준이에요. 추가 배송비와 세금은 제외했어요.':'US listings for the options shown. Additional shipping and taxes are excluded.')+'</p></section>';
    let portion='';
    if(t.portions) {
      const {grams,max,initial,step=1}=t.portions;
      portion='<section class="guide-meter" data-grams="'+grams+'" data-total="'+base.price+'"><label for="use-grams">'+
        (ko?'덜어 쓸 양':'Portion size')+' <b>'+initial+' g</b></label><input type="range" min="'+step+'" max="'+max+'" value="'+initial+'" step="'+step+'" id="use-grams">'+
        '<output for="use-grams">'+both(base.price*initial/grams)+'</output><p>'+esc(rows[0].label)+(ko?' 상품값을 무게로 나눠 계산해요.':' · Calculated from the full package price by weight.')+'</p></section>';
    }
    const explainer='<div class="guide-notes"><section><h2>'+esc(h2)+'</h2><p>'+prose(body)+'</p></section><section><h2>'+esc(h3)+'</h2><p>'+prose(tip)+'</p></section></div>';
    const credits='<p class="guide-credit">'+(ko?'사진 출처':'Photos')+' · '+pair.map((p,i)=>'<a href="'+esc(p.photoSource)+'" rel="external noopener noreferrer" target="_blank">'+(i?'B':'A')+' · '+esc(p.seller)+'</a>').join(' · ')+'</p>';
    const foot='<div class="guide-more"><a href="'+home+'">'+(ko?'50판 도전':'Play 50 rounds')+' →</a>'+nextLink+'</div>';
    const description=rows[0].label+' '+prices(rows[0].usd,'en').primary+'. '+lead;
    return {title,description,base,body:hero+listings+portion+explainer+priceGuide(lang)+credits+foot+links()};
  }
  return {details, links, mentions};
}
