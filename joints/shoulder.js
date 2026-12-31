// 전방 어깨 탈구(좌측). 수치는 교육용 상대값이며 검증된 생체역학 값이 아님. 임상 감각에 맞게 조정할 것.
var JOINT = {
  name: '전방 어깨 탈구 (좌측)',
  poses: { // 자세 슬라이더(도)
    abd: { name: '외전', ends: ['내전', '외전'], side: 1, min: 0, max: 150, value: 20 },
    flex: { name: '굴곡', min: 0, max: 90, value: 0 },
    er: { name: '외회전', ends: ['내회전', '외회전'], min: -60, max: 90, value: 20 }
  },
  look: '약간 외전·외회전, 견봉이 도드라짐', // 각도는 근사치
  rotate: [['abd', [0, 0, 1]], ['flex', [-1, 0, 0]], ['er', [0, 1, 0]]], // 빠진 뼈의 회전: [자세, 축, 원본 각도]
  pull: { name: '견인', part: '위팔', dir: [0, -1, 0], follow: true, handle: [0, -27.8, 0], r: 2.6 },
  posePart: '전완', roles: { mover: 'pull', limb: 'pose' },
  guides: [{ pose: 'er', name: '외회전', color: 'guide-er', point: [0, -27.8, 24] }, { pose: 'flex', name: '굴곡', color: 'guide-lift', point: [0, -22, 0] }],
  thumbFrom: [-6.2, -4.3, 6.7], // Milch 에서 골두를 미는 엄지 위치(골두 기준)
  camera: { pos: [62, 0, 98], target: [-6, -10, 2] }, lift: ['abd', 'flex'], zoomTarget: [-0.8, -0.3, 0.8],
  skin: [{ on: 'scene', c: [-18, -9.5, 2.5], s: [18.8, 28.8, 13.5] }, { on: 'move', a: [0, -2, 0], b: [0, -26, 0], r: 4.6 }, { on: 'move', part: 'limb', a: [0, -27.8, 0], b: [0, -27.8, 24], r: 3.6 }],
  where: function (rel) { return rel.length() > 2.6 ? '오구돌기 쪽' : '관절와 ' + (rel.z > 0 ? '앞' : '뒤') + (rel.y > 0 ? '위' : '아래'); },
  text: {
    start: '위팔을 잡고 초록 화살표 방향으로 당기면서 외회전과 굴곡을 함께 주세요. 견인 없이 외회전만 80도까지 천천히 줘도 됩니다.',
    moving: '골두가 관절와 쪽으로 움직이고 있습니다. 견인하면서 외회전과 굴곡을 함께 주세요.'
  },
  sources: [
    ['MSD Manual, 어깨 정복술 개요', 'https://www.msdmanuals.com/professional/injuries-poisoning/how-to-reduce-dislocations-and-subluxations/overview-of-shoulder-dislocation-reduction-techniques'],
    ['MSD Manual, 외회전법과 Milch', 'https://www.msdmanuals.com/professional/injuries-poisoning/how-to-reduce-dislocations-and-subluxations/how-to-reduce-anterior-shoulder-dislocations-using-external-rotation-hennepin-technique']],
  drag: { x: 'er', y: 'flex' }, // 전완 끌기·두 번째 손가락: 좌우, 상하
  // 술기 시범. sec 동안 그 자세까지 움직임. force 는 팔 축 방향 견인력, push 는 골두를 밀어 주는 화살표(표시만).
  techniques: [
    { name: '견인 + 외회전 + 굴곡 동시에', steps: [
      { sec: 4, abd: 20, flex: 0, er: 20, force: 0.4, text: '팔꿈치를 90도 굽혀 잡고 팔 축 방향으로 천천히 견인' },
      { sec: 5, abd: 10, flex: 40, er: 50, force: 0.6, text: '견인을 유지하면서 외회전과 굴곡을 함께 진행' },
      { sec: 8, abd: 10, flex: 45, er: 60, force: 0.6, text: '골두가 가장자리를 넘을 때까지 유지' },
      { sec: 4, abd: 0, flex: 10, er: -50, force: 0, text: '내회전해 팔을 몸통 앞에 고정' }] },
    { name: '외회전법 (External rotation)', steps: [
      { sec: 2, abd: 0, flex: 0, er: 0, force: 0, text: '팔을 몸통에 붙이고 팔꿈치를 90도 굽힘. 견인하지 않음' },
      { sec: 8, abd: 0, flex: 0, er: 85, force: 0, text: '손목을 잡고 천천히 외회전. 아파하면 멈추고 기다림' },
      { sec: 12, abd: 0, flex: 0, er: 85, force: 0, text: '외회전을 유지하면 골두가 저절로 들어감' },
      { sec: 5, abd: 0, flex: 10, er: -50, force: 0, text: '내회전해 팔을 몸통 앞에 고정' }] },
    { name: 'Milch', steps: [
      { sec: 5, abd: 90, flex: 10, er: 30, force: 0.05, text: '팔을 천천히 외전하면서 외회전 시작' },
      { sec: 4, abd: 130, flex: 20, er: 90, force: 0.15, push: true, text: '머리 위까지 외전·외회전. 엄지로 골두를 받침' },
      { sec: 10, abd: 130, flex: 20, er: 90, force: 0.3, push: true, text: '가볍게 견인하면서 엄지로 골두를 관절와 쪽으로 밀기' },
      { sec: 7, abd: 0, flex: 10, er: -50, force: 0, text: '정복되면 팔을 내리고 내회전해 고정' }] },
    { name: 'Spaso', steps: [
      { sec: 5, abd: 10, flex: 90, er: 0, force: 0.2, text: '누운 자세에서 팔을 천장 쪽으로 90도 굴곡' },
      { sec: 3, abd: 10, flex: 90, er: 0, force: 0.65, text: '팔 축 방향(천장 쪽)으로 천천히 견인' },
      { sec: 4, abd: 10, flex: 85, er: 50, force: 0.65, text: '견인을 유지하면서 외회전' },
      { sec: 10, abd: 10, flex: 85, er: 50, force: 0.65, text: '골두가 들어갈 때까지 견인과 외회전 유지' },
      { sec: 5, abd: 0, flex: 10, er: -50, force: 0, text: '팔을 내리고 내회전해 고정' }] },
    { name: 'Kocher (비권장)', warning: '골절 등 합병증 위험이 높아 시행하지 않습니다. 동작 비교용이며 위험 점수는 제공하지 않습니다.', steps: [
      { sec: 2, abd: 0, flex: 0, er: 0, force: 0, text: '팔을 몸통에 붙이고 팔꿈치를 90도 굽힘' },
      { sec: 7, abd: 0, flex: 0, er: 75, force: 0, text: '저항이 느껴질 때까지 천천히 외회전' },
      { sec: 12, abd: 0, flex: 40, er: 80, force: 0, text: '외회전을 유지한 채 팔꿈치를 앞쪽·안쪽으로 들어 올림' },
      { sec: 5, abd: 0, flex: 20, er: -50, force: 0, text: '손이 반대쪽 어깨로 가도록 내회전. 무리하면 상완골 골절 위험' }] }
  ],
  views: { '전면': [3, 1, 24], '측면': [24, 0, 1], '액와면': [-0.8, -24, 5] }, // 확대 화면 카메라 위치
  // 골두 중심 경로([진행도, x, y, z], cm, 정복 위치 기준. +x 외측, +y 위, +z 앞): 탈구 → 관절와 앞 가장자리에 걸림 → 정복
  path: [[0, -2.6, -1.8, 2.8], [0.45, -0.87, -0.87, 1.75], [1, 0, 0, 0]],
  // 걸림 지점을 넘는 데 필요한 자세(도): [자세, 열리기 시작, 다 열림]. 한 줄에 여럿이면 그중 하나만 되어도 됨.
  // 견인 + 외회전 40 + 굴곡 30, 또는 팔꿈치를 굽힌 채 외회전만 80.
  gates: [{ at: 0.45, to: 1, need: {
    er: [['er', 0, 40]],
    lift: [['flex', 0, 30], ['abd', 0, 30], ['er', 45, 80]]
  } }],
  assist: { pose: 'er', from: 30, to: 80, force: 0.8 }, // 외회전이 깊어지면 견인 없이도 골두를 밀어 주는 힘
  gateMsg: {
    er: '골두가 관절와 앞 가장자리에 걸렸습니다. 견인을 유지하면서 외회전을 주세요.',
    lift: '골두가 관절와 앞 가장자리에 걸렸습니다. 굴곡을 주거나 외회전을 80도까지 더 주세요.'
  },
  give: 1.5
};
if (typeof module !== 'undefined') module.exports = JOINT;
