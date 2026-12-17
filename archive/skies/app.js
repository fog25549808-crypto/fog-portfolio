(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const core = window.FogCore;
  const dialog = $("#project-dialog");
  const commandDialog = $("#command-dialog");
  const demo = $("#demo-content");
  let teardownDemo = () => {};
  let toastTimeout;
  function toast(message) {
    $("#toast").textContent = message;
    $("#toast").classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => $("#toast").classList.remove("show"), 3200);
  }
  function storedTheme() {
    try { return localStorage.getItem("fog-theme"); } catch { return null; }
  }
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $("#theme-toggle").setAttribute("aria-label", `切换为${theme === "dark" ? "浅" : "深"}色主题`);
    document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#0b0b0e" : "#f8f7f4";
  }
  applyTheme(storedTheme() === "light" ? "light" : "dark");
  $("#theme-toggle").addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    try { localStorage.setItem("fog-theme", theme); } catch { /* Storage may be disabled. */ }
  });
  const skies = $$(".skies img");
  const scenes = [["日食","#ff6338"],["星环","#afa3ff"],["极光","#61e4d5"]];
  let scene = 0;
  function moveSky(delta) {
    scene = (scene + delta + skies.length) % skies.length;
    skies.forEach((img, i) => img.classList.toggle("active", scene === i));
    $("#scene-number").textContent = `0${scene + 1}`;
    $("#scene-name").textContent = scenes[scene][0];
    $(".track i").style.transform = `translateX(${scene * 100}%)`;
    document.documentElement.style.setProperty("--flare", scenes[scene][1]);
  }
  $("#prev").onclick = () => moveSky(-1);
  $("#next").onclick = () => moveSky(1);
  $(".scene").addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      moveSky(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  const menu = $("#menu"), links = $("#mobile-links");
  function setMenu(show) {
    links.hidden = !show;
    menu.setAttribute("aria-expanded",String(show));
    menu.setAttribute("aria-label",show ? "收起导航" : "展开导航");
    $(".header").classList.toggle("unfolded", show);
  }
  menu.onclick = () => setMenu(links.hidden);
  document.addEventListener("click", e => {
    if (!links.hidden && !menu.contains(e.target)) setMenu(false);
  });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const hero = $(".hero");
  const sky = $(".skies");
  hero.addEventListener("pointermove", event => {
    if (reduced.matches || event.pointerType !== "mouse") return;
    sky.style.setProperty("--pan", `${8 * (event.clientX / innerWidth - .5)}px`);
    sky.style.setProperty("--tilt", `${6 * (event.clientY / innerHeight - .5)}px`);
  });
  const sections = $$("main > section");
  const nav = $$(".nav a");
  function syncNav() {
    $(".header").classList.toggle("fixed",scrollY > 36);
    const index = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
      ? sections.length-1 : sections.reduce((a,s,i) => s.getBoundingClientRect().top < innerHeight*.36 ? i : a,0);
    nav.forEach((link, i) => link.classList.toggle("current", i===index));
  }
  addEventListener("scroll", syncNav, {passive:true});
  addEventListener("resize", () => {syncNav();setMenu(false);});
  syncNav();
  $$(".filter").forEach(button => button.addEventListener("click", () => {
    $$(".filter").forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    $$(".project-card").forEach(card => { card.hidden = button.dataset.filter !== "all" && card.dataset.category !== button.dataset.filter; });
  }));
  $$(".close-dialog").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
  [dialog, commandDialog].forEach(modal => modal.addEventListener("click", event => {
    if (event.target !== modal) return;
    const bounds = modal.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
  }));
  dialog.addEventListener("close", () => { teardownDemo(); teardownDemo = () => {}; });
  const projectInfo = {
    focus: ["Focus · 专注于此刻", "选择一段时间，只做一件事。计时基于真实截止时间，返回标签页时自动校正。", mountFocus],
    sort: ["Sort Lab · 看见逻辑", "观察冒泡排序的每一次比较与交换。高亮的两根柱子表示当前比较的元素。", mountSort],
    palette: ["Palette · 偶遇好颜色", "生成一组新的颜色，锁住喜欢的那一格，再继续探索。点击色值即可复制。", mountPalette]
  };
  function openProject(key) {
    if (!projectInfo[key]) return;
    if (commandDialog.open) commandDialog.close();
    teardownDemo();
    const [title, intro, mount] = projectInfo[key];
    $("#dialog-title").textContent = title;
    $("#dialog-intro").textContent = intro;
    demo.replaceChildren();
    teardownDemo = mount();
    dialog.showModal();
  }
  $$(".project-open").forEach(button => button.addEventListener("click", () => openProject(button.dataset.project)));
  function mountFocus() {
    demo.innerHTML = `<div class="demo-panel"><div class="duration-tabs" role="group" aria-label="专注时长"><button data-minutes="25" class="active" aria-pressed="true">25 分钟</button><button data-minutes="15" aria-pressed="false">15 分钟</button><button data-minutes="5" aria-pressed="false">5 分钟</button></div><div class="timer-display" id="timer-display" role="timer" aria-label="剩余时间">25:00</div><div class="timer-caption" id="timer-caption" role="status">准备好了，就从现在开始。</div><div class="timer-track"><span id="timer-progress"></span></div><div class="demo-controls"><button class="button button-primary" id="timer-toggle">开始专注 ▶</button><button class="button button-secondary" id="timer-reset">重新开始 ↺</button></div></div><p class="demo-explanation">关闭演示后本次计时结束。此工具不发送通知、不采集数据；页面关闭后不在后台运行。</p>`;
    let total = 1500, remaining = total, deadline = 0, running = false, interval = null, pausedMs = 0;
    function render() {
      $("#timer-display").textContent = core.formatTime(remaining);
      $("#timer-progress").style.width = `${remaining / total * 100}%`;
      $("#timer-toggle").textContent = running ? "暂停一下 Ⅱ" : remaining === 0 ? "再来一轮 ▶" : "开始专注 ▶";
    }
    function stop() { clearInterval(interval); interval = null; running = false; }
    function tick() {
      remaining = core.remainingSeconds(deadline);
      if (remaining === 0) {
        stop();
        $("#timer-caption").textContent = "这一刻，值得为自己鼓掌。专注完成！";
        toast("专注完成，休息一下吧。");
      }
      render();
    }
    $("#timer-toggle").addEventListener("click", () => {
      if (running) {
        pausedMs = Math.max(0, deadline - Date.now());
        tick();
        stop();
        $("#timer-caption").textContent = remaining ? "已暂停。准备好再继续。" : "专注完成！";
      } else {
        if (remaining === 0) remaining = total;
        running = true;
        deadline = Date.now() + (pausedMs || remaining * 1000);
        pausedMs = 0;
        interval = setInterval(tick, 250);
        $("#timer-caption").textContent = "把注意力留给当下这一件事。";
      }
      render();
    });
    function reset() { stop(); pausedMs = 0; remaining = total; $("#timer-caption").textContent = "准备好了，就从现在开始。"; render(); }
    $("#timer-reset").addEventListener("click", reset);
    demo.querySelectorAll("[data-minutes]").forEach(button => button.addEventListener("click", () => {
      total = Number(button.dataset.minutes) * 60;
      demo.querySelectorAll("[data-minutes]").forEach(item => {
        item.classList.toggle("active", item === button);
        item.setAttribute("aria-pressed", String(item === button));
      });
      reset();
    }));
    function sync() { if (running) tick(); }
    document.addEventListener("visibilitychange", sync);
    return () => { stop(); document.removeEventListener("visibilitychange", sync); };
  }
  function mountSort() {
    demo.innerHTML = `<div class="demo-panel"><div class="sort-bars" id="sort-bars" role="img" aria-label="排序中的数列"></div><div class="sort-stats"><span id="sort-count">比较 0 次 · 交换 0 次</span><span id="sort-status" role="status">等待开始</span></div><div class="demo-controls"><button class="button button-primary" id="sort-toggle">自动排序 ▶</button><button class="button button-secondary" id="sort-step">单步 →</button><button class="button button-secondary" id="sort-random">重新打乱 ↺</button></div></div><p class="demo-explanation">冒泡排序逐对比较相邻元素，将较大值逐步移动到末尾。平均时间复杂度 O(n²)，额外空间 O(1)；演示保存步骤快照用于显示，因此演示器自身额外使用了复制空间。</p>`;
    let iterator, timer = null, done = false;
    function stop() { clearInterval(timer); timer = null; $("#sort-toggle").textContent = done ? "已排序 ✓" : "自动排序 ▶"; }
    function render(state) {
      $("#sort-bars").replaceChildren(...state.values.map((value, index) => {
        const bar = document.createElement("div");
        bar.className = "sort-bar" + (state.done || index >= state.sortedFrom ? " sorted" : state.comparing.includes(index) ? " comparing" : "");
        bar.style.height = `${value}%`;
        const label = document.createElement("span");
        label.textContent = value;
        bar.append(label);
        return bar;
      }));
      $("#sort-bars").setAttribute("aria-label", `当前数列：${state.values.join("、")}`);
      $("#sort-count").textContent = `比较 ${state.comparisons} 次 · 交换 ${state.swaps} 次`;
      $("#sort-status").textContent = state.done ? "排序完成 ✓" : state.comparisons ? state.swapped ? "交换相邻元素" : "比较，无需交换" : "等待开始";
    }
    function step() {
      if (done) return;
      const next = iterator.next();
      if (next.done) return;
      done = next.value.done;
      render(next.value);
      $("#sort-step").disabled = done;
      $("#sort-toggle").disabled = done;
      if (done) stop();
    }
    function reset() {
      stop();
      done = false;
      const values = Array.from({ length: 10 }, () => 15 + Math.floor(Math.random() * 81));
      iterator = core.bubbleSteps(values);
      $("#sort-step").disabled = false;
      $("#sort-toggle").disabled = false;
      $("#sort-toggle").textContent = "自动排序 ▶";
      render({ values, comparisons: 0, swaps: 0, comparing: [], sortedFrom: values.length, done: false });
    }
    $("#sort-toggle").addEventListener("click", () => {
      if (timer) stop();
      else { timer = setInterval(step, 180); $("#sort-toggle").textContent = "暂停演示 Ⅱ"; }
    });
    $("#sort-step").addEventListener("click", () => { stop(); step(); });
    $("#sort-random").addEventListener("click", reset);
    reset();
    return stop;
  }
  function mountPalette() {
    demo.innerHTML = `<div class="demo-panel"><div class="palette-colors" id="palette-colors"></div><p class="palette-help" id="palette-status" role="status">锁定喜欢的颜色，点击色值复制</p><div class="demo-controls"><button class="button button-primary" id="palette-generate">生成新配色 ↻</button><button class="button button-secondary" id="palette-copy">复制整组色值 ↗</button></div></div>`;
    let colors = ["#EDC8AA", "#D68D65", "#B7BD98", "#5E7360", "#3B5049"];
    const locks = Array(5).fill(false);
    async function copy(value) {
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard not supported");
        await navigator.clipboard.writeText(value);
        toast(`已复制 ${value}`);
        if ($("#palette-status")) $("#palette-status").textContent = `已复制：${value}`;
      } catch {
        if ($("#palette-status")) $("#palette-status").textContent = `请手动选取复制：${value}`;
        toast("当前环境不支持自动复制，色值已显示在面板中。");
      }
    }
    function render(focusIndex) {
      $("#palette-colors").replaceChildren(...colors.map((color, index) => {
        const cell = document.createElement("div"); cell.className = "palette-cell";
        const swatch = document.createElement("div"); swatch.className = "palette-swatch"; swatch.style.background = color;
        const lock = document.createElement("button"); lock.className = "lock-button"; lock.textContent = locks[index] ? "已锁" : "锁定";
        lock.setAttribute("aria-label", `${locks[index] ? "解锁" : "锁定"}第 ${index + 1} 个颜色`);
        lock.setAttribute("aria-pressed", String(locks[index]));
        lock.addEventListener("click", () => { locks[index] = !locks[index]; render(index); });
        const hex = document.createElement("button"); hex.className = "hex-copy"; hex.textContent = color; hex.setAttribute("aria-label", `复制色值 ${color}`);
        hex.addEventListener("click", () => copy(color));
        swatch.append(lock); cell.append(swatch, hex); return cell;
      }));
      if (Number.isInteger(focusIndex)) $("#palette-colors").children[focusIndex].querySelector(".lock-button").focus();
    }
    $("#palette-generate").addEventListener("click", () => {
      colors = core.generatePalette(colors, locks);
      render();
      $("#palette-status").textContent = locks.every(Boolean) ? "所有颜色均已锁定，先解锁一格再探索。" : "新配色已生成，锁定的颜色保持不变。";
    });
    $("#palette-copy").addEventListener("click", () => copy(colors.join(", ")));
    render();
    return () => {};
  }
  const commands = [
    { label: "精选作品", hint: "WORK", target: "#work", search: "项目 作品 work" },
    { label: "关于唐伟", hint: "ABOUT", target: "#about", search: "关于 唐伟 about" },
    { label: "开发手记", hint: "NOTES", target: "#notes", search: "开发 手记 文章 notes" },
    { label: "联系 / GitHub", hint: "CONTACT", target: "#contact", search: "联系 github fog" },
    { label: "Focus · 专注计时器", hint: "DEMO 01", project: "focus", search: "专注 计时 focus timer" },
    { label: "Sort Lab · 排序可视化", hint: "DEMO 02", project: "sort", search: "排序 算法 sort" },
    { label: "Palette · 配色实验室", hint: "DEMO 03", project: "palette", search: "配色 颜色 palette color" }
  ];
  function renderCommands() {
    const query = $("#command-search").value.trim().toLowerCase();
    const matches = commands.filter(command => `${command.label} ${command.search}`.toLowerCase().includes(query));
    $("#command-results").replaceChildren(...matches.map(command => {
      const button = document.createElement("button");
      button.textContent = command.label;
      const hint = document.createElement("span"); hint.textContent = `${command.hint} ↗`; button.append(hint);
      button.addEventListener("click", () => {
        commandDialog.close();
        if (command.project) openProject(command.project);
        else document.querySelector(command.target).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      });
      return button;
    }));
    if (!matches.length) {
      const empty = document.createElement("p"); empty.className = "command-empty"; empty.textContent = "没有找到匹配内容，试试“作品”或“配色”。"; $("#command-results").append(empty);
    }
  }
  function openCommands() {
    setMenu(false);
    if (dialog.open) dialog.close();
    $("#command-search").value = "";
    renderCommands();
    commandDialog.showModal();
    $("#command-search").focus();
  }
  $("#command-trigger").addEventListener("click", openCommands);
  $("#command-search").addEventListener("input", renderCommands);
  $("#command-search").addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      $("#command-results button")?.click();
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !links.hidden) { setMenu(false); menu.focus(); }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      commandDialog.open ? commandDialog.close() : openCommands();
    }
  });
})();
