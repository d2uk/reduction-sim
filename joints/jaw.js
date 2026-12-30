// 턱관절 전방 탈구(양측). 원점: 정복된 왼쪽 하악과두 중심. 순서는 문헌, 각도·힘은 교육용 근사치(문헌에 수치가 없음).
var JOINT = {
  name: '턱관절 전방 탈구 (양측)',
  poses: {
    open: { name: '입 벌림', ends: ['다물기', '벌리기'], min: 0, max: 40, value: 30 },
    back: { name: '뒤로 밀기', min: 0, max: 100, value: 0, unit: '%' }
  },
  rotate: [['open', [1, 0, 0]]],
  pull: { name: '아래로 누르기', force: '누르는 힘', part: '어금니 옆 턱뼈', dir: [0, -1, 0], follow: false, handle: [-1, -7, 6], r: 1.8 },
  posePart: '턱', roles: { mover: 'pose', limb: 'pose' },
  push: { pose: 'back', at: [-7.9, -10.5, 15.5], dir: [0, 0, -1] },
  guides: [{ pose: 'open', name: '턱 끝 올리기', color: 'guide-lift', point: [-7.9, -11, 15.5] }],
  drag: { x: 'back', y: 'open', ySign: -1 },
  camera: { pos: [78, 4, 74], target: [-7, 0, 5] }, zoomTarget: [0, -0.5, 1.6],
  bareZoom: true,
  views: { '외측': [22, -4, 1.6], '앞외측': [15, -6, 16], '내측': [-21, -5, 1.6] },
  skin: [{ on: 'scene', c: [-8, 9, 1], s: [15.5, 17, 19.5] }, { on: 'scene', a: [-8, -4, -2], b: [-8, -16, -4], r: 9.5 }],
  // 관절융기 앞 → 융기 앞 비탈에 걸림 → 융기 아래로 내려와 넘음 → 관절와
  path: [[0, 0, 0.5, 3.3], [0.45, 0, 0.1, 2.1], [0.7, 0, -0.7, 1.1], [0.88, 0, -0.4, 0.4], [1, 0, 0, 0]],
  lock: { pose: 'open', min: 20, until: 0.4 }, // 융기 앞에 빠져 있는 동안 입이 다물어지지 않음
  gates: [{ at: 0.45, to: 0.85, need: {
    down: [['force', 15, 40]],
    chin: [['open', 29, 21], ['force', 45, 75]],
    back: [['back', 10, 60]]
  } }],
  gateMsg: {
    down: '하악과두가 관절융기에 걸렸습니다. 어금니 쪽 턱뼈를 아래로 더 누르세요.',
    chin: '하악과두가 관절융기에 걸렸습니다. 아래로 누르는 힘을 유지하며 턱 끝을 위로 올리세요.',
    back: '하악과두가 관절융기 앞에 걸렸습니다. 아래로 누르는 힘을 유지한 채 턱을 뒤로 미세요.'
  },
  jamMsg: { open: '하악과두가 관절융기 앞에 걸려 입이 더 다물어지지 않습니다. 먼저 어금니 쪽을 아래로 누르세요.' },
  relax: { pose: 'open', from: 30, to: 20, cut: 0.25 }, // 턱 끝을 올리면 과두가 더 잘 내려옴
  seat: '관절융기', baseResistance: 0.45, give: 0.4,
  text: { start: '주황 공을 아래로 끌어 어금니 쪽 턱뼈를 누르세요. 이어서 턱 끝을 올리고 뒤로 밉니다.', moving: '하악과두가 내려오고 있습니다. 누르는 힘을 유지하며 턱 끝을 올리고 뒤로 미세요.' },
  dirMsg: '누르는 방향이 어긋났습니다. 똑바로 아래로 누르세요.',
  techniques: [
    { name: '구강 내 정복 (아래로, 이어서 뒤로)', steps: [
      { sec: 3, open: 30, back: 0, force: 0.05, text: '앉히고 머리를 받침. 엄지는 어금니 바깥 턱뼈 능선에, 나머지 손가락은 턱 아래에 댐' },
      { sec: 4, open: 30, back: 0, force: 0.55, text: '엄지로 턱 뒤쪽을 아래로 꾸준히 누름' },
      { sec: 3, open: 21, back: 0, force: 0.6, text: '누르는 힘을 유지하면서 턱 끝을 위로 올림' },
      { sec: 7, open: 18, back: 80, force: 0.6, text: '계속 누른 채 턱을 뒤로 밀어 넣음. 들어갈 때 입이 갑자기 다물리므로 손가락 조심' },
      { sec: 4, open: 0, back: 0, force: 0, text: '입을 다문 상태로 유지. 크게 벌리지 않게 하고 부드러운 음식 권고' }] },
    { name: '손목 회전법 (Wrist pivot)', steps: [
      { sec: 3, open: 30, back: 0, force: 0.05, text: '엄지는 턱 끝 아래에, 나머지 손가락은 양쪽 아래 어금니 위에 댐' },
      { sec: 4, open: 26, back: 0, force: 0.5, text: '엄지는 위로, 손가락은 아래로 힘을 줌. 골절을 막으려면 양쪽에 똑같이 줌' },
      { sec: 10, open: 18, back: 75, force: 0.6, text: '힘을 유지한 채 손목을 돌려 과두를 아래로 내리고 뒤로 넘김' },
      { sec: 4, open: 0, back: 0, force: 0, text: '입을 다문 상태로 유지. 크게 벌리지 않게 하고 부드러운 음식 권고' }] }
  ],
  sources: [
    ['MSD Manual, 하악 탈구 정복', 'https://www.msdmanuals.com/professional/dental-disorders/how-to-do-dental-procedures/how-to-reduce-a-mandibular-dislocation'],
    ['Lum & Poh 2017, 손목 회전법 증례', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5965220/'],
    ['REBEL EM, 턱관절 탈구', 'https://rebelem.com/rebel-core-cast-133-0-tmj-dislocation/']]
};
if (typeof module !== 'undefined') module.exports = JOINT;
