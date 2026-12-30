// 중지 PIP 배측 탈구(좌측). 실제의 4배로 표시. 원점: 근위지골두 중심, +y 근위, +z 손바닥 쪽.
// 과신전 후 손바닥 쪽으로 밀기, 견인 금지는 문헌. 각도·힘은 교육용 근사치(문헌에 각도가 없음).
var JOINT = {
  name: '손가락 PIP 배측 탈구 (좌측 중지)',
  poses: {
    flex: { name: '굴곡(-는 과신전)', ends: ['과신전', '굴곡'], min: -70, max: 90, value: -20 },
    axial: { name: '종축 견인', min: 0, max: 100, value: 0, unit: '%' }
  },
  rotate: [['flex', [-1, 0, 0], 9.1]],
  hinge: { pose: 'flex', at: [0.13, -0.95, 1.55] }, // 빠진 동안 근위지골 등쪽에 맞닿는 기저부 손바닥쪽 모서리(뼈 모델에서 -20도일 때 가장 가까운 점)
  pull: { name: '밀기', part: '중위지골 기저부', dir: [0, -0.86, 0.51], follow: false, handle: [0, -2.2, -1.8], r: 1.9 },
  posePart: '손가락 끝', roles: { mover: 'pose', limb: 'pose' },
  guides: [{ pose: 'flex', name: '과신전·굴곡', color: 'guide-lift', point: [0, -14, 2] }],
  drag: { y: 'flex' },
  camera: { pos: [88, 6, 4], target: [0, -1, -1] }, zoomTarget: [0, 0, -0.8],
  views: { '측면': [27, 0, -0.8], '배측': [0, 0, -28], '손바닥': [0, 0, 27] },
  skin: [{ on: 'scene', a: [0, 15, 0], b: [0, 1, 0], r: 3.6 }, { on: 'move', part: 'limb', a: [0, -2, 0], b: [0, -18, 4], r: 3 }],
  // 기저부가 골두 등쪽·근위 → 골두 위를 미끄러짐 → 원위로 넘어감 → 정복
  path: [[0, 0, 2.4, -3.3], [0.25, 0, 1.4, -2.4], [0.5, 0, 0.4, -1.6], [0.7, 0, -0.6, -0.9], [1, 0, 0, 0]],
  gates: [
    { at: 0.25, to: 0.7, need: { ext: [['flex', -22, -50]] } },
    { at: 0.78, to: 1, need: { flex: [['flex', -40, -5]] } }],
  gateMsg: {
    ext: '중위지골 기저부가 근위지골두 등쪽에 걸렸습니다. 먼저 과신전해 변형을 키우세요.',
    flex: '기저부가 골두 끝을 넘었습니다. 계속 밀면서 굴곡하세요.'
  },
  trap: { pose: 'axial', limit: 25, risk: 0.08 },
  trapMsg: '종축으로 당기면 장측판이 관절에 끼어 정복이 안 될 수 있습니다. 견인을 풀고 과신전한 뒤 기저부를 미세요.',
  sedLabel: '손가락 신경차단(근육 저항이 줄어듦)', sedNames: ['마취 안 함', '마취함'],
  seat: '근위지골두', dirs: [['척측', '요측'], ['원위', '근위'], ['등쪽', '손바닥 쪽']], baseResistance: 0.35, give: 0,
  text: { start: '손가락을 과신전해 변형을 키운 뒤, 중위지골 기저부를 원위·손바닥 쪽으로 미세요. 길이 방향으로 당기지 마세요.', moving: '기저부가 골두 위를 미끄러지고 있습니다. 계속 미세요.' },
  dirMsg: '미는 방향이 어긋났습니다. 기저부를 원위·손바닥 쪽(초록 화살표)으로 미세요.',
  demoSed: true, // 이 술기들은 진정·진통 후 하는 것이 전제
  techniques: [
    { name: '과신전 후 밀기', steps: [
      { sec: 4, flex: -55, axial: 0, force: 0.05, text: '신경차단 후 중위지골을 부드럽게 과신전해 변형을 키움. 견인하지 않음' },
      { sec: 3, flex: -55, axial: 0, force: 0.4, text: '과신전을 유지하고 중위지골 기저부를 원위·손바닥 쪽으로 밀기 시작' },
      { sec: 6, flex: -55, axial: 0, force: 0.4, text: '기저부가 골두 끝을 넘을 때까지 계속 밀기' },
      { sec: 5, flex: 20, axial: 0, force: 0.4, text: '계속 밀면서 굴곡해 정복' },
      { sec: 3, flex: 5, axial: 0, force: 0, text: '능동 굴곡·신전과 측부인대 확인. 배측 부목 고정, 영상 확인' }] }
  ],
  sources: [
    ['AO Surgery Reference, PIP 탈구', 'https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/hand-middle-phalanges/dislocation-of-pip-joint/splintage'],
    ['Handipedia (Yale), PIP 탈구', 'https://handipedia.yale.edu/proximal-interphalangeal-joint-dislocation']]
};
if (typeof module !== 'undefined') module.exports = JOINT;
