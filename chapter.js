/* parryloop:chapter-param-bridge-v2 */
(function () {
  var q = null;
  try { q = new URLSearchParams(location.search).get('chapter'); } catch (e) {}
  // 只给第三 / 四关做直挂：第二关若跳过第一次切场，第三关就成了运行期首次拆装，
  // 反而会撞帧看门狗；第一、二关保持原来「先挂第一关再切」的次序。
  if (q !== '3' && q !== '4') return;
  var Native = window.Worker;
  if (typeof Native !== 'function') return;
  window.Worker = function (url, opts) {
    try {
      var u = String(url);
      if (u.indexOf('/assets/') >= 0 && u.indexOf('chapter=') < 0) {
        u += (u.indexOf('?') < 0 ? '?' : '&') + 'chapter=' + q;
        url = u;
      }
    } catch (e) {}
    return new Native(url, opts);
  };
  window.Worker.prototype = Native.prototype;
})();
