// 화면과 조작(모든 관절 공용, 관절별 값은 joints/<id>.js). 좌표: cm, 정복된 관절 중심이 원점, +x 외측(환자 좌측), +y 위, +z 앞.
(function () {
  var T = THREE, J = Object.assign({}, COMMON, JOINT);
  var $ = function (id) { return document.getElementById(id); };
  var rad = T.MathUtils.degToRad;
  function v(a) { return new T.Vector3(a[0], a[1], a[2]); }

  var css = getComputedStyle(document.documentElement);
  function token(n) { return new T.Color(css.getPropertyValue('--' + n).trim()); }

  // 관절 데이터로 만드는 UI
  JOINTS.forEach(function (o) {
    var el = new Option(o.name + (o.ready ? '' : ' (준비 중)'), o.id, false, o.id === JOINT_ID);
    el.disabled = !o.ready; $('joint').add(el);
  });
  $('joint').onchange = function () { location.search = '?joint=' + this.value; };
  Object.keys(J.poses).forEach(function (k) {
    var p = J.poses[k], row = document.createElement('label');
    row.className = 'row';
    row.innerHTML = '<span>' + p.name + '</span><input type="range" id="' + k + '" min="' + p.min + '" max="' + p.max + '" value="' + p.value + '"><span id="' + k + 'V"></span><small id="' + k + 'E"></small>';
    $('poses').append(row);
  });
  Object.keys(J.views).forEach(function (k) {
    var b = document.createElement('button'); b.textContent = k; b.dataset.v = k; b.setAttribute('aria-pressed', !$('views').children.length); $('views').append(b);
  });
  // 좌우 반전: 모델은 왼쪽 하나뿐이라 그림을 거울처럼 뒤집고, 화면을 누른 위치도 같은 만큼 뒤집어 모든 조작이 그대로 맞게 함
  var flipped = false;
  try { flipped = localStorage.getItem('side') === 'right'; } catch (e) {}
  function showSide() { document.body.classList.toggle('flip', flipped); $('side').textContent = flipped ? '우측' : '좌측'; showKeys(); }
  $('side').onclick = function () { flipped = !flipped; try { localStorage.setItem('side', flipped ? 'right' : 'left'); } catch (e) {} showSide(); };
  ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(function (type) {
    window.addEventListener(type, function (e) {
      var el = flipped && e.target.closest && e.target.closest('#main, #zoom'); if (!el) return;
      var r = el.getBoundingClientRect(), x = r.left + r.right - e.clientX;
      Object.defineProperty(e, 'clientX', { value: x }); Object.defineProperty(e, 'pageX', { value: x });
    }, true);
  });
  var touch = matchMedia('(pointer: coarse)').matches;
  $('about').href = 'help.html?joint=' + JOINT_ID;
  // 합병증 위험 끄기. 관절을 바꾸면 페이지를 새로 읽으므로 선택을 저장함(저장이 막힌 브라우저에서는 켜진 채 시작)
  var riskEl = $('riskOn');
  try { riskEl.checked = localStorage.getItem('riskOn') !== '0'; } catch (e) {}
  riskEl.onchange = function () { $('riskR').hidden = !riskEl.checked; try { localStorage.setItem('riskOn', riskEl.checked ? '1' : '0'); } catch (e) {} };
  riskEl.onchange();
  // 키보드: 좌우로 끄는 자세, 상하로 끄는 자세, 나머지 순서
  var keyMap = {}, names = [];
  function showKeys() { // 글쇠, 막대 방향, 막대 양 끝의 이름을 함께 맞춤
    keyMap = { KeyF: ['', 1], KeyR: ['', -1] }; names = ['F·R ' + J.pull.name + ' 세게·약하게'];
    keyRows(J, flipped).forEach(function (r) {
      var d = r.rev ? 1 : -1, box = $(r.pose + 'E');
      keyMap['Key' + r.keys[0]] = [r.pose, d]; keyMap['Key' + r.keys[1]] = [r.pose, -d]; names.push(r.keys[0] + '·' + r.keys[1] + ' ' + J.poses[r.pose].name);
      $(r.pose).style.direction = r.rev ? 'rtl' : '';
      box.textContent = ''; r.ends.forEach(function (n, i) { var e = document.createElement('span'), b = document.createElement('kbd'); b.textContent = r.keys[i]; if (!touch) e.append(b, ' '); e.append(n); box.append(e); });
    });
  }
  showSide();
  var dragText = (J.drag.x ? '좌우로 끌면 ' + J.poses[J.drag.x].name + ', ' : '') + '위아래로 끌면 ' + J.poses[J.drag.y].name;
  $('help').textContent = '주황 공(' + J.pull.part + ')을 끌면 ' + J.pull.name + (touch
    ? ', 동시에 다른 손가락을 ' + dragText + '. 빈 곳은 화면 회전'
    : '(놓아도 유지), ' + J.posePart + ' 부위를 ' + dragText + '. 당기는 중에는 키보드 ' + names.join(', '));
  if (!touch) $('forceK').hidden = false;
  $('forceN').textContent = J.pull.name === '밀기' ? '미는 힘' : J.pull.force || '견인력';
  if (J.sedLabel) $('sedT').textContent = J.sedLabel;
  [[J.pull.name + ' 방향', 'guide-pull']].concat(J.guides.map(function (g) { return [g.name, g.color]; }), [['지금 주는 힘', 'force']], J.ligament ? [['끼인 윤상인대', 'stress-low']] : []).forEach(function (l) {
    var e = document.createElement('span'); e.textContent = l[0]; e.style.color = 'var(--' + l[1] + ')'; $('legend').append(e);
  });
  J.sources.forEach(function (r) {
    var li = document.createElement('li'), a = document.createElement('a'); a.textContent = r[0]; a.href = r[1]; a.target = '_blank'; a.rel = 'noopener'; li.append(a); $('src').append(li);
  });

  var renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setScissorTest(true);
  var scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xffffff, 0x334455, 0.7));
  var sun = new T.DirectionalLight(0xffffff, 0.8); sun.position.set(20, 30, 40); scene.add(sun);

  // ---- 모델 ----
  // 뼈는 BodyParts3D 메시. base 받는 뼈, mover 빠진 뼈, limb 끌려오는 먼 쪽, fixed 배경, swing 이웃 관절.
  var META = MODELS.meta, BONE = new T.Color(0xe6dcc3), CART = new T.Color(0x9fd0e6);
  var bone = new T.MeshStandardMaterial({ color: BONE, roughness: 0.55 });
  var painted = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: T.DoubleSide }); // 관절면과 접촉 압력을 정점 색으로 표시
  var ghost = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, transparent: true, depthWrite: false, side: T.DoubleSide }); // 정점 색의 알파로 비침
  var skin = new T.MeshStandardMaterial({ color: 0xf0c8a8, transparent: true, opacity: 0.16, depthWrite: false });
  var SKIN = 1, SOLID = 2, GHOST = 3; // 레이어: 피부·화살표(전체 화면만), 불투명한 빠진 뼈, 비치는 빠진 뼈(확대 화면)

  // 압력 색은 조명에 바래지 않게 원래 색으로 냄. 정점 알파 0.3(압력 없음)..1(뚜렷함)이 섞는 비율
  [painted, ghost].forEach(function (m) {
    m.onBeforeCompile = function (s) {
      s.fragmentShader = s.fragmentShader.replace('#include <output_fragment>',
        'outgoingLight = mix(outgoingLight, vColor.rgb, 0.8 * clamp((vColor.a - 0.3) / 0.7, 0.0, 1.0));\n#include <output_fragment>');
    };
  });

  function bytes(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  function model(parent, name, mat) {
    var g = new T.BufferGeometry(), pos = new T.BufferAttribute(new Float32Array(bytes(MODELS[name].p)), 3);
    g.setAttribute('position', pos);
    g.setIndex(new T.BufferAttribute(new Uint32Array(bytes(MODELS[name].i)), 1));
    g.computeVertexNormals();
    if (mat === painted) {
      var col = new Float32Array(pos.count * 4).fill(1);
      for (var i = 0; i < pos.count; i++) { BONE.toArray(col, i * 4); col[i * 4 + 3] = 0.3; }
      g.setAttribute('color', new T.BufferAttribute(col, 4));
    }
    var m = new T.Mesh(g, mat); parent.add(m); return m;
  }
  // 원점에서 반경 r 안에 있는 정점 번호
  function near(mesh, r) {
    var p = mesh.geometry.attributes.position, out = [];
    for (var i = 0; i < p.count; i++) if (Math.hypot(p.getX(i), p.getY(i), p.getZ(i)) < r) out.push(i);
    return out;
  }
  // ---- 접촉 압력 ----
  // 두 뼈의 간격이 contactGap 보다 좁은 정점을 노랑 → 빨강으로 칠함. 세기 = 가까운 정도 x 누르는 힘.
  var LOW = token('stress-low'), HIGH = token('stress-high'), mix = new T.Color();
  function shade(mesh, i, base, x) {
    mix.copy(base); x = Math.sqrt(x); // 약한 압력도 보이게 색만 키움(수치는 그대로)
    if (x > 0) mix.lerp(LOW, Math.min(1, x * 3)).lerp(HIGH, Math.max(0, (x - 0.33) / 0.67));
    mesh.geometry.attributes.color.setXYZW(i, mix.r, mix.g, mix.b, 0.3 + 0.7 * Math.min(1, x * 3));
  }
  function grid(mesh, lo, hi) { var a = mesh.geometry.attributes; return buildGrid(a.position.array, a.normal.array, lo, hi, 0.2, 0.5); }
  // mesh 의 정점 ids 를 상대 뼈 격자 g 에 비춰 칠함. m: mesh 좌표 → 상대 좌표. 반환: 최대 압력과 그 위치
  function press(mesh, ids, g, m, load, base) {
    var p = mesh.geometry.attributes.position, q = new T.Vector3(), out = { x: 0, at: new T.Vector3() };
    for (var n = 0; n < ids.length; n++) {
      var i = ids[n], x = 0;
      if (load > 0) {
        q.fromBufferAttribute(p, i).applyMatrix4(m);
        x = Math.max(0, Math.min(1, 1 - sampleGrid(g, q.x, q.y, q.z) / J.contactGap)) * load;
        if (x > out.x) { out.x = x; out.at.fromBufferAttribute(p, i); }
      }
      shade(mesh, i, base(i), x);
    }
    mesh.geometry.attributes.color.needsUpdate = true;
    return out;
  }
  // 회전 [자세, 축(또는 자세를 받아 축을 주는 함수), 원본 각도] 목록 → 쿼터니언
  function rotation(list, pose) {
    var q = new T.Quaternion(), one = new T.Quaternion();
    list.forEach(function (r) { q.multiply(one.setFromAxisAngle(v(typeof r[1] === 'function' ? r[1](pose) : r[1]).normalize(), rad(pose[r[0]] - (r[2] || 0)))); });
    return q;
  }

  var pick = []; // 잡을 수 있는 물체. userData.role 이 pull(당기기) 또는 pose(자세)
  function grab(m, part) { m.userData.role = J.roles[part]; pick.push(m); return m; }

  model(scene, 'base', painted);
  var base = scene.children[scene.children.length - 1], mov = new T.Group(); scene.add(mov);
  if (MODELS.fixed) { var fixed = model(scene, 'fixed', bone); if (J.bareZoom) fixed.layers.set(SKIN); } // bareZoom: 배경 뼈가 관절을 가리면 확대 화면에서 뺌
  var mover = grab(model(mov, 'mover', painted), 'mover');
  mover.layers.set(SOLID);
  var veil = new T.Mesh(mover.geometry, ghost); veil.layers.set(GHOST); mov.add(veil);
  // 확대 화면의 비치는 뼈는 정점 알파를 쓰므로 관절에서 먼 정점도 흐리게 시작
  for (var hi0 = 0; hi0 < mover.geometry.attributes.position.count; hi0++) shade(mover, hi0, BONE, 0);
  function cartilage(part) { return J.cartilage && J.cartilage[part]; } // 소아의 골단처럼 연골로 보일 구역
  function tint(mesh, part) { var p = mesh.geometry.attributes.position, c = cartilage(part); return function (i) { return c && c(p.getX(i), p.getY(i), p.getZ(i)) ? CART : BONE; }; }
  function paint(mesh, part) { for (var i = 0, t = tint(mesh, part); i < mesh.geometry.attributes.position.count; i++) shade(mesh, i, t(i), 0); }
  if (J.cartilage) { paint(base, 'base'); paint(mover, 'mover'); }
  // 무릎 아래처럼 다른 축으로 도는 부분
  var links = (J.links || []).map(function (l) {
    var g = new T.Group(); g.position.copy(v(l.pivot)); scene.add(g);
    var m = model(g, l.mesh, cartilage(l.mesh) ? painted : bone); m.position.copy(g.position).negate();
    if (l.mesh === 'limb') grab(m, 'limb');
    if (cartilage(l.mesh)) paint(m, l.mesh);
    return g;
  });
  if (MODELS.limb && !(J.links || []).some(function (l) { return l.mesh === 'limb'; })) {
    var limb = grab(model(mov, 'limb', cartilage('limb') ? painted : bone), 'limb');
    if (cartilage('limb')) paint(limb, 'limb');
  }
  var handView = false, handTarget = new T.Vector3();
  if (MODELS.handCartilage) {
    var shell = new T.MeshStandardMaterial({ color: CART, transparent: true, opacity: 0.28, depthWrite: false });
    grab(model(mov, 'handCartilage', shell), 'limb');
    $('handShellLabel').hidden = false;
    $('handShell').onchange = function () { shell.visible = this.checked; };
    $('handShell').onchange();
    var handButton = document.createElement('button');
    handButton.textContent = '손 골화'; handButton.dataset.v = 'hand';
    handButton.setAttribute('aria-pressed', 'false'); $('views').append(handButton);
  }
  function followHand(reset) {
    handTarget.fromArray(META.handFocus || [3.6, -32.4, 7.5]).applyQuaternion(mov.quaternion).add(mov.position);
    if (reset) zoomCam.position.set(0, 8, 34).applyQuaternion(mov.quaternion).add(handTarget);
    else zoomCam.position.sub(zoomCtl.target).add(handTarget);
    zoomCtl.target.copy(handTarget);
    zoomCtl.update();
  }

  var baseGrid = grid(base, [-7, -7, -7], [7, 7, 7]), movGrid = grid(mover, [-7, -7, -7], [7, 7, 7]);
  // 원본 메시는 정복된 상태라 서로 0.45cm 안쪽인 정점이 관절면
  function facing(mesh, g) {
    var p = mesh.geometry.attributes.position;
    return new Set(near(mesh, 6).filter(function (i) { return sampleGrid(g, p.getX(i), p.getY(i), p.getZ(i)) < 0.45; }));
  }
  var socket = facing(base, movGrid), head = facing(mover, baseGrid), rimIds = near(base, 6.5), topIds = near(mover, 6.5);
  var baseTint = tint(base, 'base'), moverTint = tint(mover, 'mover');
  var socketC = new T.Vector3(), tmp = new T.Vector3();
  socket.forEach(function (i) { socketC.add(tmp.fromBufferAttribute(base.geometry.attributes.position, i)); });
  socketC.multiplyScalar(1 / socket.size);

  // 피부: 타원체(c 중심, s 반지름) 또는 a-b 를 잇는 캡슐
  J.skin.forEach(function (k) {
    var m = new T.Mesh(k.s ? new T.SphereGeometry(1, 32, 20) : new T.CapsuleGeometry(k.r, v(k.a).distanceTo(v(k.b)), 8, 20), skin);
    if (k.s) { m.position.copy(v(k.c)); m.scale.copy(v(k.s)); }
    else { m.position.copy(v(k.a)).lerp(v(k.b), 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v(k.a).sub(v(k.b)).normalize()); }
    m.layers.set(SKIN);
    if (k.on !== 'scene') grab(m, k.part || 'mover');
    (k.on === 'scene' ? scene : k.on === 'move' ? mov : links[k.on]).add(m);
  });
  var handle = new T.Mesh(new T.SphereGeometry(J.pull.r, 32, 20), new T.MeshStandardMaterial({ color: 0xff8a1f, emissive: 0x552200, transparent: true, opacity: 0.75 }));
  handle.layers.set(SKIN); handle.position.copy(v(J.pull.handle)); mov.add(handle); pick.push(handle);

  // ---- 힘줄 ----
  // 납작한 관을 매 프레임 다시 놓음. 근육은 붉고 비치게, 힘줄은 희게, 팽팽할수록 압력과 같은 색으로 칠함.
  // shortcut: 길이·장력을 물리로 풀지 않고 sim.js 의 장력 값만 색으로 보임. 파열이나 MPFL 이 필요하면 교체.
  var MUSCLE = new T.Color(0xb5473c), TENDON = new T.Color(0xf3ead8), cordMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, transparent: true });
  function cord(n) { // n: 단면 수
    var g = new T.BufferGeometry(), idx = [], S = 12;
    for (var i = 0; i < n - 1; i++) for (var j = 0; j < S; j++) { var a = i * S + j, b = i * S + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * S * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * S * 4), 4)); g.setIndex(idx);
    var m = new T.Mesh(g, cordMat); m.frustumCulled = false; scene.add(m);
    // size(u): [반폭, 반두께, 근육 비율 0..1], u 는 위에서 아래로 0..1
    return function (pts, size, wide, tension) {
      var t = new T.Vector3(), w = new T.Vector3(), d = new T.Vector3(), c = new T.Color(), x = Math.sqrt(tension);
      pts.forEach(function (p, i) {
        var u = i / (n - 1), s = size(u);
        t.copy(pts[Math.min(n - 1, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize();
        w.copy(wide(u)); w.addScaledVector(t, -w.dot(t)).normalize(); d.crossVectors(w, t);
        c.copy(TENDON).lerp(LOW, Math.min(1, x * 2)).lerp(HIGH, Math.max(0, x * 2 - 1)).lerp(MUSCLE, s[2]);
        for (var j = 0; j < S; j++) {
          var a = j / S * Math.PI * 2, k = Math.cos(a) * s[0], h = Math.sin(a) * s[1], o = i * S + j;
          g.attributes.position.setXYZ(o, p.x + w.x * k + d.x * h, p.y + w.y * k + d.y * h, p.z + w.z * k + d.z * h);
          g.attributes.color.setXYZW(o, c.r, c.g, c.b, 0.95 - 0.55 * s[2]);
        }
      });
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals();
    };
  }
  var N1 = 60, N2 = 14, quad = J.tendon && cord(N1), patellar = J.tendon && !J.tendon.back && cord(N2), X = new T.Vector3(1, 0, 0);
  if (J.tendon) { $('tenR').hidden = false; if (J.tendon.name) $('tenN').textContent = J.tendon.name; $('scaleT').textContent = '접촉 압력·' + $('tenN').textContent; }
  function drawBack(tension) { // 뼈 뒤로 지나 빠진 뼈에 붙는 근육(삼두근, 종아리)
    var D = J.tendon, B = D.belly, start = v(D.origin), side = X.clone().applyQuaternion(mov.quaternion);
    if (D.originLink !== undefined) { var g = links[D.originLink]; start.sub(g.position).applyQuaternion(g.quaternion).add(g.position); }
    var pts = new T.CatmullRomCurve3([start].concat(D.via.map(v),[v(D.top).applyMatrix4(mov.matrixWorld)]), false, 'centripetal').getSpacedPoints(N1 - 1);
    pts.forEach(function (p, i) { // 받는 뼈 뒷면을 뚫지 않게 뒤에서부터 닿는 곳까지만 들어감
      if (p.y > 6.5 || i === N1 - 1) return;
      for (var z = -6; z < p.z && Math.min(sampleGrid(baseGrid, p.x - 0.7, p.y, z), sampleGrid(baseGrid, p.x, p.y, z), sampleGrid(baseGrid, p.x + 0.7, p.y, z)) > 0.4; z += 0.1);
      p.z = Math.min(p.z, z);
    });
    for (var r = 0; r < 4; r++) for (var i = 1; i < N1 - 1; i++) pts[i].multiplyScalar(2).add(pts[i - 1]).add(pts[i + 1]).multiplyScalar(0.25);
    quad(pts, function (u) { // 위는 근육, 아래는 힘줄
      var m = 1 - T.MathUtils.smoothstep(u, B.from, B.to), b = Math.sin(Math.PI * Math.min(1, u / B.to));
      return [0.9 + m * (B.w * b - 0.3), 0.2 + m * B.d * b, m];
    }, function (u) { return X.clone().lerp(side, T.MathUtils.smoothstep(u, 0.7, 1)); }, tension);
  }
  function drawTendon(tension) {
    var D = J.tendon, at = function (p, i) { return v(p).sub(links[i].position).applyQuaternion(links[i].quaternion).add(links[i].position); };
    var top = v(D.top).applyMatrix4(mov.matrixWorld), bottom = v(D.bottom).applyMatrix4(mov.matrixWorld), side = X.clone().applyQuaternion(mov.quaternion);
    var pts = new T.CatmullRomCurve3([at(D.origin, D.originLink)].concat(D.via.map(v), [top]), false, 'centripetal').getSpacedPoints(N1 - 1);
    pts.forEach(function (p) { // 대퇴골 앞면을 뚫지 않게 앞에서부터 닿는 곳까지만 들어감
      if (p.y > 6.5) { if (p.y < 20) p.z = Math.max(p.z, 0.6); return; } // 격자 위쪽: 대퇴골 몸통 앞면은 z 0.4 이하
      if (p === pts[N1 - 1]) return;
      for (var z = 3; z > p.z && Math.min(sampleGrid(baseGrid, p.x - 0.9, p.y, z), sampleGrid(baseGrid, p.x, p.y, z), sampleGrid(baseGrid, p.x + 0.9, p.y, z)) > 0.4; z -= 0.1);
      p.z = Math.max(p.z, z);
    });
    for (var r = 0; r < 4; r++) for (var i = 1; i < N1 - 1; i++) pts[i].multiplyScalar(2).add(pts[i - 1]).add(pts[i + 1]).multiplyScalar(0.25);
    quad(pts, function (u) { // 위 80%는 근육, 아래는 힘줄
      var m = 1 - T.MathUtils.smoothstep(u, 0.72, 0.86);
      return [1.3 + m * (2.2 * Math.sin(Math.PI * Math.min(1, u / 0.86)) - 0.4), 0.22 + m * 1.1 * Math.sin(Math.PI * Math.min(1, u / 0.86)), m];
    }, function (u) { return X.clone().lerp(side, T.MathUtils.smoothstep(u, 0.7, 1)); }, tension);
    var end = at(D.insert, D.insertLink), sag = new T.Vector3(0, 0, 0.35 * (1 - tension)), low = [];
    for (var k = 0; k < N2; k++) low.push(bottom.clone().lerp(end, k / (N2 - 1)).addScaledVector(sag, Math.sin(Math.PI * k / (N2 - 1)))); // 느슨하면 앞으로 처짐
    patellar(low, function (u) { return [1.35 - 0.35 * u, 0.22, 0]; }, function (u) { return side.clone().lerp(X, u); }, tension);
  }

  // ---- 인대(당겨진 팔꿈치) ----
  // 윤상인대는 척골에 양 끝이 붙은 고리. 빠져 있으면 바깥 앞쪽이 요골두 위로 넘어가 관절 틈에 낌. 끼인 만큼 주황·빨강으로 칠함
  var N3 = 48, N4 = 14, annular = J.ligament && cord(N3), lateral = J.ligament && cord(N4), medial = J.ligament && cord(N4);
  function drawLigaments() {
    var D = J.ligament, q = links[0].quaternion, a = v(D.axis).normalize(), u = v(D.ulna), out = 1 - st.progress, e, f, pts = [], over = [], up = [];
    e = u.addScaledVector(a, -u.dot(a)).normalize().negate(); f = new T.Vector3().crossVectors(a, e); // e: 척골 반대쪽(바깥)
    for (var i = 0; i < N3; i++) {
      var t = (i / (N3 - 1) - 0.5) * 2 * rad(150), w = out * Math.pow((1 + Math.cos(t)) / 2, 2), r = e.clone().multiplyScalar(Math.cos(t)).addScaledVector(f, Math.sin(t));
      over.push(w); up.push(a.clone().lerp(r, Math.min(1, w * 1.6)).applyQuaternion(q)); // 넘어간 곳은 요골두 위에 납작하게 누움
      pts.push(r.multiplyScalar(D.r * (1 - D.over * w)).addScaledVector(a, D.seat + (D.slip - D.seat) * Math.min(1, w * 1.6)).applyQuaternion(q));
    }
    annular(pts, function () { return [0.42, 0.09, 0]; }, function (x) { return up[Math.round(x * (N3 - 1))]; }, 0.7 * out);
    function strap(draw, from, to, bow) { // 두 점을 잇는 띠. bow 만큼 바깥으로 불룩하게 해 뼈를 비켜 감
      var s = []; for (var k = 0; k < N4; k++) s.push(from.clone().lerp(to, k / (N4 - 1)).addScaledVector(X, bow * Math.sin(Math.PI * k / (N4 - 1))));
      draw(s, function (x) { return [0.35 + 0.25 * x, 0.1, 0]; }, function () { return new T.Vector3(0, 0, 1); }, 0);
    }
    strap(lateral, v(D.lateral), e.clone().multiplyScalar(D.r + 0.08).addScaledVector(a, D.seat + 0.1).applyQuaternion(q), 0.35);
    strap(medial, v(D.medial[0]), v(D.medial[1]).applyQuaternion(q), -0.35);
  }

  // ---- 화살표(전체 화면에만, 뼈에 가리지 않게 그림) ----
  function arrowMat(c) { return new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true, opacity: 0.95 }); }
  function overlay(m) { m.layers.set(SKIN); m.renderOrder = 10; m.frustumCulled = false; return m; }
  var UP = new T.Vector3(0, 1, 0);
  function straight(color, r) {
    var g = new T.Group(), mat = arrowMat(color);
    var shaft = overlay(new T.Mesh(new T.CylinderGeometry(r, r, 1, 12), mat)), tip = overlay(new T.Mesh(new T.ConeGeometry(r * 2.6, r * 5, 16), mat));
    g.add(shaft, tip); scene.add(g);
    return { g: g, mat: mat, set: function (from, d, len) {
      g.position.copy(from); g.quaternion.setFromUnitVectors(UP, d);
      shaft.scale.y = len; shaft.position.y = len / 2; tip.position.y = len + r * 2.5;
    } };
  }
  function curved(color, r) {
    var g = new T.Group(), mat = arrowMat(color);
    var tube = overlay(new T.Mesh(new T.BufferGeometry(), mat)), tip = overlay(new T.Mesh(new T.ConeGeometry(r * 2.6, r * 5, 16), mat));
    g.add(tube, tip); scene.add(g);
    return { g: g, set: function (pts) {
      var n = pts.length, d = pts[n - 1].clone().sub(pts[n - 2]).normalize();
      tube.geometry.dispose();
      tube.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, r, 8);
      tip.position.copy(pts[n - 1]); tip.quaternion.setFromUnitVectors(UP, d);
    } };
  }
  var forceOk = token('force'), forceWrong = token('force-wrong'), bgMain = token('bg'), bgZoom = token('bg-deep');
  var pull = straight(token('force'), 0.7), answer = straight(token('guide-pull'), 0.45);
  var thumb = straight(token('force'), 0.5); // 엄지나 보조자가 미는 힘
  // 가장 세게 눌리는 곳의 고리. 두 화면 모두, 뼈에 가려도 보임
  var ringC = document.createElement('canvas'), rc = ringC.getContext('2d'); ringC.width = ringC.height = 128;
  [['#000', 18], ['#fff', 12], [css.getPropertyValue('--stress-high').trim(), 7]].forEach(function (l) { rc.strokeStyle = l[0]; rc.lineWidth = l[1]; rc.beginPath(); rc.arc(64, 64, 50, 0, 7); rc.stroke(); });
  var ring = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(ringC), depthTest: false, transparent: true })), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ring.renderOrder = 11; ring.visible = false; scene.add(ring);
  var turns = J.guides.map(function (g) { return curved(token(g.color), 0.45); });
  // 지금 관문에서 아직 부족한 자세 쪽으로 돌리는 방향의 호. 충분하면 숨김.
  function guideTurns(pose, on) {
    var gate = J.gates.find(function (g) { return st.progress < g.to && opening(st.at || pose, g.need).v < 1; });
    J.guides.forEach(function (g, n) {
      var target = null;
      if (on && gate) for (var k in gate.need) {
        if (gate.need[k][0][0] === g.by) target = g.to; // 자세가 아니라 힘줄 이완이 조건일 때
        var list = gate.need[k];
        if (target === null && list[0][0] === g.pose && list.every(function (r) { return ramp(pose[r[0]], r[1], r[2]) < 1; })) target = list[0][2];
      }
      turns[n].g.visible = target !== null;
      if (target === null) return;
      var pts = [], q = Object.assign({}, pose), d = target - pose[g.pose], link = g.link === undefined ? null : J.links[g.link];
      var sweep = Math.sign(d) * Math.min(40, Math.max(15, Math.abs(d) + 10)); // 더 길면 화살촉이 뒤로 돌아가 안 보임
      for (var i = 0; i <= 12; i++) {
        q[g.pose] = pose[g.pose] + sweep * i / 12;
        pts.push(v(g.point).applyQuaternion(rotation(link ? link.rotate : J.rotate, q)).add(link ? v(link.pivot) : mov.position));
      }
      turns[n].set(pts);
    });
  }

  // ---- 카메라: 전체 화면과 확대 화면 ----
  var mainEl = $('main'), zoomEl = $('zoom');
  var mainCam = new T.PerspectiveCamera(40, 1, 1, 500); mainCam.position.copy(v(J.camera.pos)); mainCam.layers.enable(SKIN); mainCam.layers.enable(SOLID);
  // 실제로 그리고 집는 카메라. 계산은 받는 뼈를 고정하고 하므로, J.anchor 번째 링크(골반)가 고정돼 보여야 하면 카메라를 그 링크와 함께 돌림
  var eye = mainCam.clone();
  function aim() {
    mainCam.updateMatrixWorld(); eye.position.copy(mainCam.position); eye.quaternion.copy(mainCam.quaternion);
    if (J.anchor !== undefined) { var g = links[J.anchor]; eye.position.sub(g.position).applyQuaternion(g.quaternion).add(g.position); eye.quaternion.premultiply(g.quaternion); }
    eye.updateMatrixWorld();
  }
  var zoomCam = new T.PerspectiveCamera(35, 1, 0.5, 200); zoomCam.position.copy(v(J.views[Object.keys(J.views)[0]]));

  // 주황 공 = 힘, 나머지는 관절 데이터의 roles. 한쪽을 잡은 채 다른 손가락은 남은 역할을 맡아 동시에 움직임.
  // OrbitControls보다 먼저 등록해야 팔을 잡았을 때 화면 회전을 막을 수 있음.
  // 힘 벡터의 길이 0..1 = 세기. 손을 놓아도 유지됨. pull.follow 면 팔 기준 좌표라 팔을 돌리면 함께 돎.
  var ray = new T.Raycaster(), held = { pull: null, pose: null }, trac = new T.Vector3(), orbit = new Set(), goal = {}, keys = {};
  ray.layers.enable(SKIN); ray.layers.enable(SOLID);
  for (var gk in J.poses) goal[gk] = J.poses[gk].value;
  $('poses').addEventListener('input', function (e) { stopDemo(); goal[e.target.id] = +e.target.value; });
  function move(k, d) { goal[k] = T.MathUtils.clamp(goal[k] + d, J.poses[k].min, J.poses[k].max); $(k).value = goal[k]; }
  // 글쇠로 힘 조절: 이미 끌어 둔 방향이 있으면 그 방향, 없으면 알맞은 방향. 초당 0.4 는 경련이 생기는 속도(slowRate 0.5)보다 느림
  function pullMore(d) {
    var now = trac.length();
    if (now < 1e-6) trac.copy(J.pull.toward ? pullAxis(0.5) : v(J.pull.dir));
    trac.setLength(T.MathUtils.clamp(now + d, 0, 1));
  }
  // 견인 축(화면 좌표). toward 가 있으면 빠진 뼈 축(0)과 받는 뼈 축(1) 사이 어디로 당겨도 맞는 방향. 이때 힘 벡터는 팔을 굽혀도 돌지 않음
  function pullAxis(share) {
    var a = v(J.pull.dir).normalize(); if (J.pull.follow) a.applyQuaternion(mov.quaternion);
    return J.pull.toward ? a.applyQuaternion(new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(a, v(J.pull.toward)), share)) : a;
  }
  function shareOf(dir) { // dir 이 두 축 사이 어디인지 0..1
    var a = pullAxis(0), b = pullAxis(1), w = b.clone().addScaledVector(a, -a.dot(b)).normalize();
    return T.MathUtils.clamp(Math.atan2(dir.dot(w), dir.dot(a)) / Math.max(0.01, a.angleTo(b)), 0, 1);
  }
  function camAxis(i) { return new T.Vector3().setFromMatrixColumn(eye.matrixWorld, i); }
  function roleAt(e) {
    var r = mainEl.getBoundingClientRect();
    ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: -(e.clientY - r.top) / r.height * 2 + 1 }, eye);
    var hits = ray.intersectObjects(pick, false).map(function (h) { return h.object; });
    return !hits.length ? '' : hits.indexOf(handle) >= 0 ? 'pull' : hits[0].userData.role;
  }
  mainEl.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    var role = roleAt(e), busy = held.pull || held.pose;
    if (busy) role = held.pull ? 'pose' : 'pull';
    else if (orbit.size || !role) { orbit.add(e.pointerId); return; }
    if (held[role]) return;
    stopDemo(); // 직접 잡으면 시범을 멈추고 그 자세에서 이어서 조작
    held[role] = { id: e.pointerId, x: e.clientX, y: e.clientY };
    mainCtl.enabled = false;
    mainEl.setPointerCapture(e.pointerId);
    mainEl.style.cursor = 'grabbing';
  });
  mainEl.addEventListener('pointermove', function (e) {
    var role = held.pull && held.pull.id === e.pointerId ? 'pull' : held.pose && held.pose.id === e.pointerId ? 'pose' : '';
    if (!role) { if (!e.buttons) mainEl.style.cursor = roleAt(e) ? 'grab' : ''; return; }
    var h = held[role], dx = e.clientX - h.x, dy = e.clientY - h.y;
    h.x = e.clientX; h.y = e.clientY;
    if (role === 'pose') { // 1px = 0.5도. 뒤에서 볼 때는 좌우를 뒤집음
      if (J.drag.x) move(J.drag.x, dx * 0.5 * (J.drag.xSign || 1) * (camAxis(2).z < 0 ? -1 : 1));
      move(J.drag.y, -dy * 0.5 * (J.drag.ySign || 1));
    } else {
      var full = Math.min(180, mainEl.clientHeight * 0.4); // 이만큼 끌면 최대 힘
      var add = camAxis(0).multiplyScalar(dx / full).add(camAxis(1).multiplyScalar(-dy / full));
      trac.add(J.pull.follow && !J.pull.toward ? add.applyQuaternion(mov.quaternion.clone().invert()) : add).clampLength(0, 1);
    }
  });
  function endPointer(e) {
    orbit.delete(e.pointerId);
    ['pull', 'pose'].forEach(function (r) { if (held[r] && held[r].id === e.pointerId) held[r] = null; });
    if (!held.pull && !held.pose) { mainCtl.enabled = true; mainEl.style.cursor = ''; }
  }
  mainEl.addEventListener('pointerup', endPointer);
  mainEl.addEventListener('pointercancel', endPointer);
  window.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT' || e.target.id === 'gameN' || e.target.id === 'roomN' || !keyMap[e.code]) return;
    stopDemo(); keys[e.code] = true; e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { delete keys[e.code]; });
  window.addEventListener('blur', function () { keys = {}; });
  $('letgo').onclick = function () { stopDemo(); trac.set(0, 0, 0); };

  var mainCtl = new T.OrbitControls(mainCam, mainEl); mainCtl.target.copy(v(J.camera.target)); mainCtl.update();
  var zoomCtl = new T.OrbitControls(zoomCam, zoomEl); zoomCtl.target.copy(v(J.zoomTarget)); zoomCtl.update();
  // 관절이 화면 밖으로 나가거나 카메라가 뼈 속으로 들어가지 않게 함
  mainCtl.enablePan = zoomCtl.enablePan = false;
  mainCtl.minDistance = 40; mainCtl.maxDistance = 250; zoomCtl.minDistance = 12; zoomCtl.maxDistance = 60;
  // OrbitControls가 포인터를 잡으면 버튼 click이 사라지므로 전파를 막음
  $('views').addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  $('swap').addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  $('swap').onclick = function () { this.textContent = document.body.classList.toggle('swap') ? '작게 보기' : '크게 보기'; };
  $('views').addEventListener('click', function (e) {
    if (!e.target.dataset.v) return;
    handView = e.target.dataset.v === 'hand';
    if (handView) followHand(true);
    else {
      zoomCtl.target.copy(v(J.zoomTarget));
      zoomCam.position.copy(v(J.views[e.target.dataset.v]));
    }
    zoomCtl.update();
    pressView(e.target);
  });
  function pressView(on) { Array.from($('views').children).forEach(function (b) { b.setAttribute('aria-pressed', b === on); }); }
  zoomCtl.addEventListener('start', function () { pressView(null); }); // 손으로 돌리면 어느 시점도 아님

  // ---- 술기 시범 ----
  var demo = null, techEl = $('tech'), stepsEl = $('steps');
  var caution = document.createElement('optgroup'); caution.label = '비권장 술기 · 비교 전용';
  J.techniques.forEach(function (t, i) { (t.warning ? caution : techEl).append(new Option(t.name, i)); });
  if (caution.children.length) techEl.append(caution);
  function tech() { return J.techniques[techEl.value]; }
  function listSteps() {
    stopDemo(); stepsEl.textContent = '';
    $('techWarning').hidden = !tech().warning;
    $('techWarning').textContent = tech().warning || '';
    tech().steps.forEach(function (s, i) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.textContent = s.text; b.onclick = function () { startStep(i, false); };
      li.append(b); stepsEl.append(li);
    });
  }
  function startStep(i, all) { // all: 끝까지 이어서 재생
    if (tech().warning) st.warning = tech().warning;
    demo = { i: i, t: 0, all: all, from: Object.assign({}, st.pose || goal), force: trac.length(), share: J.pull.toward && trac.length() > 0.02 ? shareOf(trac) : 0 };
    Array.from(stepsEl.children).forEach(function (li, n) { li.firstChild.setAttribute('aria-pressed', n === i); });
    $('play').textContent = all ? '멈추기' : '처음부터 재생';
  }
  function stopDemo() { demo = null; $('play').textContent = '처음부터 재생'; }
  function runDemo(dt) {
    if (!demo) return;
    var end = tech().steps.length - 1;
    if (demo.all && !$('fullDemo').checked && st.status === 'reduced' && demo.i < end) startStep(end, true);
    var s = tech().steps[demo.i], x = Math.min(1, (demo.t += dt) / s.sec);
    for (var k in goal) { goal[k] = demo.from[k] + (s[k] - demo.from[k]) * x; $(k).value = goal[k]; }
    trac.copy(J.pull.toward ? pullAxis(demo.share + ((s.share || 0) - demo.share) * x) : v(J.pull.dir)).setLength(Math.max(1e-6, demo.force + (s.force - demo.force) * x));
    if (x < 1) return;
    if (demo.all && demo.i + 1 < tech().steps.length) startStep(demo.i + 1, true);
    else stopDemo();
  }
  techEl.onchange = function () {
    if (st.warning) $('reset').onclick();
    listSteps();
  };
  $('play').onclick = function () {
    if (demo && demo.all) return stopDemo();
    $('reset').onclick(); if (J.demoSed) $('sed').checked = true; startStep(0, true);
  };

  // ---- 도전 모드 ----
  // 교실에 들어가 있으면 그 교실의 월별 순위(RANK_API), 아니면 이 브라우저(localStorage)의 기록
  var game = false, scored = null; // scored: 이번 판에서 정복해 이름을 기다리는 기록
  var room = '', season = '', shared = [[], []], asked = 0; // shared: 서버에서 받은 순위 [진정 안 함, 진정함]
  function board(sed) { if (room) return shared[sed]; try { return JSON.parse(localStorage.getItem('rank:' + JOINT_ID + ':' + sed)) || []; } catch (e) { return []; } }
  var sedNames = J.sedNames || ['진정 안 함', '진정함'];
  function showRanks(mark) {
    [0, 1].forEach(function (sed) {
      $('rankT' + sed).textContent = sedNames[sed];
      var ol = $('rank' + sed); ol.textContent = '';
      board(sed).forEach(function (r) {
        var li = document.createElement('li'); li.textContent = r.name + ' ' + r.peak + '% · 위험 ' + r.risk + '% · ' + r.time.toFixed(1) + '초';
        if (mark && mark.sed === sed && mark.at === r.at) li.className = 'new'; ol.append(li);
      });
      if (!ol.children.length) ol.textContent = '아직 기록 없음';
    });
  }
  function monthName(m) { return m.slice(0, 4) + '년 ' + +m.slice(5) + '월'; }
  function api(path, body) {
    return fetch(RANK_API + path, body && { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); }, function () { return { error: '순위 서버에 연결하지 못했습니다. 인터넷 연결을 확인하세요.' }; })
      .then(function (d) { if (d.error) throw new Error(d.error); return d; });
  }
  function takeRanks(d, mark) {
    shared = d.ranks; season = d.month; $('month').textContent = '';
    (d.months.indexOf(d.now) < 0 ? [d.now] : []).concat(d.months).forEach(function (m) { $('month').add(new Option(monthName(m) + (m === d.now ? ' (이번 시즌)' : ''), m, false, m === season)); });
    showRanks(mark);
  }
  function loadRanks(month) { // 늦게 온 이전 응답은 버림
    var n = ++asked; $('roomT').textContent = '순위를 불러오는 중입니다.';
    return api('/scores?' + new URLSearchParams({ room: room, joint: JOINT_ID, month: month || '' })).then(function (d) { if (n === asked) { $('roomT').textContent = ''; takeRanks(d); } }, function (e) { if (n === asked) $('roomT').textContent = e.message; });
  }
  function setRoom(code) {
    room = code; shared = [[], []]; asked++; try { localStorage.setItem('room', code); } catch (e) {}
    $('roomF').hidden = !!code; $('roomIn').hidden = !code; $('roomC').textContent = '교실 ' + code; $('roomT').textContent = ''; showRanks();
    if (code) loadRanks();
  }
  if (RANK_API) {
    $('room').hidden = false;
    $('roomF').onsubmit = function (e) {
      e.preventDefault(); var code = $('roomN').value.trim().toUpperCase(); if (!code) return;
      api('/scores?' + new URLSearchParams({ room: code, joint: JOINT_ID })).then(function () { setRoom(code); }, function (err) { $('roomT').textContent = err.message; });
    };
    $('roomNew').onclick = function () { var b = this; b.disabled = true; api('/rooms', {}).then(function (d) { setRoom(d.room); }, function (e) { $('roomT').textContent = e.message; }).then(function () { b.disabled = false; }); };
    $('roomOut').onclick = function () { setRoom(''); };
    $('roomLink').onclick = function () {
      var url = location.href.split(/[?#]/)[0] + '?room=' + room, done = function () { $('roomT').textContent = '복사했습니다: ' + url; }, no = function () { $('roomT').textContent = '이 주소를 보내세요: ' + url; };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, no); else no();
    };
    $('month').onchange = function () { loadRanks(this.value); };
  }

  var riskWas; // 도전 중에는 늘 켜고, 끝나면 고른 대로 되돌림
  function startGame() { // 진정 여부는 시작할 때 고정. 위험 계산은 늘 켬
    if (room) loadRanks(); // 지난 시즌을 보고 있었으면 이번 시즌으로
    $('reset').onclick(); $('sed').disabled = true; if (!riskEl.disabled) riskWas = riskEl.checked; riskEl.disabled = true; riskEl.checked = true; $('riskR').hidden = false;
  }
  function gameHint() {
    $('gameT').textContent = !game ? '' : sedNames[$('sed').checked ? 1 : 0] + '. 최대 힘이 작을수록 순위가 높습니다. 같으면 위험, 시간 순입니다.';
  }
  function gameOver() { // 정복하거나 실패한 순간 한 번
    if (st.status === 'failed') { $('gameT').textContent = '실패한 판은 기록하지 않습니다. 다시 시작을 눌러 재도전하세요.'; scored = {}; return; }
    scored = { peak: Math.round(st.peak * 100), risk: Math.round(st.risk * 100), time: +st.time.toFixed(1), sed: $('sed').checked ? 1 : 0, at: Date.now() };
    var n = board(scored.sed).filter(function (r) { return byScore(r, scored) <= 0; }).length + 1;
    $('gameT').textContent = '최대 힘 ' + scored.peak + '%, ' + sedNames[scored.sed] + ' ' + (n > 10 ? '10위 밖입니다.' : n + '위입니다. 이름을 남기세요.');
    $('gameF').hidden = n > 10;
  }
  $('gameB').onclick = function () {
    game = !game; document.body.classList.toggle('game', game); this.textContent = game ? '도전 끝내기' : '도전 시작'; this.setAttribute('aria-pressed', game);
    if (game) return startGame();
    $('reset').onclick(); $('sed').disabled = riskEl.disabled = false; riskEl.checked = riskWas; riskEl.onchange();
  };
  $('gameF').onsubmit = function (e) {
    e.preventDefault(); var name = $('gameN').value.trim(); if (!name || !scored) return;
    if (room) { // 실패하면 입력칸을 남겨 다시 보낼 수 있게 함
      var mine = scored, send = this.querySelector('button'); send.disabled = true; asked++;
      return api('/scores', { room: room, joint: JOINT_ID, sed: mine.sed, name: name, peak: mine.peak, risk: mine.risk, time: mine.time }).then(function (d) {
        var row = d.ranks[mine.sed].find(function (r) { return r.name === name; }); takeRanks(d, row && { sed: mine.sed, at: row.at });
        $('gameT').textContent = '저장했습니다. 같은 별명은 가장 좋은 기록만 남습니다. 다시 시작을 누르면 재도전합니다.'; if (scored === mine) $('gameF').hidden = true;
      }, function (err) { $('gameT').textContent = err.message; }).then(function () { send.disabled = false; });
    }
    scored.name = name; var list = board(scored.sed).concat(scored).sort(byScore).slice(0, 10);
    try { localStorage.setItem('rank:' + JOINT_ID + ':' + scored.sed, JSON.stringify(list)); $('gameT').textContent = '저장했습니다. 다시 시작을 누르면 재도전합니다.'; } catch (err) { $('gameT').textContent = '이 브라우저에서는 저장이 막혀 있어 기록을 남기지 못했습니다.'; }
    showRanks(scored); $('gameF').hidden = true;
  };
  var invited = (new URLSearchParams(location.search).get('room') || '').toUpperCase(), saved = ''; try { saved = localStorage.getItem('room') || ''; } catch (e) {}
  if (RANK_API && (invited || saved)) setRoom(invited || saved); else showRanks();

  // ---- 진행 ----
  var st = newState(), last = performance.now();
  var green = new T.Color(0x3ddc84), GREENED = BONE.clone().lerp(green, 0.6), toMov = new T.Matrix4();
  if (location.hash) st.progress = +location.hash.slice(1) || 0; // 점검용: index.html#0.45 처럼 진행도를 정해 열기
  $('force').high = J.safeForce;
  listSteps();
  $('reset').onclick = function () { stopDemo(); st = newState(); scored = null; $('gameF').hidden = true; gameHint(); trac.set(0, 0, 0); for (var k in J.poses) { goal[k] = J.poses[k].value; $(k).value = goal[k]; } st.pose = Object.assign({}, goal); }; // 자세를 바로 정해 두어야 첫 프레임 전에 바꾼 자세로 건너뛰지 않음

  function pct(x) { return Math.round(x * 100) + '%'; }
  function message(force) {
    var m = $('msg');
    if (st.warning) {
      m.className = 'fail';
      return '비권장 술기 · ' + (demo ? tech().steps[demo.i].text : st.warning);
    }
    if (demo && st.status === 'reduced') {
      m.className = 'ok';
      return '정복 후 시범 · ' + (demo.i + 1) + '단계 · ' + tech().steps[demo.i].text;
    }
    m.className = st.status === 'reduced' ? 'ok' : st.status === 'failed' ? 'fail' : '';
    if (st.status === 'reduced') return '정복 성공. 소요 ' + st.time.toFixed(1) + '초, 최대 힘 ' + pct(st.peak) + (riskEl.checked ? ', 위험 누적 ' + pct(st.risk) : '') + '.';
    if (st.status === 'failed') return '실패. 무리한 힘으로 합병증(골절, 신경 손상) 위험 한계를 넘었습니다.';
    if (demo) return tech().name + ' ' + (demo.i + 1) + '단계: ' + tech().steps[demo.i].text;
    if (st.block === 'trap') return J.trapMsg;
    if (st.block.indexOf('jam:') === 0) return J.jamMsg && J.jamMsg[st.block.slice(4)] || (st.block.length > 4 ? J.poses[st.block.slice(4)].name + '을 바꾸는 길이 뼈에 막혔습니다. ' : '뼈끼리 맞물려 더 움직이지 않습니다. ')
      + '억지로 밀지 말고 자세를 조금 되돌린 뒤 초록 화살표 방향의 힘으로 먼저 틈을 만드세요.';
    if (st.block === 'dir') return J.dirMsg || '당기는 방향이 어긋나 있습니다. 화면을 돌려 초록 화살표가 잘 보이게 한 뒤 그 방향으로 당기세요.';
    if (st.block === 'muscle') return J.muscleMsg || (st.spasm > 0.2
      ? '급하게 힘을 줘 근육 경련이 생겼습니다. 힘을 유지하며 풀릴 때까지 기다리세요.'
      : '근육 저항이 주는 힘보다 큽니다. 천천히 힘을 더 주거나 진정을 고려하세요.');
    if (st.block.indexOf('need:') === 0) return J.gateMsg[st.block.slice(5)];
    if (force > 0 || st.progress > 0.02) return st.progress > J.gates[0].at - 0.02 ? '뼈가 관절 가장자리를 넘어가고 있습니다. 지금 동작을 천천히 이어 가세요.' : J.text.moving;
    return (J.look ? '탈구 자세: ' + J.look + '. ' : '') + J.text.start;
  }

  var canvas = renderer.domElement, lift = 0; // 팔을 머리 위로 올리면 시야를 lift(cm)만큼 올리고 넓힘
  // 두 화면을 보이지 않는 WebGL 캔버스에 차례로 그린 뒤 각자의 캔버스로 옮김. 크기는 매 프레임 맞춤.
  function view(el, cam, bg) {
    var out = el.querySelector('canvas'), dpr = Math.min(2, window.devicePixelRatio);
    var w = Math.max(1, Math.round(el.clientWidth * dpr)), h = Math.max(1, Math.round(el.clientHeight * dpr));
    if (out.width !== w || out.height !== h) { out.width = w; out.height = h; }
    if (canvas.width < w || canvas.height < h) renderer.setSize(Math.max(canvas.width, w), Math.max(canvas.height, h), false);
    renderer.setViewport(0, canvas.height - h, w, h);
    renderer.setScissor(0, canvas.height - h, w, h);
    renderer.setClearColor(bg);
    cam.aspect = w / h;
    // 세로로 긴 화면에서는 시야각을 넓혀 몸통과 팔이 다 들어오게 함
    if (cam === eye) cam.fov = 2 * T.MathUtils.radToDeg(Math.atan(Math.tan(rad(20)) * Math.max(1, 0.8 / cam.aspect) * (1 + lift / 60)));
    // 확대 화면은 세로 약 ±8cm, 가로 최소 ±10.5cm가 보이게 함
    else cam.fov = 2 * T.MathUtils.radToDeg(Math.atan(Math.max(Math.tan(rad(17.5)), 0.42 / cam.aspect)));
    cam.updateProjectionMatrix();
    sun.position.copy(cam.position).add(new T.Vector3(10, 20, 10)); // 어느 시점에서도 앞면이 밝게
    renderer.render(scene, cam);
    out.getContext('2d').drawImage(canvas, 0, 0, w, h, 0, 0, w, h);
  }

  // 그 자세와 진행도로 놓았을 때 빠진 뼈와 받는 뼈의 최소 간격
  var tug = 0, share = 0, seat = new T.Vector3(), probe = new T.Vector3();
  function boneGap(pose, p, t) {
    var keep = st.progress, d = 9, P = mover.geometry.attributes.position;
    st.progress = p; place(pose, t); st.progress = keep;
    for (var n = 0; n < topIds.length; n++) {
      probe.fromBufferAttribute(P, topIds[n]).applyMatrix4(mov.matrixWorld);
      d = Math.min(d, sampleGrid(baseGrid, probe.x, probe.y, probe.z));
    }
    return d;
  }
  function place(pose, t) { // 자세대로 뼈를 돌림
    mov.quaternion.copy(rotation(J.rotate, pose));
    if (J.tilt) mov.quaternion.multiply(new T.Quaternion().setFromAxisAngle(v(J.tilt.axis), rad(J.tilt.deg * (1 - st.progress))));
    // 경로 위 위치 + 당기는 동안 끌려 보이는 양(t cm)
    mov.position.copy(v(posAt(J, st.progress, st.along)));
    if (J.hinge) { // 빠진 동안은 정복된 관절의 중심 대신 두 뼈가 맞닿은 점을 축으로 돎
      var rest = {}; rest[J.hinge.pose] = J.poses[J.hinge.pose].value;
      mov.position.addScaledVector(v(J.hinge.at).applyQuaternion(rotation(J.rotate, rest)).sub(v(J.hinge.at).applyQuaternion(mov.quaternion)), 1 - st.progress);
    }
    if (J.pathFollow) mov.position.applyQuaternion(mov.quaternion); // 팔을 굽혀도 전완 축을 따라 빠져 있음
    mov.position.addScaledVector(pullAxis(share), t);
    seat.set(0, 0, 0);
    if (J.carry) { // 이웃 뼈의 자세를 따라 함께 돎(슬개골). seat: 그 자세에서 정복된 위치
      var c = J.carry, deg = c.ratio * pose[c.pose], piv = v(c.pivot), turn = new T.Quaternion().setFromAxisAngle(v(c.axis).normalize(), rad(deg)), into = piv.clone().setX(0).setLength(c.inset * deg);
      [mov.position, seat].forEach(function (q) { q.add(into).sub(piv).applyQuaternion(turn).add(piv); });
      mov.quaternion.premultiply(turn);
    }
    mov.updateMatrixWorld();
    links.forEach(function (g, i) { g.quaternion.copy(rotation(J.links[i].rotate, pose)); });
  }
  // 눌리는 위치를 가장 많이 치우친 축으로 부름(+x 바깥, +y 위, +z 앞)
  function whereSide(rel) {
    var a = rel.toArray(), n = [0, 1, 2].sort(function (i, j) { return Math.abs(a[j]) - Math.abs(a[i]); })[0];
    return J.seat + ' ' + (J.dirs || [['안쪽', '바깥쪽'], ['아래쪽', '위쪽'], ['뒤쪽', '앞쪽']])[n][a[n] > 0 ? 1 : 0];
  }

  function frame(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); // 첫 프레임은 now < last 일 수 있음
    last = now;
    runDemo(dt);
    for (var c in keys) { if (keyMap[c][0]) move(keyMap[c][0], keyMap[c][1] * 30 * dt); else pullMore(keyMap[c][1] * 0.4 * dt); } // 초당 30도, 힘 40%
    place(st.pose || goal, tug);
    var dir = trac.clone(); if (J.pull.follow && !J.pull.toward) dir.applyQuaternion(mov.quaternion);
    if (st.status !== 'dislocated') trac.set(0, 0, 0);
    var force = trac.length(); dir.normalize();
    if (J.pull.toward && force > 0.02) share = shareOf(dir);
    var axis = pullAxis(share);
    var align = force > 0 ? Math.max(0, dir.dot(axis)) : 0;
    step(st, { force: force, align: align, along: T.MathUtils.clamp(share * 2, 0, 1), sedated: $('sed').checked, noRisk: !riskEl.checked, pose: goal,
      gap: function (q, p) { return boneGap(q, p, tug); } }, J, dt);
    var pose = st.pose, p = st.progress, want = st.status === 'dislocated' ? force * align * J.give * Math.max(0, 1 - p / J.gates[0].at) : 0;
    want = tug + (want - tug) * Math.min(1, dt * 10);
    if (want < tug || boneGap(pose, p, want) > J.jam) tug = want;
    place(pose, tug);
    var stuck = st.block.indexOf('jam:') === 0 && st.block.slice(4); // 막힌 자세의 슬라이더는 실제 각도 근처에 붙잡아 둠
    if (stuck) { goal[stuck] = T.MathUtils.clamp(goal[stuck], pose[stuck] - 3, pose[stuck] + 3); $(stuck).value = goal[stuck]; }

    if (J.lift) {
      var up = 20 * T.MathUtils.smoothstep(Math.max.apply(null, J.lift.map(function (n) { return pose[n]; })), 40, 100) - lift; lift += up;
      mainCam.position.y += up; mainCtl.target.y += up; mainCtl.update();
    }

    if (J.tendon) { (J.tendon.back ? drawBack : drawTendon)(st.tension); $('ten').value = st.tension; $('tenV').textContent = pct(st.tension); }

    if (J.ligament) drawLigaments();

    toMov.copy(mov.matrixWorld).invert();
    var load = Math.min(1, st.load / J.loadFull), done = st.status === 'reduced';
    press(mover, topIds, baseGrid, mov.matrixWorld, load, function (i) { return done && head.has(i) ? GREENED : moverTint(i); });
    var hit = press(base, rimIds, movGrid, toMov, load, function (i) { return socket.has(i) ? CART : baseTint(i); });
    var pressed = hit.x > 0.1;
    if (pressed) ring.position.lerp(hit.at, ring.visible ? 0.2 : 1);
    ring.visible = pressed; ring.scale.setScalar(2.4 + (calm ? 0 : 0.4 * Math.sin(now / 160)));
    var where = (J.where || whereSide)(hit.at.sub(socketC));

    var hp = handle.getWorldPosition(new T.Vector3());
    pull.g.visible = force > 0.02;
    if (pull.g.visible) { pull.set(hp, dir, 3 + force * 14); pull.mat.color.copy(align >= J.alignHint ? forceOk : forceWrong); }
    var u = J.push && pose[J.push.pose] / 100, s = demo && tech().steps[demo.i];
    thumb.g.visible = st.status === 'dislocated' && (J.push ? u > 0.02 : !!s && !!s.push);
    if (thumb.g.visible && J.push) {
      var at = v(J.push.at), to = v(J.push.dir).normalize(), len = 2 + 5 * u;
      if (!J.push.fixed) at.applyMatrix4(mov.matrixWorld);
      thumb.set(J.push.out ? at : at.addScaledVector(to, -len - 2.5), to, len); // 2.5 = 화살촉
    } else if (thumb.g.visible) thumb.set(mov.position.clone().add(v(J.thumbFrom)), v(J.thumbFrom).negate().normalize(), 6);
    if (game && !scored && st.status !== 'dislocated') gameOver();
    var guide = !demo && !game && $('hint').checked && st.status === 'dislocated';
    answer.g.visible = guide;
    answer.set(hp, J.pull.toward ? pullAxis(0.5) : axis, J.pull.guide || 20);
    guideTurns(pose, guide);

    for (var k in pose) $(k + 'V').textContent = Math.round(pose[k]) + (J.poses[k].unit || '°');
    $('force').value = force; $('forceV').textContent = pct(force);
    $('res').value = st.resistance; $('resV').textContent = pct(st.resistance);
    $('prog').value = st.progress; $('progV').textContent = pct(st.progress);
    $('risk').hidden = !!st.warning;
    $('risk').value = st.risk; $('riskV').textContent = st.warning ? '평가 제외' : pct(st.risk);
    $('press').value = hit.x; $('pressV').textContent = pct(hit.x);
    $('msg').textContent = message(force);
    $('gap').textContent = '관절면 어긋남 ' + (mov.position.distanceTo(seat) / META.scale * (J.shrink || 1)).toFixed(1) + ' cm' + (J.sizeNote ? ' · ' + J.sizeNote : '') + (pressed ? ' · 눌리는 곳: ' + where : '');

    zoomCam.layers.set(0); zoomCam.layers.enable($('veil').checked ? GHOST : SOLID);
    // 관절 앞 7cm까지만 그려 팔다리가 관절면을 가리지 않게 함
    if (handView) followHand(false);
    zoomCam.near = Math.max(0.5, zoomCam.position.distanceTo(zoomCtl.target) - (handView ? 16 : 7));
    aim(); view(mainEl, eye, bgMain);
    view(zoomEl, zoomCam, bgZoom);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
