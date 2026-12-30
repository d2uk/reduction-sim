// 고관절 후방 탈구(좌측). 원점: 대퇴골두 중심. 굴곡 90도는 문헌, 나머지 각도·힘은 교육용 근사치.
var JOINT = {
  name: '고관절 후방 탈구 (좌측)',
  poses: {
    flex: { name: '굴곡', min: 0, max: 110, value: 40 },
    ir: { name: '내회전', ends: ['외회전', '내회전'], min: -30, max: 40, value: 15 },
    add: { name: '내전', ends: ['외전', '내전'], side: -1, min: -20, max: 20, value: 8 },
    push: { name: '외측 견인', min: 0, max: 100, value: 0, unit: '%' }
  },
  look: '굴곡·내전·내회전, 다리 단축',
  rotate: [['flex', [-1, 0, 0]], ['add', [0, 0, -1]], ['ir', [0, -1, 0]]],
  pull: { name: '견인', part: '넙다리', dir: [0, -1, 0], follow: true, handle: [0, -39.7, 0], r: 4 },
  posePart: '종아리', roles: { mover: 'pull', limb: 'pose' },
  push: { pose: 'push', at: [3.5, -9, 0], dir: [1, 0, 0], out: true },
  guides: [{ pose: 'flex', name: '굴곡', color: 'guide-lift', point: [0, -32, 0] }, { pose: 'ir', name: '내회전', color: 'guide-er', point: [0, -39.7, -30] }],
  drag: { x: 'ir', xSign: 1, y: 'flex' },
  camera: { pos: [125, 20, 95], target: [0, -12, 12] }, zoomTarget: [0.5, 0, -1.5],
  views: { '외측': [32, 2, -1.5], '후면': [6, 2, -33], '전면': [3, 0, 32] },
  skin: [{ on: 'scene', c: [-9, 4, 0], s: [17, 16, 11] }, { on: 'move', a: [0, -4, 0], b: [0, -38, 0], r: 7 }, { on: 'move', part: 'limb', a: [0, -39.7, 0], b: [0, -39.7, -34], r: 5 }],
  // 골두가 비구 뒤·위 → 후벽 뒤 → 바깥으로 벌어지며 후벽을 넘음 → 비구
  path: [[0, 2.4, 1.8, -4.9], [0.4, 2.5, 0.6, -4.0], [0.65, 3.0, -0.2, -2.6], [0.85, 2.0, -0.7, -0.9], [1, 0, 0, 0]],
  gates: [{ at: 0.4, to: 0.85, need: {
    flex: [['flex', 50, 82]],
    turn: [['ir', 15, 28], ['add', 10, 19], ['push', 0, 60]]
  } }],
  gateMsg: {
    flex: '대퇴골두가 비구 후벽에 걸렸습니다. 고관절을 90도로 굴곡하고 넙다리 축 방향(누운 환자의 천장 쪽)으로 견인하세요.',
    turn: '대퇴골두가 비구 후벽에 걸렸습니다. 견인을 유지하며 부드럽게 내회전·내전하거나 넙다리 근위부를 바깥쪽으로 당기세요.'
  },
  seat: '비구', baseResistance: 0.65, give: 1,
  text: { start: '고관절과 무릎을 90도로 굽힌 자세를 만들고 넙다리 축 방향으로 견인하세요. 무릎은 90도로 고정돼 있습니다.', moving: '대퇴골두가 내려오고 있습니다. 견인을 유지하며 굴곡 90도를 맞추세요.' },
  demoSed: true, // 이 술기들은 진정·진통 후 하는 것이 전제
  techniques: [
    { name: 'Allis', steps: [
      { sec: 5, flex: 90, ir: 10, add: 10, push: 0, force: 0.1, text: '앙와위. 조수가 양쪽 장골극을 눌러 골반 고정. 고관절·무릎을 90도 굴곡' },
      { sec: 4, flex: 90, ir: 10, add: 10, push: 0, force: 0.6, text: '경골 근위부를 두 손으로 잡고 천장 쪽으로 견인. 힘은 서서히 올림' },
      { sec: 3, flex: 90, ir: 30, add: 10, push: 0, force: 0.65, text: '견인을 유지하며 부드럽게 내회전' },
      { sec: 3, flex: 90, ir: -10, add: 12, push: 40, force: 0.65, text: '이어서 외회전. 안 되면 둘째 조수가 넙다리 근위부를 바깥쪽으로 견인' },
      { sec: 7, flex: 90, ir: 20, add: 20, push: 70, force: 0.65, text: '최대한 내전하며 골두를 비구로 유도' },
      { sec: 5, flex: 10, ir: 0, add: -10, push: 0, force: 0, text: '다리를 펴고 외전 상태로 유지. 신경혈관과 영상 확인' }] },
    { name: 'Captain Morgan', steps: [
      { sec: 5, flex: 90, ir: 10, add: 10, push: 0, force: 0.1, text: '골반을 고정. 술자의 발을 침대에 올리고 환자 무릎을 술자 무릎 위에 걸침' },
      { sec: 5, flex: 90, ir: 10, add: 10, push: 0, force: 0.65, text: '술자의 뒤꿈치를 들어 올리며 환자 발목을 눌러 위쪽으로 견인' },
      { sec: 9, flex: 90, ir: 30, add: 15, push: 0, force: 0.65, text: '견인을 유지하며 부드럽게 회전' },
      { sec: 5, flex: 10, ir: 0, add: -10, push: 0, force: 0, text: '다리를 펴고 외전 상태로 유지. 신경혈관과 영상 확인' }] }
  ],
  sources: [['MSD Manual, 고관절 후방 탈구 정복', 'https://www.msdmanuals.com/professional/injuries-poisoning/how-to-reduce-dislocations-and-subluxations/how-to-reduce-a-posterior-hip-dislocation']]
};
if (typeof module !== 'undefined') module.exports = JOINT;
