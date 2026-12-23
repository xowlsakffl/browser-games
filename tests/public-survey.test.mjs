import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import worker from '../worker/cloudflare.mjs';
import {questions} from '../web/survey.js';

test('the crawlable questionnaire matches the questions and choices in the test',()=>{
  const html=readFileSync(new URL('../web/past-life.html',import.meta.url),'utf8');
  const list=html.match(/<ol id="questionList">([\s\S]*?)<\/ol>/)[1];
  const published=[...list.matchAll(/<li><strong>([^<]+)<\/strong><p>([^<]+)<\/p><\/li>/g)]
    .map(([,title,options])=>({title,options:options.split(' · ')}));
  assert.deepEqual(published,questions);
});

test('each questionnaire option has its own WebP illustration',()=>{
  const images=new Set();
  for(const [questionIndex,question] of questions.entries()){
    for(const [optionIndex,label] of question.options.entries()){
      const file=new URL(`../web/assets/choices/q${questionIndex+1}-${optionIndex+1}.webp`,import.meta.url);
      const bytes=readFileSync(file);
      assert.equal(bytes.toString('ascii',8,12),'WEBP',label);
      const content=bytes.toString('base64');
      assert.ok(!images.has(content),label);
      images.add(content);
    }
  }
});

test('전생록 홈의 검색·공유 설명이 같고 80자 이내다',()=>{
  const html=readFileSync(new URL('../web/index.html',import.meta.url),'utf8');
  const description=html.match(/<meta name="description" content="([^"]+)"/)[1];
  assert.ok(description.trim() && [...description].length<=80);
  for(const tag of ['property="og:description"','name="twitter:description"']){
    assert.ok(html.includes('<meta '+tag+' content="'+description+'">'));
  }
  const website=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(website.description,description);
  assert.match(html,/rel="icon" href="\/favicon\.ico"/);
});

test('전생록의 기본 파비콘은 GET과 HEAD에 같은 아이콘 정보를 반환한다',async()=>{
  const icon=method=>worker.fetch(new Request('https://jeonsaengrok.com/favicon.ico',{method}),{AUCTION_DOMAIN_LIVE:'1'});
  const get=await icon('GET');
  assert.equal(get.status,200);
  assert.equal(get.headers.get('content-type'),'image/x-icon');
  const file=Buffer.from(await get.arrayBuffer());
  assert.deepEqual([...file.subarray(0,8)],[0,0,1,0,1,0,48,48]);
  assert.equal(file.readUInt32LE(14)+file.readUInt32LE(18),file.length);
  const head=await icon('HEAD');
  assert.equal(head.status,200);
  assert.equal(head.headers.get('content-length'),String(file.length));
  assert.equal(head.body,null);
});

// Keep Google and the generation API off the network while exercising the actual home handlers.
function homeScreen({hash='', session=null, saved=false, blocked=false}={}) {
  const elements=new Map(), requests=[], events={};
  function element(){
    return {
      children:[], append(...items){this.children.push(...items);},
      replaceChildren(){this.children=[];}, setAttribute(){}, focus(){},
      addEventListener(type,fn){this[type]=fn;},
    };
  }
  function get(id){
    if(!elements.has(id))elements.set(id,element());
    return elements.get(id);
  }
  const state={session,requests,get,events,reloads:0};
  const location={origin:'https://jeonsaengrok.com',hostname:'jeonsaengrok.com',hash,
    reload(){state.reloads++;},replace(url){state.redirect=url;}};
  const sandbox={questions, location, history:{replaceState(_,title,hash){location.hash=hash;}},
    window:{addEventListener(type,fn){events[type]=fn;}},
    document:{getElementById:get,createElement:element,head:{append(script){requests.push(script.src);}}},
    fetch:async()=>({json:async()=>({server:true})}),
    sessionStorage:{getItem:()=>state.session,setItem(){if(blocked)throw Error('blocked');},removeItem(){}},
    readSession:()=>state.session,writeSession:value=>{state.session=value;},
    listSavedReadings:()=>saved ? [{id:'sample',created:0,reading:{title:'기록'}}] : [],
    shortRole:()=>'',
  };
  const source=file=>readFileSync(new URL('../web/'+file,import.meta.url),'utf8');
  sandbox.startAds=()=>{runInNewContext(source('public-ads.js'),sandbox);return Promise.resolve();};
  runInNewContext(source('app.js').replace(/^import .*;$/gm,'').replace("import('./public-ads.js')",'startAds()'),sandbox);
  return state;
}

test('홈 광고는 공개 첫 화면에서 한 번만 요청하고 첫 답은 광고 없는 다음 문서로 이어진다',()=>{
  const home=homeScreen();
  assert.deepEqual(home.requests,['https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9112551758734193']);
  home.get('answers').children[2].click({detail:1});
  assert.equal(home.reloads,1);
  assert.equal(home.session.draft.answers[0],2);
  assert.equal(home.get('questionTitle').textContent,questions[0].title);
  const next=homeScreen({session:home.session});
  assert.equal(next.get('questionTitle').textContent,questions[1].title);
  assert.equal(next.requests.length,0);
  next.get('answers').children[0].click({detail:1});
  assert.equal(next.get('questionTitle').textContent,questions[2].title);
  assert.equal(next.reloads,0);
});

