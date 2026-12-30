// 정복 모델(순수 함수). 견인·회전·굴곡을 동시에 받아 진행도 0..1을 누적함.
// shortcut: 탈구→걸림→정복 한 줄 경로와 스칼라 저항만 씀, 연부조직·다방향 불안정이 필요해지면 교체.
// 관절 파일이 따로 정하지 않으면 쓰는 값. 모두 교육용 상대값이며 검증된 생체역학 값이 아님.
var COMMON = {
  sedated: 0.25,       // 진정하면 근육 저항에 곱하는 값
  baseResistance: 0.6, // 무진정 시 근육 저항(힘 최대 1.0 기준)
  safeForce: 0.75,     // 이보다 세게 당기면 위험 누적
  rate: 0.5, slip: 0.05, // 초당 진행도 = rate x (힘 - 저항), 힘이 모자랄 때 되밀림
  slowRate: 0.5, spasmGain: 1.0, spasmDecay: 0.15, maxSpasm: 1.5, // 초당 slowRate 보다 빨리 힘을 올리면 경련
  maxTurn: 60, safeTurn: 40, turnSpasm: 0.05, // 최대 회전 속도, 이보다 빠르면 경련(도/초), 그 비율
  snap: 0.9, snapRate: 0.8, // 이 진행도를 넘으면 저절로 정복됨
  jam: -0.25,          // 간격이 이보다 좁아지는 움직임은 뼈에 막힌 것으로 봄
  contactGap: 0.3,     // 이 간격(cm)부터 닿은 것으로 봄(연골 두께 몫)
  loadFull: 0.6,       // 접촉 압력 색이 최대가 되는 힘
  alignHint: 0.7,      // 정렬도가 이보다 낮으면 방향 문제로 안내
  riskDir: 0.15, riskForce: 0.8, riskGate: 0.08,
  give: 0.8            // 당기는 동안 뼈가 끌려 보이는 거리(cm)
};

function newState() {
  return { progress: 0, risk: 0, spasm: 0, resistance: 0, lastForce: 0, tension: 0, time: 0, peak: 0, load: 0, open: 0, along: 0, pose: null, status: 'dislocated', block: '' };
}

function ramp(x, from, to) { return Math.min(1, Math.max(0, (x - from) / (to - from))); }

// 자세가 길을 얼마나 열었는지 0..1. 가장 부족한 조건이 결정함.
function opening(pose, need) {
  var r = { v: 1, by: '' };
  for (var k in need) {
    var v = Math.max.apply(null, need[k].map(function (n) { return ramp(pose[n[0]], n[1], n[2]); }));
    if (v < r.v) r = { v: v, by: k };
  }
  return r;
}

// path: [[진행도, x, y, z], ...] 에서 진행도 p 의 위치
function pathAt(path, p) {
  for (var i = 1; i < path.length - 1 && p > path[i][0]; i++);
  var a = path[i - 1], b = path[i], x = Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map(function (k) { return a[k] + (b[k] - a[k]) * x; });
}

// along(0..1: 견인이 받는 뼈 축 쪽으로 향한 정도)만큼 더 끌려 나온 뼈 위치. shift: 가장 많이 걸리는 중간에서의 거리(cm)
function posAt(J, p, along) {
  var q = pathAt(J.path, p);
  return J.shift ? q.map(function (x, i) { return x + J.shift[i] * along * Math.sin(Math.PI * p); }) : q;
}

// 힘줄·근육 장력 0..1: tight 중 가장 팽팽한 조건이 정하고(base 는 늘 남는 몫), 이웃 관절을 굽히거나(ease) 진정하면 느슨해짐
function tensionAt(t, pose, sedated) {
  var x = Math.max.apply(null, [].concat(t.tight).map(function (r) { return ramp(pose[r.pose], r.from, r.to); })), b = t.base || 0;
  return (b + (1 - b) * x) * (t.ease ? 1 - t.ease.cut * ramp(pose[t.ease.pose], t.ease.from, t.ease.to) : 1) * (sedated ? t.sedated : 1);
}

