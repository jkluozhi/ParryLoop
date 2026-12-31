/* parryloop:auto-reload-guard */
(function () {
  var KEY = 'parryloop:auto-reload';
  var TIP = 'The game stopped because execution failed';
  var busy = false;
  var check = function () {
    if (busy) return;
    var body = document.body;
    if (body === null) return;
    if ((body.textContent || '').indexOf(TIP) < 0) return;
    busy = true;
    var last = 0;
    try { last = Number(sessionStorage.getItem(KEY) || 0); } catch (e) { return; }
    var now = Date.now();
    if (now - last < 90000) return;
    try { sessionStorage.setItem(KEY, String(now)); } catch (e) { return; }
    location.reload();
  };
  setInterval(check, 1000);
})();
