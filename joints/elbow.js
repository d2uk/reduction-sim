// 팔꿈치 후방 탈구(좌측). 원점: 활차 중심. 순서는 문헌, 각도·힘은 교육용 근사치(문헌에 각도가 없음).
var JOINT = {
  name: '팔꿈치 후방 탈구 (좌측)',
  poses: {
    flex: { name: '굴곡', min: 0, max: 130, value: 45 },
    push: { name: '주두 밀기', min: 0, max: 100, value: 0, unit: '%' }
  },
  look: '45도 굴곡, 전완 단축, 주두 돌출',
  rotate: [['flex', [-0.984, -0.176, 0], 13.3]],
  // toward: 상완골 축. 굽힐수록 전완 축 견인은 앞으로만 당기므로, 구상돌기를 빼려면 상완골에서 멀어지는 쪽으로도 당겨야 함.
  pull: { name: '견인', part: '전완 근위부', dir: [0.214, -0.958, 0.193], follow: true, toward: [0, -1, 0], handle: [1.7, -8, 1.8], r: 2.8 },
  hinge: { pose: 'flex', at: [2.4, -0.9, 1.3] }, // 탈구 상태에서 상완골 소두 뒤에 맞닿는 요골두 앞쪽(뼈 모델에서 45도일 때 가장 가까운 점). 정복될수록 활차 중심으로 옮겨 감
  posePart: '전완', roles: { mover: 'pose', limb: 'pull' },
  // 주두 끝을 상완골 축 원위로 밂. 앞으로 기울이면 굽혔을 때 전완 축 견인과 같은 방향이 되어 보조가 안 됨
  push: { pose: 'push', at: [0.95, 0.9, -2], dir: [0, -1, 0], along: true },
  guides: [{ pose: 'flex', name: '굴곡', color: 'guide-lift', point: [4, -18, 3.6] }],
  drag: { y: 'flex', x: 'push' },
  camera: { pos: [88, 0, 48], target: [0, -2, 4] }, zoomTarget: [0, -0.3, -0.8],
  views: { '외측': [26, 0, -0.8], '전면': [0, 0, 25], '후면': [0, 1, -26] },
  skin: [{ on: 'scene', a: [-4, 26, 0], b: [0, 2, 0], r: 4.4 }, { on: 'move', part: 'mover', a: [0, -2, 0], b: [5.1, -22, 4.4], r: 3.6 }],
  // 척골이 상완골 뒤·위로 밀림 → 원위로 당겨져 구상돌기가 활차 뒤를 벗어남 → 활차 아래를 지나 정복
  path: [[0, 0, 0.1, -3.3], [0.4, 0, -0.75, -2.6], [0.6, 0, -1.25, -1.9], [0.8, 0, -1.1, -1.0], [1, 0, 0, 0]],
  shift: [0, -0.8, 0], // 75도에서 구상돌기가 활차를 넘으려면 원위로 0.8cm 가 더 필요함(뼈 모델로 잰 값)
  gates: [{ at: 0.4, to: 0.8, need: {
    bend: [['flex', 15, 30]],
    deep: [['flex', 90, 65], ['along', 30, 80]],
    push: [['push', 0, 50], ['along', 50, 90], ['force', 50, 68]]
  } }],
  gateMsg: {
    bend: '팔꿈치를 편 채로는 삼두근이 주두를 위로 잡아당깁니다. 30~60도로 살짝 굽혀 삼두근을 느슨하게 하세요.',
    deep: '너무 굽혀 삼두근이 팽팽해지고 구상돌기가 활차 뒤에 걸렸습니다. 이 각도에서 전완 축 견인은 앞으로만 당깁니다. 전완을 통째로 상완골 축을 따라 몸에서 멀어지게 당기거나, 주두를 같은 방향으로 밀거나, 굴곡을 65도 아래로 줄이고 견인하세요.',
    push: '구상돌기가 활차 뒤에 걸렸습니다. 전완을 통째로 상완골 축을 따라 몸에서 멀어지게 당기거나, 주두를 엄지로 같은 방향으로 밀거나, 견인을 70% 가까이 유지하세요.'
  },
  jamMsg: { flex: '구상돌기가 활차 뒤에 걸려 더 굽혀지지 않습니다. 억지로 굽히면 구상돌기가 부러질 수 있습니다. 굴곡을 30~45도로 되돌리고 전완을 상완골 축을 따라 몸에서 멀어지게 당겨 먼저 빼내세요.' },
  // 삼두근(위팔 뒤) → 주두. 살짝 굽히면 느슨하고(MSD), 펴거나 많이 굽히면 팽팽함. 장력 값은 근사치. top 은 척골 좌표
  tendon: {
    name: '삼두근 장력', back: true, origin: [-2.4, 25, -1.2], via: [[-0.9, 17, -2.2], [0.1, 9, -2.5], [0.6, 4.5, -2.5]], top: [0.95, 0.9, -1.8],
    belly: { from: 0.6, to: 0.78, w: 1.7, d: 0.9 }, // 근육이 힘줄로 바뀌는 구간(위에서 0..1), 가운데 반폭·반두께(cm)
    tight: [{ pose: 'flex', from: 30, to: 5 }, { pose: 'flex', from: 60, to: 115 }], base: 0.35, sedated: 0.5, seated: 0.3, pull: 0.3
  },
  seat: '활차',
  text: { start: '전완 축과 상완골 축 사이 방향으로, 전완을 상완골에서 떼어 내듯 꾸준히 견인하세요. 살짝 굽혀 삼두근을 느슨하게 하고 주두를 밀면 더 쉽습니다.', moving: '전완이 길어지고 있습니다. 견인을 유지하세요.' },
  demoSed: true, // 이 술기들은 진정·진통 후 하는 것이 전제
  techniques: [
    { name: '앙와위 견인', steps: [
      { sec: 3, flex: 30, push: 0, force: 0.1, text: '조수가 위팔을 두 손으로 고정. 손목을 회외 상태로 잡음' },
      { sec: 4, flex: 45, push: 0, force: 0.7, text: '전완 축 방향으로 꾸준히 견인. 살짝 굴곡해 삼두근 이완' },
      { sec: 8, flex: 45, push: 0, force: 0.7, text: '전완이 길어지고 덜컥할 때까지 유지(최대 10분)' },
      { sec: 4, flex: 90, push: 0, force: 0, text: '신경혈관 재확인 후 90도 굴곡에서 후방 장상지 부목' }] },
    { name: '복와위 견인 + 주두 밀기', steps: [
      { sec: 3, flex: 50, push: 0, force: 0.1, text: '엎드려 전완을 침대 밖으로 늘어뜨림' },
      { sec: 4, flex: 50, push: 20, force: 0.5, text: '굴곡을 유지하며 전완을 아래로 견인' },
      { sec: 8, flex: 60, push: 80, force: 0.5, text: '조수가 위팔을 감싸 잡고 엄지로 주두를 몸에서 멀어지는 쪽(상완골 축)으로 밀어 냄' },
      { sec: 4, flex: 90, push: 0, force: 0, text: '신경혈관 재확인 후 90도 굴곡에서 후방 장상지 부목' }] },
    { name: '상완골 축 견인 + 굴곡', steps: [
      { sec: 3, flex: 45, push: 0, force: 0.1, text: '앙와위. 조수가 위팔을 고정. 한 손은 손목, 다른 손은 전완 근위부를 잡음' },
      { sec: 4, flex: 45, push: 0, share: 1, force: 0.5, text: '전완을 통째로 상완골 축을 따라 몸에서 멀어지게 견인' },
      { sec: 4, flex: 75, push: 0, share: 1, force: 0.5, text: '구상돌기가 활차 아래로 빠지도록 상완골 축 견인을 유지하며 천천히 굴곡' },
      { sec: 6, flex: 75, push: 0, share: 1, force: 0.5, text: '견인을 유지하며 덜컥할 때까지 굴곡' },
      { sec: 4, flex: 90, push: 0, force: 0, text: '신경혈관 재확인 후 90도 굴곡에서 후방 장상지 부목' }] }
  ],
  sources: [['MSD Manual, 팔꿈치 후방 탈구 정복', 'https://www.msdmanuals.com/professional/injuries-poisoning/how-to-reduce-dislocations-and-subluxations/how-to-reduce-a-posterior-elbow-dislocation'], ['구상돌기를 활차에서 떼어 내는 술기: Kumar 1999(초록)', 'https://pubmed.ncbi.nlm.nih.gov/9892129/'], ['구상돌기가 활차에 걸려 정복이 안 된 증례 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10426589/']]
};
if (typeof module !== 'undefined') module.exports = JOINT;