// inp.gap(자세, 진행도): 두 뼈의 최소 간격(cm). 주면 뼈가 맞물린 채 더 파고드는 움직임을 막음.
// inp: { force 0..1, align 0..1(견인 방향과 팔 축의 일치도), along 0..1(J.pull.toward 축 쪽으로 향한 정도), sedated 참/거짓, pose: 목표 자세(도), noRisk 참이면 합병증 위험을 계산하지 않음 }
function step(s, inp, J, dt) {
  // 팔은 목표 자세로 maxTurn 이하의 속도로 따라감
  var turn = 0, k, jam = '', now;
  if (!s.pose) s.pose = Object.assign({}, inp.pose);
  for (k in s.pose) {
    var d = Math.max(-J.maxTurn * dt, Math.min(J.maxTurn * dt, inp.pose[k] - s.pose[k]));
    if (J.lock && k === J.lock.pose && s.status === 'dislocated' && s.progress < J.lock.until && (d < 0 ? s.pose[k] + d < J.lock.min : s.pose[k] + d > J.lock.max)) { jam = k; continue; }
    if (inp.gap && s.status === 'dislocated' && d && J.poses[k].unit !== '%') {
      if (now === undefined) now = inp.gap(s.pose, s.progress);
      var next = Object.assign({}, s.pose); next[k] += d;
      var g1 = inp.gap(next, s.progress);
      if (g1 < J.jam && g1 < now) { jam = k; continue; }
      now = g1;
    }
    s.pose[k] += d; if (J.poses[k].unit !== '%') turn = Math.max(turn, Math.abs(d) / dt);
  }
  s.along += Math.max(-dt, Math.min(dt, Math.max(inp.force > 0 && inp.along || 0, J.push && J.push.along ? s.pose[J.push.pose] / 100 : 0) - s.along)); // 1초에 걸쳐 따라감
  s.load = 0;
  if (J.tendon) s.tension = tensionAt(J.tendon, s.pose, inp.sedated) * (J.tendon.seated === undefined ? 1 : 1 - (1 - J.tendon.seated) * s.progress); // seated: 정복된 뒤 남는 비율
  if (s.status !== 'dislocated') return s;
  var sed = inp.sedated ? J.sedated : 1, f = inp.force, a = Math.max(0, inp.align);

  // 힘을 급히 올리거나 팔을 급히 돌리면 경련
  var jerk = Math.max(0, (f - s.lastForce) / dt - J.slowRate) * J.spasmGain + Math.max(0, turn - J.safeTurn) * J.turnSpasm;
  s.spasm = Math.min(J.maxSpasm, Math.max(0, s.spasm + (jerk * sed - J.spasmDecay) * dt));
  s.lastForce = f;
  s.peak = Math.max(s.peak, f);
  if (s.time > 0 || f > 0 || turn > 0) s.time += dt;

  s.resistance = J.baseResistance * sed * (1 + s.spasm);
  if (J.relax) s.resistance *= 1 - J.relax.cut * ramp(s.pose[J.relax.pose], J.relax.from, J.relax.to); // 이웃 관절을 굽혀 근육을 이완
  if (J.tendon && J.tendon.pull) s.resistance *= 1 + J.tendon.pull * s.tension; // 팽팽한 근육이 견인을 되당김
  var at = s.at = Object.assign({ force: f * 100, slack: 100 * (1 - (s.tension || 0)), along: s.along * 100 }, s.pose, J.mix && J.mix(s.pose)); // mix: 여러 자세를 합쳐 만든 조건(예: 회내 또는 회외+굴곡)
  var help = J.assist ? J.assist.force * ramp(at[J.assist.pose], J.assist.from, J.assist.to) : 0;
  var eff = f * a + help - s.resistance, was = s.open;
  var limit = 1, o = { v: 1, by: '' };
  J.gates.forEach(function (g) { // 자세가 열린 만큼만 넘어감. 이미 지난 관문(progress >= to)은 묻지 않음
    if (s.progress >= g.to) return;
    var r = opening(at, g.need), l = r.v < 1 ? g.at + (g.to - g.at) * r.v : 1;
    if (l < limit) { limit = l; o = r; }
  });
  s.open = o.v;
  s.block = '';
  var from = s.progress;
  if (J.trap && s.pose[J.trap.pose] > J.trap.limit) { s.block = 'trap'; s.risk += J.trap.risk * dt; } // 하면 안 되는 동작
  else if (s.progress >= J.snap) s.progress += J.snapRate * dt; // 가장자리를 넘으면 근육이 끌어당겨 저절로 들어감
  else if (eff <= 0) {
    if (f > 0) s.block = a < J.alignHint ? 'dir' : 'muscle';
    s.progress = Math.max(0, s.progress - J.slip * sed * dt);
  } else if (s.progress + eff * J.rate * dt < limit) s.progress += eff * J.rate * dt;
  else {
    s.progress = Math.max(limit, s.progress - J.maxTurn / 60 * dt); // 자세를 되돌리면 골두도 밀려남
    if (o.v <= was && o.v < 1) { // 길을 여는 중이 아니면 걸린 것
      s.block = 'need:' + o.by;
      s.risk += J.riskGate * f * dt;
    }
  }
  if (inp.gap && s.progress !== from && from < J.snap) {
    if (now === undefined) now = inp.gap(s.pose, from);
    var g2 = inp.gap(s.pose, s.progress);
    if (g2 < J.jam && g2 < now) { s.progress = from; if (!s.block && f > 0) s.block = o.v < 1 ? 'need:' + o.by : 'jam:'; }
  }
  if (jam && s.block !== 'trap') s.block = 'jam:' + jam;
  // 뼈끼리 누르는 힘: 견인이 못 덜어 준 근육 힘 + 가장자리에 걸린 채 당기는 힘
  s.load = Math.min(1, Math.max(0, -eff) + (s.progress >= limit - 0.02 ? f * a * (1 - o.v) : 0));
  if (jam) s.load = Math.max(s.load, 0.5); // 걸린 채 자세를 바꾸려는 힘
  s.risk += (f * (1 - a) * J.riskDir + Math.max(0, f - J.safeForce) * J.riskForce) * dt;

  if (inp.noRisk) s.risk = 0;
  if (s.risk >= 1) { s.risk = 1; s.status = 'failed'; }
  else if (s.progress >= 1) { s.progress = 1; s.load = 0; s.status = 'reduced'; }
  return s;
}

// 도전 기록의 순서: 최대 힘(%)이 작은 순, 같으면 위험(%), 그다음 시간(초)
function byScore(a, b) { return a.peak - b.peak || a.risk - b.risk || a.time - b.time; }

if (typeof module !== 'undefined') module.exports = { byScore: byScore, COMMON: COMMON, newState: newState, pathAt: pathAt, posAt: posAt, step: step };
