// 뼈 사이 간격 계산. 상대 뼈까지의 부호 있는 거리(cm, 음수 = 파고듦)를 격자에 미리 담아 두고 매 프레임 읽음.
// shortcut: 가장 가까운 정점의 접평면까지 거리로 근사(정점 간격 약 0.2cm). 실제 응력(FEM)이 필요하면 교체.
var FAR = 1;
function buildGrid(pos, nor, lo, hi, cell, reach) {
  var n = [0, 1, 2].map(function (k) { return Math.ceil((hi[k] - lo[k]) / cell) + 1; });
  var size = n[0] * n[1] * n[2], sd = new Float32Array(size).fill(FAR), best = new Float32Array(size).fill(reach);
  for (var i = 0; i < pos.length; i += 3) {
    var a = [], b = [];
    for (var k = 0; k < 3; k++) {
      a[k] = Math.max(0, Math.ceil((pos[i + k] - reach - lo[k]) / cell));
      b[k] = Math.min(n[k] - 1, Math.floor((pos[i + k] + reach - lo[k]) / cell));
    }
    for (var x = a[0]; x <= b[0]; x++) for (var y = a[1]; y <= b[1]; y++) for (var z = a[2]; z <= b[2]; z++) {
      var dx = lo[0] + x * cell - pos[i], dy = lo[1] + y * cell - pos[i + 1], dz = lo[2] + z * cell - pos[i + 2];
      var d = Math.sqrt(dx * dx + dy * dy + dz * dz), c = (x * n[1] + y) * n[2] + z;
      if (d < best[c]) { best[c] = d; sd[c] = dx * nor[i] + dy * nor[i + 1] + dz * nor[i + 2]; }
    }
  }
  return { lo: lo, cell: cell, n: n, sd: sd };
}

function sampleGrid(g, x, y, z) { // 삼선형 보간, 격자 밖이면 FAR
  var n = g.n, sd = g.sd;
  x = (x - g.lo[0]) / g.cell; y = (y - g.lo[1]) / g.cell; z = (z - g.lo[2]) / g.cell;
  var i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  if (i < 0 || j < 0 || k < 0 || i >= n[0] - 1 || j >= n[1] - 1 || k >= n[2] - 1) return FAR;
  x -= i; y -= j; z -= k;
  var c = (i * n[1] + j) * n[2] + k, cy = n[2], cx = n[1] * n[2];
  function lerp(o) { return sd[c + o] * (1 - z) + sd[c + o + 1] * z; }
  return (lerp(0) * (1 - y) + lerp(cy) * y) * (1 - x) + (lerp(cx) * (1 - y) + lerp(cx + cy) * y) * x;
}
if (typeof module !== 'undefined') module.exports = { buildGrid: buildGrid, sampleGrid: sampleGrid };
