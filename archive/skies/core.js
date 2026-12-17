/* Pure functions shared by the browser and Node's built-in test runner. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.FogCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  function remainingSeconds(deadline, now = Date.now()) {
    if (!Number.isFinite(deadline) || !Number.isFinite(now)) throw new TypeError("时间必须为有限数字");
    return Math.max(0, Math.ceil((deadline - now) / 1000));
  }
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError("时长必须是非负有限数字");
    seconds = Math.floor(seconds);
    return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  }
  function* bubbleSteps(input) {
    if (!Array.isArray(input) || !input.every(Number.isFinite)) throw new TypeError("请输入有限数字数组");
    const values = input.slice();
    let comparisons = 0, swaps = 0;
    for (let end = values.length - 1; end > 0; end--) {
      let changed = false;
      for (let i = 0; i < end; i++) {
        comparisons++;
        const swapped = values[i] > values[i + 1];
        if (swapped) {
          [values[i], values[i + 1]] = [values[i + 1], values[i]];
          swaps++;
          changed = true;
        }
        yield { values: values.slice(), comparing: [i, i + 1], sortedFrom: end + 1, comparisons, swaps, swapped, done: false };
      }
      if (!changed) break;
    }
    yield { values: values.slice(), comparing: [], sortedFrom: 0, comparisons, swaps, swapped: false, done: true };
  }
  function randomHex(random = Math.random) {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError("随机数应位于 [0, 1)");
    return "#" + Math.floor(value * 0x1000000).toString(16).padStart(6, "0").toUpperCase();
  }
  function generatePalette(colors, locks, random = Math.random) {
    if (!Array.isArray(colors) || !Array.isArray(locks) || colors.length !== locks.length || !colors.every(color => /^#[0-9a-f]{6}$/i.test(color))) throw new TypeError("配色与锁定状态不匹配");
    return colors.map((color, index) => locks[index] ? color : randomHex(random));
  }
  return { remainingSeconds, formatTime, bubbleSteps, randomHex, generatePalette };
});
