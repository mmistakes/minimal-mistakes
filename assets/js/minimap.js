// Draws a zoomed-out "minimap" of source code in the left panel and marks one
// line as the most suspicious, as a spectrum-based fault localizer would.
// A new file and a new faulty line on every visit.
(function () {
  var host = document.getElementById('minimap');
  if (!host) return;

  var ROW = 17; // 11px bar + 6px gap

  function draw() {
    var seed = Math.floor(Math.random() * 233280);
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

    var style = getComputedStyle(host);
    var innerH = host.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    var innerW = host.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    var rows = Math.max(6, Math.floor((innerH + 6) / ROW));
    var hot = Math.floor(rows * (0.35 + rnd() * 0.35));
    var start = 1 + Math.floor(rnd() * 400);
    var score = (0.81 + rnd() * 0.18).toFixed(2);
    var maxSeg = Math.max(60, Math.min(140, innerW / 4));

    var frag = document.createDocumentFragment();
    var depth = 0;
    for (var i = 0; i < rows; i++) {
      var isHot = i === hot;
      var step = rnd();
      if (step < 0.25 && depth < 4) depth++;
      else if (step > 0.75 && depth > 0) depth--;

      var row = document.createElement('div');
      row.className = 'mm-row' + (isHot ? ' hot' : '');
      var n = document.createElement('span');
      n.className = 'mm-n';
      n.textContent = String(start + i);
      row.appendChild(n);

      var indent = document.createElement('span');
      indent.style.flex = '0 0 ' + depth * 22 + 'px';
      row.appendChild(indent);

      var blank = !isHot && rnd() < 0.1;
      if (!blank) {
        var segs = isHot ? 2 : 1 + Math.floor(rnd() * 4);
        for (var k = 0; k < segs; k++) {
          var s = document.createElement('span');
          s.className = 'mm-seg';
          s.style.width = Math.round(18 + rnd() * maxSeg) + 'px';
          s.style.opacity = (0.28 + rnd() * 0.6).toFixed(2);
          row.appendChild(s);
        }
      }
      if (isHot) {
        var label = document.createElement('span');
        label.className = 'mm-score';
        label.textContent = '← ' + score;
        row.appendChild(label);
      }
      frag.appendChild(row);
    }
    host.textContent = '';
    host.appendChild(frag);
  }

  var lastW = 0, lastH = 0, timer;
  function maybeRedraw() {
    var w = host.clientWidth, h = host.clientHeight;
    if (Math.abs(w - lastW) < 40 && Math.abs(h - lastH) < ROW) return;
    lastW = w; lastH = h;
    draw();
  }
  maybeRedraw();
  window.addEventListener('resize', function () {
    clearTimeout(timer);
    timer = setTimeout(maybeRedraw, 150);
  });
})();
