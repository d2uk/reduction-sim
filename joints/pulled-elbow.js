// 당겨진 팔꿈치(요골두 아탈구, 좌측 유아). 원점: 소두 중심. 순서는 문헌, 각도·힘은 교육용 근사치(문헌에는 '굴곡 90도'와 '끝까지'만 있음).
// 성인 메시를 절반 크기로 읽음(shrink): 성인 요골 22.9cm → 11.5cm. 2~3세 요골 9.9~11.3cm(골단 제외, Front Pediatr 2022). 전체 화면은 카메라를 멀리 둬 다른 관절(성인)의 절반 남짓한 크기로 보임.
// 회내 축이 손목 높이(y -23)에서 지나는 자리 [회내, x, z]. 척골두 중심(0.85, 4.98)이라 요골이 척골두를 감고 돎.
// 요골 조면(40도 근처)과 손목(100도)이 척골에 덜 닿게 두 곳에서만 조금 옮김. shortcut: 그래도 성인 메시 기준 0.2cm 미만은 겹침, 없애려면 요골두의 가쪽 이동까지 넣어야 함
var WRIST = [[-85, 0.85, 4.98], [25, 0.85, 4.98], [42, 0.84, 5.15], [65, 0.85, 4.98], [80, 0.82, 5], [100, 0.74, 4.94]];
function proAxis(p) {
  var i = 1; while (i < WRIST.length - 1 && WRIST[i][0] < p.pro) i++;
  var a = WRIST[i - 1], b = WRIST[i], f = (p.pro - a[0]) / (b[0] - a[0]);
  return [a[1] + (b[1] - a[1]) * f, -23, a[2] + (b[2] - a[2]) * f];
}
var JOINT = {
  name: '풀드 엘보, 당겨진 팔꿈치 (좌측, 유아)',
  poses: {
    pro: { name: '회내(-는 회외)', min: -85, max: 100, value: 40, side: -1, ends: ['회외', '회내'] },
    flex: { name: '굴곡', min: 0, max: 140, value: 20 }
  },
  look: '팔을 늘어뜨리고 약간 굴곡·회내한 채 쓰지 않음. 부종이나 변형은 없음',
  shrink: 0.5, sizeNote: '유아(성인 절반 크기)',
  rotate: [['flex', [-0.967, -0.25, 0.05], 15.6], ['pro', proAxis, -89]],
  links: [{ mesh: 'swing', pivot: [0, 0, 0], rotate: [['flex', [-0.967, -0.25, 0.05], 15.6]] }], // 척골은 굴곡만 따라감
  pull: { name: '요골두 누르기', force: '엄지 힘', part: '요골두', dir: [-1, 0, 0], follow: false, handle: [0.08, -1.68, 0.42], r: 2.4, guide: 7 }, // 회내 축 위라 돌려도 제자리
  posePart: '전완', roles: { mover: 'pose', limb: 'pose' },
  guides: [{ pose: 'pro', by: 'free', to: 100, name: '회내', color: 'guide-lift', point: [6, -25, 5] }],
  drag: { x: 'pro', xSign: -1, y: 'flex' },
  camera: { pos: [118, 8, 122], target: [0, -4, 6] }, zoomTarget: [0, -1.4, 0.2],
  views: { '외측': [27, -1.4, 0.2], '전면': [4, 0, 27], '앞바깥': [18, 1, 20] },
  skin: [{ on: 'scene', a: [-2.6, 24, 0], b: [-2.2, 1, 0], r: 6.4 }, { on: 'move', part: 'mover', a: [-0.6, -2, 0.4], b: [1.6, -21, 4.2], r: 5.8 }],
  // 요골두가 전완 축을 따라 조금(유아 크기로 0.2cm) 빠지고, 그 틈에 윤상인대가 끼어 있음
  path: [[0, 0.018, -0.388, 0.098], [1, 0, 0, 0]], pathFollow: true,
  // 두 술기 중 하나면 풀림: 끝까지 회내, 또는 끝까지 회외한 채 끝까지 굴곡
  mix: function (p) { function r(x, a, b) { return Math.min(1, Math.max(0, (x - a) / (b - a))); } return { free: 100 * Math.max(r(p.pro, 65, 92), Math.min(r(p.pro, -45, -78), r(p.flex, 85, 125))) }; },
  assist: { pose: 'free', from: 0, to: 100, force: 0.6 },
  gates: [{ at: 0.25, to: 0.85, need: { turn: [['free', 0, 100]] } }],
  gateMsg: { turn: '윤상인대가 요골두와 소두 사이에 끼어 있습니다. 누르기만 해서는 안 빠집니다. 팔꿈치를 90도로 두고 전완을 끝까지 회내하거나, 끝까지 회외한 뒤 바로 끝까지 굽히세요.' },
  muscleMsg: '누르는 힘만으로는 들어가지 않습니다. 팔꿈치를 90도로 두고 전완을 끝까지 회내하거나, 끝까지 회외한 뒤 바로 끝까지 굽히세요.',
  // 골단은 아직 연골. 요골두 골화 중심은 3세 무렵부터 보여 그 전에는 X선에 안 나타남. 메시 좌표로 연골 구역을 정함
  // 손목뼈는 2세 무렵 대부분 연골이라 통째로 연골로 보임(유두골·유구골의 작은 골화 중심은 생략)
  cartilage: {
    base: function (x, y) { return y < 0.75 || y > 26.6; },
    mover: function (x, y, z) { var s = 0.046 * x - 0.969 * y + 0.244 * z; return s < 2.5 || s > 23.3; },
    swing: function (x, y, z) { return y > -0.7 || 0.046 * x - 0.969 * y + 0.244 * z > 23.2; },
    limb: function (x, y, z) { return 0.046 * x - 0.969 * y + 0.244 * z < 27.6; }
  },
  // 윤상인대: 요골두를 감아 척골 양쪽에 붙음. seat·slip 은 소두 중심에서 전완 축을 따라 잰 거리(정복·탈구), 바깥 앞쪽이 요골두 위로 넘어감
  ligament: {
    axis: [0.046, -0.969, 0.244], ulna: [-1.33, -1.97, 0.64], r: 1.2, seat: 2.0, slip: 1.36, over: 0.55,
    lateral: [1.0, 0.3, -0.2], medial: [[-5.1, 0.0, -0.1], [-3.0, -2.6, 0.5]] // 외측·내측 측부인대가 붙는 곳(내측은 [상완골, 척골])
  },
  baseResistance: 0.3, sedated: 0.5, alignHint: 0.5, rate: 1.5, give: 0, maxTurn: 180, safeTurn: 240, // 빠르게 돌리는 것이 원래 술기라 급회전 경련을 두지 않음
  seat: '상완골 소두',
  sedLabel: '보호자가 안고 달램(아이가 힘을 뺌)', sedNames: ['달래지 않음', '달램'], demoSed: true,
  text: { start: '팔꿈치를 90도로 받치고 전완을 끝까지 회내하세요. 손목을 잡아당기지 않습니다. 요골두에 댄 엄지로 딸깍하는 느낌을 확인합니다.', moving: '윤상인대가 요골두를 넘어 제자리로 돌아가고 있습니다.' },
  techniques: [
    { name: '과회내법', steps: [
      { sec: 3, pro: 40, flex: 20, force: 0, text: '보호자 무릎에 앉혀 몸통과 반대 팔을 잡게 함. 신경혈관과 주변 압통 확인' },
      { sec: 3, pro: 40, flex: 90, force: 0.1, text: '손바닥으로 팔꿈치를 받치고 엄지를 요골두에 댐. 다른 손으로 손목을 잡고 90도 굴곡 유지' },
      { sec: 1.2, pro: 98, flex: 90, force: 0.1, text: '전완을 빠르게 끝까지 회내' },
      { sec: 3, pro: 98, flex: 90, force: 0.1, text: '요골두에서 딸깍하는 느낌을 확인. 이어서 더 굽히라는 의견도 있음' },
      { sec: 4, pro: 0, flex: 70, force: 0, text: '고정과 진정은 필요 없음. 30분쯤 안에 팔을 쓰는지 봄. 안 쓰면 재시도나 X선을 상의' }] },
    { name: '회외-굴곡법', steps: [
      { sec: 3, pro: 40, flex: 20, force: 0, text: '보호자 무릎에 앉혀 몸통과 반대 팔을 잡게 함. 신경혈관과 주변 압통 확인' },
      { sec: 3, pro: 40, flex: 90, force: 0.1, text: '팔꿈치를 받치고 엄지를 요골두에 댐. 다른 손으로 손목을 잡고 90도 굴곡 유지' },
      { sec: 1.5, pro: -85, flex: 90, force: 0.1, text: '전완을 빠르고 단단하게 끝까지 회외' },
      { sec: 1.2, pro: -85, flex: 135, force: 0.2, text: '멈추지 말고 이어서 팔꿈치를 끝까지 굽힘' },
      { sec: 3, pro: -85, flex: 135, force: 0.2, text: '요골두에서 딸깍하는 느낌을 확인' },
      { sec: 4, pro: 0, flex: 70, force: 0, text: '고정과 진정은 필요 없음. 30분쯤 안에 팔을 쓰는지 봄. 안 쓰면 재시도나 X선을 상의' }] }
  ],
  sources: [
    ['MSD Manual, 요골두 아탈구 정복', 'https://www.msdmanuals.com/professional/injuries-poisoning/how-to-reduce-dislocations-and-subluxations/how-to-reduce-a-radial-head-subluxation-nursemaid-elbow'],
    ['Cochrane 2017: 첫 시도 실패 과회내 9.2%, 회외-굴곡 26.4%(근거 수준 낮음)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6483272'],
    ['Front Pediatr 2022: 나이별 요골·척골 길이', 'https://www.frontiersin.org/articles/10.3389/fped.2022.737823/full']]
};
if (typeof module !== 'undefined') module.exports = JOINT;
