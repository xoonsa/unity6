// 前後對比滑桿
document.querySelectorAll('[data-cmp]').forEach(f => {
  const r = f.querySelector('input'), pair = f.querySelector('.pair');
  const set = v => { v = Math.max(0, Math.min(100, v)); r.value = v; f.style.setProperty('--p', v + '%'); };
  f.classList.add('on'); r.addEventListener('input', () => set(+r.value));
  const at = e => { const b = pair.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); };
  pair.style.touchAction = 'pan-y'; pair.style.cursor = 'ew-resize';
  pair.addEventListener('pointerdown', e => { e.preventDefault(); pair.setPointerCapture(e.pointerId); at(e); });
  pair.addEventListener('pointermove', e => { if (pair.hasPointerCapture(e.pointerId)) at(e); });
});
// 閃爍示意:7 盞燈搶 4 個逐像素名額。落選的燈只剩一層平均的淡光
const W = 600, H = 340, COLS = 3, SLOTS = 4;
const lights = [[70, 80], [190, 255], [255, 70], [330, 200], [400, 75], [455, 270], [545, 130]].map(([x, y], i) => ({ x, y, i }));
const cv = ['#sim .before canvas', '#sim .after canvas'].map(s => document.querySelector(s)).map(c => { const g = c.getContext('2d'); g.scale(2, 2); return g; });
const wave = (t, i, s) => Math.sin(t * s + i * 2.1) * .6 + Math.sin(t * s * 1.7 + i * 4.3) * .4;
function draw(g, t, auto) {
  const p = lights.map(l => 1 + wave(t, l.i, auto ? 2.2 : 1.1) * (auto ? .14 : .05)); let mid;
  for (let c = 0; c < COLS; c++) {
    const w = W / COLS, x0 = c * w, cx = x0 + w / 2;
    const rank = lights.map(l => ({ l, v: p[l.i] / (1 + ((l.x - cx) ** 2 + (l.y - H / 2) ** 2) / 26000) })).sort((a, b) => b.v - a.v);
    const pick = new Set((auto ? rank.slice(0, SLOTS) : rank).map(o => o.l.i)); if (c === 1) mid = pick;
    g.save(); g.beginPath(); g.rect(x0, 0, w, H); g.clip(); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#22364d'; g.fillRect(x0, 0, w, H); g.globalCompositeOperation = 'lighter';
    for (const l of lights) {
      if (pick.has(l.i)) { const r = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, 210); r.addColorStop(0, `rgba(255,150,60,${.42 * p[l.i]})`); r.addColorStop(.4, `rgba(220,110,40,${.15 * p[l.i]})`); r.addColorStop(1, 'rgba(180,80,20,0)'); g.fillStyle = r; }
      else g.fillStyle = `rgba(200,100,40,${.05 * p[l.i]})`;
      g.fillRect(x0, 0, w, H);
    }
    g.restore();
  }
  g.strokeStyle = 'rgba(10,20,32,.45)'; g.lineWidth = 2; g.beginPath(); for (let c = 1; c < COLS; c++) { g.moveTo(c * W / COLS, 0); g.lineTo(c * W / COLS, H); } g.stroke();
  for (const l of lights) { g.fillStyle = '#ffe2b0'; g.beginPath(); g.arc(l.x, l.y, 7, 0, 7); g.fill(); if (mid.has(l.i)) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(l.x, l.y, 14, 0, 7); g.stroke(); } }
}
const both = t => { draw(cv[0], t, true); draw(cv[1], t, false); };
let run = false, t = 0, last = 0; const btn = document.getElementById('play');
function tick(n) { if (!run) return; t += Math.min(.05, (n - last) / 1000); last = n; both(t); requestAnimationFrame(tick); }
btn.addEventListener('click', () => { run = !run; btn.textContent = run ? '暫停' : '播放示意'; last = performance.now(); if (run) requestAnimationFrame(tick); });
both(0);

/* 點圖看原圖:一般圖直接點;拖拉對比的圖用下方兩顆按鈕(圖上要留給拖曳) */
(function(){
  var d=document.createElement('dialog');d.id='zoom';d.setAttribute('aria-label','放大原圖');
  d.innerHTML='<button type="button">關閉</button><img alt="">';document.body.appendChild(d);
  var big=d.querySelector('img');
  function open(img){big.src=img.currentSrc||img.src;big.alt=img.alt;d.showModal();d.scrollTop=0;d.scrollLeft=0;}
  d.addEventListener('click',function(){d.close();});
  [].forEach.call(document.querySelectorAll('img'),function(img){
    if(d.contains(img)||img.closest('[data-cmp]'))return;
    img.tabIndex=0;img.setAttribute('role','button');img.title='點一下看原圖';img.classList.add('zoomable');
    img.addEventListener('click',function(){open(img);});
    img.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(img);}});
  });
  [].forEach.call(document.querySelectorAll('[data-cmp]'),function(f){
    var bar=document.createElement('div');bar.className='zoombar';
    [['.before img','看原圖:改前'],['.after img','看原圖:改後']].forEach(function(p){
      var img=f.querySelector(p[0]);if(!img)return;
      var tag=img.parentNode.querySelector('b');
      var b=document.createElement('button');b.type='button';b.textContent=tag?'看原圖:'+tag.textContent:p[1];
      b.addEventListener('click',function(){open(img);});bar.appendChild(b);
    });
    if(bar.children.length)f.insertBefore(bar,f.querySelector('figcaption'));
  });
})();
