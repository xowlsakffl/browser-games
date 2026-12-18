// 링크 자체는 언어별 대표 주소다. 직접 선택할 때에만 서버에 언어 저장을 요청한다.
document.getElementById('languages')?.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[hreflang]');
  if (!link || link.origin !== location.origin) return;
  const target = new URL(link.href);
  target.searchParams.set('setlang', '1');
  event.preventDefault();
  location.assign(target.href);
});
