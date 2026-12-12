(function () {
  var cases = [
    { chosen: 0, text: 'Rien n’est bloqué : l’app reste sur la route la plus rapide, <b>WireGuard direct</b>.' },
    { chosen: 1, text: 'L’UDP ou les ports inhabituels sont bloqués. L’app descend d’un cran : <b>WireGuard sur TCP 443</b>.' },
    { chosen: 2, text: 'Le réseau inspecte le trafic et sonde les serveurs. Seule une route qui a l’air ordinaire passe : <b>REALITY</b>.' },
    { chosen: 4, text: 'Tout ce qui précède est coupé. L’app se replie sur <b>les routes anti-censure de Tor</b> : lent, mais ça passe.' }
  ];
  var rows = document.querySelectorAll('.ladder li'), btns = document.querySelectorAll('#ladder-demo button'), out = document.getElementById('ladder-out');
  function show(n) {
    var c = cases[n];
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.net === n)); });
    rows.forEach(function (r) {
      var l = +r.dataset.l, st = r.querySelector('.state');
      r.className = l < c.chosen ? 'blocked' : (l === c.chosen ? 'chosen' : '');
      st.textContent = l < c.chosen ? 'Bloquée' : (l === c.chosen ? 'Choisie' : 'Inutile');
    });
    out.innerHTML = c.text;
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { show(+b.dataset.net); }); });
  show(0);
})();