test('설문 바로가기, 저장 목록, 결과, 저장소 접근 제한 화면에서 광고를 요청하지 않는다',()=>{
  for(const options of [{hash:'#reading'},{hash:'#result'},{hash:'#loading'},{hash:'#example'},{saved:true},{blocked:true}]){
    assert.equal(homeScreen(options).requests.length,0,JSON.stringify(options));
  }
  for(const page of ['loading','result','friend']){
    const html=readFileSync(new URL('../web/'+page+'.html',import.meta.url),'utf8');
    assert.doesNotMatch(html,/public-ads\.js|adsbygoogle\.js/);
  }
});

const webPage = path=>readFileSync(new URL('../web/'+path,import.meta.url),'utf8');
test('전생록 주요 페이지 제목과 링크 미리보기는 네이버 권장 40자 이내',()=>{
  for(const file of ['index.html','past-life-job.html','past-life-match.html','loyalty.html','records.html','past-life.html']){
    const html=webPage(file);
    const title=html.match(/<title>([^<]*)<\/title>/i)?.[1];
    const og=html.match(/property="og:title"\s+content="([^"]+)"/i)?.[1];
    for(const text of [title,og])assert.ok(text?.trim()&&[...text].length<=40,file+' 제목 확인: '+text);
  }
});

test('세 공개 테스트를 연결하되 결과와 개인 초대 주소는 색인에서 제외',()=>{
  const map=webPage('_howmuch/original-sitemap.xml');
  assert.doesNotMatch(map.slice(map.indexOf("<urlset")),/(friend|result|loading)\.html|[?#]/);
  for(const page of ['loyalty.html','past-life-job.html','past-life-match.html']){
    const url='https://jeonsaengrok.com/'+page,html=webPage(page);
    assert.ok(webPage('index.html').includes('href="/'+page+'"')&&map.includes('<loc>'+url+'</loc>'));
    assert.ok(html.includes('rel="canonical" href="'+url+'"'));
    assert.doesNotMatch(html,/noindex|<img[^>]+alt=""/);
    assert.equal(JSON.parse(html.split('type="application/ld+json">')[1].split('</script>')[0]).url,url);
  }
  for(const page of ['friend','result'])assert.match(webPage(page+'.html'),/name="robots" content="noindex"/);
});

test('통계에는 기록과 쿼리가 빠지며 허용한 경우에만 구글 태그를 읽는다',async()=>{
  for(const pref of ['','on','off']){
    const scripts=[],sent=[],win={};
    const context={window:win,navigator:{},location:new URL('https://jeonsaengrok.com/result.html?secret=data#record.private'),localStorage:{getItem:()=>pref},
      document:{getElementById:()=>null,referrer:'https://example.org/private?q=secret',querySelector:()=>null,createElement:()=>({}),head:{append:e=>scripts.push(e.src)}},
      fetch:async(path,opt)=>{sent.push({path,opt});},URL};
    runInNewContext(webPage('play-metrics.js'),context);
    win.jrMeasure('survey_complete');win.jrMeasure('answer=private');
    assert.equal(scripts.length,pref==='on'?1:0);assert.equal(sent.length,pref==='off'?0:1);
    if(pref==='on'){
      assert.match(JSON.stringify(win.dataLayer),/survey_complete/);
      const views=win.dataLayer.filter(([type,name,params])=>
        (type==='config'&&params.send_page_view!==false)||(type==='event'&&name==='page_view'));
      assert.equal(views.length,1);
    }
    assert.doesNotMatch(JSON.stringify([win.dataLayer,scripts,sent]),/secret|private|answer=/);
    for(const {path,opt} of sent){
      assert.equal(opt.body,undefined);assert.equal(opt.credentials,'omit');assert.equal(opt.referrerPolicy,'no-referrer');
      const req=new Request('https://jeonsaengrok.com'+path,{method:opt.method,headers:{Origin:'https://jeonsaengrok.com'}});
      assert.equal((await worker.fetch(req,{})).status,204);
    }
  }
});

test('추가 집필 없이 직업 27가지, 두 사람 64가지 조합을 모두 마친다',()=>{
  for(const key of ['job','match']){
    const titles=new Set();
    for(let k=0;k<(key==='job'?27:64);k++){
      const make=()=>({list:[],append(e){this.list.push(e)},replaceChildren(){this.list=[]},scrollIntoView(){},focus(){}});
      const h2=make(),small=make(),p=make(),actions=make(),button=make(),events=[];
      const root={...make(),dataset:{game:key},querySelector:s=>({h2,small,p,button,'[data-actions]':actions})[s]};
      runInNewContext(webPage('quick-reading.js'),{window:{jrMeasure:e=>events.push(e)},document:{querySelector:()=>root,createElement:make}});
      let value=k;button.onclick();
      for(let i=0;i<(key==='job'?3:6);i++){
        if(i===3){assert.equal(actions.list.length,1);actions.list[0].onclick({detail:1});}
        const count=actions.list.length;actions.list[value%count].onclick({detail:1});value=Math.floor(value/count);
      }
      assert.deepEqual(events,[key+'_start',key+'_complete']);assert.ok(h2.textContent&&p.textContent);titles.add(h2.textContent);
    }
    assert.equal(titles.size,key==='job'?6:4);
  }
});
