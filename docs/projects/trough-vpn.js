(function () {
  // For each situation: the level the app settles on.
  var cases = [
    { chosen: 0, text: 'Nothing is blocked, so the app stays on the fastest route: <b>direct WireGuard</b>.' },
    { chosen: 1, text: 'UDP or unusual ports are blocked. The app moves one step down: <b>WireGuard over TCP 443</b>.' },
    { chosen: 2, text: 'The network inspects traffic and probes servers. Only a route that looks ordinary survives: <b>REALITY</b>.' },
    { chosen: 4, text: 'Everything above is cut. The app falls back on <b>Tor’s anti-censorship routes</b>: slow, but it gets through.' }
  ];
  var rows = document.querySelectorAll('.ladder li'), btns = document.querySelectorAll('#ladder-demo button'), out = document.getElementById('ladder-out');
  function show(n) {
    var c = cases[n];
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.net === n)); });
    rows.forEach(function (r) {
      var l = +r.dataset.l, st = r.querySelector('.state');
      r.className = l < c.chosen ? 'blocked' : (l === c.chosen ? 'chosen' : '');
      st.textContent = l < c.chosen ? 'Blocked' : (l === c.chosen ? 'Chosen' : 'Not needed');
    });
    out.innerHTML = c.text;
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { show(+b.dataset.net); }); });
  show(0);
})();
