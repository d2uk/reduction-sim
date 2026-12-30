// 어깨 후방 탈구(좌측). 뼈 모델은 어깨 전방과 같음. 순서는 문헌, 각도·힘은 교육용 근사치(문헌에 각도가 없음).
var JOINT = {
  name: '어깨 후방 탈구 (좌측)',
  poses: {
    abd: { name: '외전', ends: ['내전', '외전'], min: 0, max: 120, value: 5 },
    er: { name: '외회전(-는 내회전)', ends: ['내회전', '외회전'], min: -80, max: 60, value: -50 },
    push: { name: '골두 앞으로 밀기', min: 0, max: 100, value: 0, unit: '%' }
  },
  look: '내전·내회전, 수동 외회전 불가',
  rotate: [['abd', [0, 0, 1]], ['er', [0, 1, 0]]],
  pull: { name: '견인', part: '위팔', dir: [0, -1, 0], follow: true, handle: [0, -27.8, 0], r: 2.6 },
  posePart: '전완', roles: { mover: 'pull', limb: 'pose' },
  push: { pose: 'push', at: [-0.5, 0, -5], dir: [0, 0, 1], fixed: true },
  guides: [{ pose: 'abd', name: '외전', color: 'guide-lift', point: [0, -22, 0] }, { pose: 'er', name: '회전', color: 'guide-er', point: [0, -27.8, 24] }],
  camera: { pos: [42, 10, 108], target: [-6, -10, 0] }, lift: ['abd'], zoomTarget: [-0.8, -0.3, -0.8],
  skin: [{ on: 'scene', c: [-18, -9.5, 2.5], s: [18.8, 28.8, 13.5] }, { on: 'move', a: [0, -2, 0], b: [0, -26, 0], r: 4.6 }, { on: 'move', part: 'limb', a: [0, -27.8, 0], b: [0, -27.8, 24], r: 3.6 }],
  seat: '관절와',
  drag: { x: 'er', y: 'abd' },
  views: { '측면': [24, 0, -1], '액와면': [-0.8, -24, -4], '후면': [3, 1, -25] },
  // 골두가 관절와 뒤 → 뒤 가장자리에 걸림 → 바깥으로 벌어지며 넘음 → 정복
  path: [[0, -0.5, -1.1, -4.4], [0.4, 0.7, -0.8, -3.5], [0.7, 1.1, -0.6, -1.9], [0.85, 0.8, -0.3, -0.8], [1, 0, 0, 0]],
  lock: { pose: 'er', max: -20, until: 0.7 }, // 골두가 뒤 가장자리에 걸려 외회전이 안 됨
  gates: [
    { at: 0.4, to: 0.7, need: { abd: [['abd', 20, 60]], ir: [['er', -15, -40]], push: [['push', 0, 50]] } },
    { at: 0.75, to: 0.95, need: { er: [['er', -40, -5]] } }],
  gateMsg: {
    abd: '골두가 관절와 뒤 가장자리에 걸렸습니다. 견인을 유지하면서 팔을 충분히 외전하세요.',
    ir: '골두가 관절와 뒤 가장자리에 걸렸습니다. 내회전을 더 줘 가장자리에서 떼어 내세요.',
    push: '견인을 유지한 채 보조자가 골두 뒤쪽을 앞으로 밀게 하세요.',
    er: '골두가 가장자리를 넘었습니다. 살짝 외회전해 마무리하세요.'
  },
  jamMsg: { er: '골두가 관절와 뒤 가장자리에 걸려 외회전되지 않습니다. 억지로 돌리면 상완골 근위부가 부러질 수 있습니다. 내회전한 채 견인·외전해 먼저 빼내세요.' },
  give: 1,
  text: { start: '팔을 축 방향으로 견인하면서 외전·내회전하고, 골두를 뒤에서 앞으로 미세요.', moving: '골두가 관절와 뒤 가장자리로 움직이고 있습니다. 견인을 유지하세요.' },
  demoSed: true, // 관절강 내 마취와 진정·진통 후 하는 것이 전제
  techniques: [
    { name: '견인-반대견인', steps: [
      { sec: 4, abd: 5, er: -50, push: 0, force: 0.2, text: '앙와위. 겨드랑이에 시트를 걸어 반대쪽 조수가 반대 견인, 술자는 팔 축 방향으로 견인' },
      { sec: 6, abd: 90, er: -60, push: 0, force: 0.55, text: '견인을 유지하며 충분히 외전·내회전해 골두를 관절와 가장자리에서 떼어 냄' },
      { sec: 7, abd: 90, er: -60, push: 70, force: 0.55, text: '둘째 조수가 골두 뒤쪽을 앞으로 밀기. 안 빠지면 위팔 근위부를 바깥쪽으로 부드럽게 당김' },
      { sec: 6, abd: 80, er: 0, push: 40, force: 0.4, text: '골두가 빠져나오면 살짝 외회전해 정복' },
      { sec: 5, abd: 15, er: 20, push: 0, force: 0, text: '외회전 20도, 약간 외전 상태로 고정. 신경혈관과 영상 확인' }] }
  ],
  sources: [
    ['MSD Manual, 어깨 후방 탈구 정복', 'https://www.msdmanuals.com/professional/injuries-poisoning/how-to-reduce-dislocations-and-subluxations/how-to-reduce-posterior-shoulder-dislocations'],
    ['MSD Manual, 어깨 탈구', 'https://www.msdmanuals.com/professional/injuries-poisoning/dislocations/shoulder-dislocations']]
};
if (typeof module !== 'undefined') module.exports = JOINT;
