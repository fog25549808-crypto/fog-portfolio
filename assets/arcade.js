(() => {
  'use strict';
  const games = [{"slug": "2048", "title": "2048", "description": "滑动数字方块，将相同数字合并到 2048。", "controls": "方向键 / 滑动 · 触屏可用", "author": "Gabriele Cirulli", "repo": "https://github.com/gabrielecirulli/2048", "license": "LICENSE.txt", "kind": "数字合并", "number": "01"}, {"slug": "packabunchas", "title": "PACKABUNCHAS", "description": "拖拽、旋转彩色块，装下每一位太空旅客。", "controls": "拖拽放置 / 双击旋转 · 5 种模式", "author": "Mattia Fortunati", "repo": "https://github.com/js13kGames/packabunchas", "original": "https://github.com/MattiaFortunati/packabunchas", "license": "LICENSE", "kind": "彩块拼图", "number": "02"}, {"slug": "black-hole-square", "title": "Black Hole Square", "description": "点按方块清理宇宙，寻找恰好的解谜顺序。", "controls": "点按方块 / 左右滑动切关 · 触屏可用", "author": "Quinten Clause", "repo": "https://github.com/js13kGames/black-hole-square", "original": "https://github.com/Quinten/black-hole-square", "license": "LICENSE", "kind": "方块解谜", "number": "03"}, {"slug": "shuttledeck", "title": "SHUTTLEDECK", "description": "驾驶飞船，在跑酷旅途中构筑你的卡牌组。", "controls": "点按卡牌发动能力 · 桌面 / 触屏", "author": "Ariel Wexler", "repo": "https://github.com/js13kGames/shuttledeck", "original": "https://github.com/arikwex/space-js13k2021", "license": "LICENSE", "kind": "跑酷 × 卡组", "number": "04"}, {"slug": "space-garden", "title": "Space Garden", "description": "漫游星系，为沉睡的星球带回生机。", "controls": "建议桌面键盘游玩 · WASD / 方向键", "author": "Ryan Malm (Rybar)；底层模板版权 Jerome Lecomte", "repo": "https://github.com/js13kGames/Space-Garden", "license": "LICENSE", "kind": "太空漫步", "number": "05"}];
  const $ = id => document.getElementById(id);
  const dialog = $('arcade'), entrance = $('open-arcade');
  const mount = $('arcade-mount');
  const welcome = $('arcade-welcome');
  let restorePlayback = false, current = null;
  const buttons = [...dialog.querySelectorAll('[data-game]')];
  function unload() {
    mount.querySelector('iframe')?.remove();
    current = null;
    buttons.forEach(button => button.setAttribute('aria-pressed','false'));
  }
  function showSelection() {
    mount.hidden = false;
    welcome.hidden = false;
    $('arcade-current').textContent = '等待投币？不用。';
    $('arcade-instructions').textContent = '选择一个游戏，即刻开始。声音由游戏内操作触发。';
    $('arcade-status').textContent = 'READY';
  }
  function select(slug) {
    const game = games.find(game => game.slug === slug);
    if (!game || current === slug) return;
    unload();
    showSelection();
    current = slug;
    welcome.hidden = true;
    const iframe = document.createElement('iframe');
    iframe.title = game.title + ' — 游戏画面';
    iframe.loading = 'lazy';
    iframe.allow = 'fullscreen; autoplay';
    iframe.allowFullscreen = true;
    iframe.src = 'arcade/' + game.slug + '/index.html';
    iframe.addEventListener('load', () => {
      if (current === slug) $('arcade-status').textContent = 'PLAY';
    }, {once:true});
    mount.append(iframe);
    buttons.find(button => button.dataset.game === slug).setAttribute('aria-pressed','true');
    $('arcade-current').textContent = game.title;
    $('arcade-instructions').textContent = game.controls + ' · 切换将结束当前局';
    $('arcade-status').textContent = 'LOADING';
    // Keep the visible return button outside the iframe, even after game focus.
  }
  entrance.addEventListener('click', () => {
    if (dialog.open) return;
    restorePlayback = !window.__fogArcade.isPaused();
    if (restorePlayback) window.__fogArcade.pause(true);
    unload();
    showSelection();
    document.body.classList.add('arcade-open');
    dialog.showModal();
    $('arcade-close').focus({preventScroll:true});
  });
  function close() { if (dialog.open) dialog.close(); }
  $('arcade-close').addEventListener('click', close);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('close', () => {
    unload();
    document.body.classList.remove('arcade-open');
    if (restorePlayback) window.__fogArcade.pause(false);
    restorePlayback = false;
    entrance.focus({preventScroll:true});
  });
  buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.game)));
})();
