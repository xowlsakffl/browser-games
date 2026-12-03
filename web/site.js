const $ = id => document.getElementById(id);
document.body.insertAdjacentHTML('beforeend', `  <dialog id="guide"><div class="dialog-top"><h2>전생록 이용 안내</h2><button type="button" id="guideClose" class="icon-btn" aria-label="닫기"><i data-icon="close"></i></button></div>
    <p>아홉 가지 상황에서 내 쪽에 가까운 답을 골라 보세요. 답을 누르면 다음 질문이 열립니다. 이전 질문으로 돌아가 고쳐도 됩니다.</p>
    <h3>답은 어디에 쓰이나요?</h3>
    <dl class="guide-criteria">
      <dt>시대와 물건</dt><dd>그리운 장소와 가까운 한국사 현장이 이야기의 무대가 됩니다. 간직하고 싶은 물건은 그 시대 사람의 손을 거쳐 흔적을 남깁니다.</dd>
      <dt>지키고 싶은 것과 두려움</dt><dd>친구가 의심받을 때 나서거나 물러서는 방식이 주인공의 선택에 드러납니다. 무엇을 지키고 싶었고 누가 그 대가를 치렀는지 이야기에서 확인할 수 있어요.</dd>
      <dt>다시 만나고 싶은 사람</dt><dd>마지막에 누구를 찾아가고 무엇을 끝내 돌려주지 못했는지 읽어보세요. 결과에는 참고한 한국사 자료와 내 답이 쓰인 대목이 함께 나옵니다.</dd>
    </dl>
    <h3>내 답은 어디로 가나요?</h3><p>집필을 시작하면 서버가 선택한 답 아홉 개와 한국사 배경 자료를 OpenAI에 보내 창작 단편을 씁니다. 답은 이 탭에서 잠시 보관합니다.</p>
    <p>완성된 이야기와 풀이 근거는 이 브라우저의 ‘내 전생 목록’에서 다시 읽거나 삭제할 수 있습니다. <a href="/privacy.html">설문 기록과 광고 쿠키 안내</a></p>
    <button type="button" id="guideDone" class="primary wide">확인</button>
  </dialog>
`);
const icons = {
  book:'<path d="M3 4.5c3.5-1 6.4-.4 9 1.6 2.6-2 5.5-2.6 9-1.6V19c-3.5-1-6.5-.2-9 1.8C9.5 18.8 6.5 18 3 19Z"/><path d="M12 6v14"/>',
  scroll:'<path d="M6 4h12a2.5 2.5 0 0 1 0 5h-1V6.7M6 4a2.4 2.4 0 0 1 2.5 2.5v11c0 2.3-1 3.5-3 3.5s-3-1.4-3-3h10c0 1.8.9 3 2.8 3S18 19.5 18 18V9"/><path d="M11.5 9h3m-3 3h3"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  share:'<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.4 10.7 7.2-4.3m-7.2 6.9 7.2 4.3"/>',
  return:'<path d="M4 10h10a5 5 0 0 1 0 10h-3m-2-15-5 5 5 5"/>'
};
for (const el of document.querySelectorAll('[data-icon]')) {
  el.outerHTML = '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">'+icons[el.dataset.icon]+'</svg>';
}


$('guideOpen').addEventListener('click',()=>$('guide').showModal());
for(const id of ['guideClose','guideDone']) $(id).addEventListener('click',()=>$('guide').close());
$('guide').addEventListener('click',e=>{if(e.target===$('guide')){const b=$('guide').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('guide').close();}});
