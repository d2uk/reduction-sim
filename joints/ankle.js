// 발목 후방 탈구(좌측). 원점: 거골 활차의 회전 중심. 순서는 문헌, 각도·힘은 교육용 근사치(문헌에 각도가 없음).
var JOINT = {
  name: '발목 후방 탈구 (좌측)',
  poses: {
    pf: { name: '족저굴곡', ends: ['족배굴곡', '족저굴곡'], min: -20, max: 45, value: 5 },
    push: { name: '발목 앞 누르기', min: 0, max: 100, value: 0, unit: '%' },
    knee: { name: '무릎 굴곡', min: 0, max: 90, value: 0 }
  },
  rotate: [['pf', [0.951, 0, -0.31]]],
  hinge: { pose: 'pf', at: [1.01, 0.82, 2.1] }, // 빠진 동안 경골 뒤 가장자리에 맞닿는 거골 앞쪽(뼈 모델에서 5도일 때 가장 가까운 점)
  links: [{ mesh: 'swing', pivot: [0.46, 36.8, -0.95], rotate: [['knee', [-1, 0, 0]]] }],
  pull: { name: '견인', part: '뒤꿈치', dir: [0, -1, 0], follow: false, handle: [1.2, -2.9, -3], r: 3 },
  posePart: '앞발', roles: { mover: 'pull', limb: 'pose' },
  push: { pose: 'push', at: [0, 6, 2.6], dir: [0, 0, -1], fixed: true },
  guides: [{ pose: 'pf', name: '족저·족배굴곡', color: 'guide-lift', point: [2, -3, 11] }],
  drag: { y: 'pf', ySign: -1, x: 'push' },
  camera: { pos: [104, 22, 56], target: [0, 15, 0] }, zoomTarget: [0, 0, -1.2],
  views: { '외측': [28, 1, -1.2], '내측': [-28, 1, -1.2], '전면': [0, 2, 27] },
  skin: [{ on: 'scene', a: [0, 34, -1], b: [0, 4, -1], r: 4.8 }, { on: 'move', part: 'limb', a: [1, -2, -2], b: [2, -3.5, 13], r: 3.6 }],
  // 거골이 경골 뒤·위 → 원위로 벌어짐 → 천장 아래로 앞으로 이동 → 격자 안
  path: [[0, 0, 0.6, -3.7], [0.2, 0, 0.1, -3.2], [0.5, 0, -0.95, -2.6], [0.75, 0, -1.1, -1.2], [1, 0, 0, 0]],
  gates: [
    { at: 0.2, to: 0.5, need: { pf: [['pf', 3, 15]] } },
    { at: 0.6, to: 0.9, need: { push: [['push', 0, 50]], df: [['pf', 14, 0]] } }],
  gateMsg: {
    pf: '거골이 경골 뒤 가장자리에 걸렸습니다. 발을 살짝 족저굴곡하고 뒤꿈치를 원위로 견인하세요.',
    push: '거골이 충분히 내려왔습니다. 견인을 유지한 채 발목 앞(경골)을 뒤로 누르세요.',
    df: '견인을 유지한 채 발을 족배굴곡해 거골을 앞으로 옮기세요.'
  },
  // 비복근·가자미근(대퇴골 뒤·종아리) → 아킬레스건 → 종골. 비복근은 무릎과 발목을 함께 지나 무릎을 굽히면 느슨해지고 발등 쪽으로 굽히면 팽팽함. 장력 값은 근사치. top 은 거골 좌표
  tendon: {
    name: '종아리 장력', back: true, origin: [0.5, 39, -2.6], originLink: 0, via: [[1.0, 32, -4.2], [1.2, 24, -4.0], [1.1, 14, -3.4], [1.1, 6, -3.8]], top: [1.0, -2.4, -5.1],
    belly: { from: 0.42, to: 0.62, w: 2.7, d: 1.5 },
    tight: { pose: 'pf', from: 20, to: -20 }, ease: { pose: 'knee', from: 0, to: 45, cut: 0.5 }, base: 0.45, sedated: 0.6, seated: 0.4, pull: 0.2
  },
  relax: { pose: 'knee', from: 0, to: 45, cut: 0.4 }, // 무릎을 굽히면 비복근이 풀림
  seat: '경골 천장', give: 0.5,
  text: { start: '무릎을 살짝 굽혀 종아리 근육을 풀고, 발을 가볍게 족저굴곡한 채 뒤꿈치를 원위로 견인하세요.', moving: '거골이 내려오고 있습니다. 견인을 유지하세요.' },
  demoSed: true, // 이 술기들은 진정·진통 후 하는 것이 전제
  techniques: [
    { name: '축 견인 후 족배굴곡', steps: [
      { sec: 3, pf: 5, push: 0, knee: 35, force: 0.1, text: '앙와위. 무릎을 살짝 굽히고 조수가 종아리를 잡아 반대로 견인' },
      { sec: 4, pf: 20, push: 0, knee: 35, force: 0.6, text: '뒤꿈치와 앞발을 잡고 살짝 족저굴곡하며 뒤꿈치를 원위로 견인' },
      { sec: 3, pf: 20, push: 60, knee: 35, force: 0.6, text: '견인을 유지하고 발목 앞쪽에 뒤로 미는 힘을 더함' },
      { sec: 6, pf: -5, push: 70, knee: 35, force: 0.6, text: '발을 족배굴곡해 거골을 격자 안으로 옮김' },
      { sec: 3, pf: 0, push: 0, knee: 20, force: 0, text: '발목 90도에서 장하지 후방 부목. 신경혈관과 영상 확인' }] }
  ],
  sources: [['MSD Manual, 발목 탈구 정복', 'https://www.msdmanuals.com/professional/injuries-poisoning/how-to-reduce-dislocations-and-subluxations/how-to-reduce-an-ankle-dislocation']]
};
if (typeof module !== 'undefined') module.exports = JOINT;
