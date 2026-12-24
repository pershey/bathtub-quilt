// 題名の画面。沈む文字と、遊び方の 3 行。
export function openTitle(host, { saved, onStart }) {
  host.innerHTML = `<div class="title"><h1>${'PLONK'.split('').map((l, i) => `<span style="--i:${i}">${l}</span>`).join('')}</h1>
    <p class="lead">Big landmarks sit down. The soft land sinks.<br>Everything rolls their way.</p>
    <div class="title-buttons">${saved ? '<button class="go" data-go="on">Carry on</button>' : ''}<button class="go${saved ? ' plain' : ''}" data-go="new">${saved ? 'Start over' : 'Get in the tub'}</button></div>
    <ul><li><span class="key">W A S D</span> roll, steer, brake</li><li><span class="key">Space</span> hop</li><li><span class="key">F</span> in and out of the tub</li><li><span class="key">E</span> pull, wake, climb, talk</li><li><span class="key">M</span> map and horn</li><li><span class="key">1 2 3</span> choose a way</li><li><span class="key">R</span> call the tub</li><li><span class="key">Shift</span> run on foot</li></ul></div>`;
  const go = (fresh) => { removeEventListener('keydown', onKey); host.replaceChildren(); onStart(fresh); };
  const onKey = (e) => { if (e.code === 'Enter') go(!saved); };
  addEventListener('keydown', onKey);
  host.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go === 'new'); });
}
