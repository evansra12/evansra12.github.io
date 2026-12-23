// Progressive enhancement for the exported Expo home page. Leave the React tree intact.
(() => {
  const root = document.getElementById('root');
  if (!root) return;
  const art = new Image();
  art.src = '/art/blush.webp';
  const button = document.createElement('button');
  button.id = 'fh-pin';
  button.type = 'button';
  button.textContent = '+';
  button.setAttribute('aria-label','Explore skincare');
  button.setAttribute('aria-expanded','false');
  button.setAttribute('aria-controls','fh-note');
  const note = document.createElement('aside');
  note.id = 'fh-note';
  note.hidden = true;
  note.innerHTML = '<button type="button" aria-label="Close">×</button><em>Skin notes</em><button type="button">Explore skincare →</button>';
  document.body.append(button,note);
  let hero, shelf, pending;
  const observer = new ResizeObserver(queue);
  function toggle(on) {
    note.hidden = !on;
    button.setAttribute('aria-expanded',String(on));
    button.textContent = on ? '−' : '+';
  }
  function sync() {
    pending = false;
    const marker = root.querySelector('[data-scrim="bl"]');
    if (hero !== marker?.parentElement) {
      if (hero) observer.unobserve(hero);
      hero = marker?.parentElement;
      if (hero) observer.observe(hero);
    }
    shelf = root.querySelector('[aria-label="Browse Skincare"]');
    const box = hero?.getBoundingClientRect();
    const hide = hero?.dataset.cover==="product" || !box || !shelf || !art.naturalWidth || !box.width ||
      !hero.querySelector('picture img[src*="cover"]') ||
      root.querySelector('input:focus') || !shelf.getClientRects().length;
    if (!hide) {
      const size = parseFloat(getComputedStyle(hero,'::after').width);
      const x = box.right - box.width*.05 - size*.16;
      const y = box.bottom - size*.12;
      const top = document.elementFromPoint(x,y);
      if (size && y>120 && y<innerHeight-(innerWidth>=900?24:95) && (hero.contains(top)||top===button||note.contains(top))) {
        button.hidden = false;
        button.style.left = x-22+'px';
        button.style.top = y-22+'px';
        note.style.left = Math.max(12,x-234)+'px';
        note.style.top = Math.max(12,y-198)+'px';
        return;
      }
    }
    button.hidden = true;
    toggle(false);
  }
  function queue() { if(!pending){ pending=true; requestAnimationFrame(sync); } }
  button.onclick = () => { toggle(note.hidden); if(!note.hidden)note.lastElementChild.focus({preventScroll:true}); };
  function dismiss(){toggle(false);button.focus({preventScroll:true});}
  note.firstElementChild.onclick = dismiss;
  note.lastElementChild.onclick = () => { toggle(false);shelf?.click(); };
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!note.hidden)dismiss()});
  for(const event of ['pointerdown','focusin']) document.addEventListener(event,e=>{
    if(!note.contains(e.target)&&e.target!==button)toggle(false);
    queue();
  });
  document.addEventListener('focusout',queue);
  document.addEventListener('scroll',queue,true);
  window.addEventListener('resize',queue);
  art.onload=queue;
  new MutationObserver(queue).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-hidden','inert']});
  observer.observe(root);
  sync();
})();
