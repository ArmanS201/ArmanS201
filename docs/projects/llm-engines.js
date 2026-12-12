// Block diagram: 4 rows of 16 blocks, a fixed set highlighted.
(function () {
  var g = document.getElementById('blocks'), ns = 'http://www.w3.org/2000/svg';
  var picked = [3, 9, 17, 22, 30, 38, 41, 47, 55, 60];
  for (var i = 0; i < 64; i++) {
    var r = document.createElementNS(ns, 'rect');
    r.setAttribute('x', (i % 16) * 40); r.setAttribute('y', 30 + Math.floor(i / 16) * 26);
    r.setAttribute('width', 34); r.setAttribute('height', 20); r.setAttribute('rx', 4);
    r.setAttribute('class', picked.indexOf(i) >= 0 ? 'hl' : 'off');
    g.appendChild(r);
  }
})();
// Speed slider
(function () {
  var labels = ['47 tokens', '15k tokens', '31k tokens', '62k tokens', '124k tokens', '247k tokens'];
  var d = { b0: [54.7, 48.2, 46.6, 42.4, 36.3, 28.5], a0: [54.7, 50.0, 49.3, 48.1, 45.1, 44.0],
            b1: [83, 61.5, 52.8, 37.4, 25.6, 15.4],   a1: [84.2, 72.1, 72.9, 67.2, 61.7, 56.4] };
  var s = document.getElementById('ctx'), out = document.getElementById('ctx-out'), max = 90;
  function draw() {
    var i = +s.value; out.textContent = labels[i];
    s.setAttribute('aria-valuetext', labels[i]);
    Object.keys(d).forEach(function (k) {
      document.querySelector('[data-k="' + k + '"]').style.width = (d[k][i] / max * 100) + '%';
      document.querySelector('[data-v="' + k + '"]').textContent = (k === 'b1' && i === 0) ? '79–87' : d[k][i].toFixed(1);
    });
  }
  s.addEventListener('input', draw); draw();
})();
