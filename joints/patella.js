// 슬개골 외측 탈구(좌측). 원점: 정복된 슬개골 중심. 순서는 문헌, 각도·힘은 교육용 근사치(문헌에 각도가 없음).
var JOINT = {
  name: '슬개골 외측 탈구 (좌측)',
  poses: {
    knee: { name: '무릎 굴곡', min: 0, max: 90, value: 60 },
    hip: { name: '고관절 굴곡', min: 0, max: 60, value: 0 }
  },
  look: '무릎 굴곡, 슬개골이 바깥쪽에 만져짐',
  rotate: [], tilt: { axis: [0, 1, 0], deg: 35 }, // 빠졌을 때 바깥으로 기운 각도
  links: [
    { mesh: 'limb', pivot: [-0.92, 0.85, -4.48], rotate: [['knee', [0.998, 0.059, 0.01]]] },
    { mesh: 'swing', pivot: [-0.07, 40.2, -1.2], rotate: [['hip', [1, 0, 0]]] }],
  anchor: 1, // 골반을 고정하고 넓적다리·종아리가 움직여 보이게
  pull: { name: '밀기', part: '슬개골', dir: [-0.97, 0, 0.24], follow: false, handle: [1.6, 0, 0], r: 2.6 },
  posePart: '종아리', roles: { mover: 'pull', limb: 'pose' },
  guides: [{ pose: 'knee', by: 'slack', to: 0, name: '무릎 신전(힘줄 풀기)', color: 'guide-lift', link: 0, point: [0, -26, 0] }],
  drag: { y: 'knee', x: 'hip' },
  camera: { pos: [125, 14, 94], target: [0, 4, 6] }, zoomTarget: [1.6, 0, -1.5],
  views: { '전면': [1.6, 0, 27], '외측': [29, 0, -1.5], '축면': [1.6, -28, 1] },
  skin: [{ on: 'scene', a: [0, 38, -2], b: [-0.9, 3, -4.5], r: 6.5 }, { on: 0, part: 'limb', a: [0, -2, 0], b: [0, -34, 0], r: 5 }],
  // 무릎을 굽히면 슬개골은 슬개건에 매여 대퇴골 끝을 따라 내려감. ratio: 무릎 1도당 도는 각도, inset: 1도당 관절 쪽으로 들어가는 cm
  // (슬개건 길이 3~4cm, 정복 시 대퇴골과의 간격 약 0.2cm 가 유지되도록 메시에서 맞춘 값)
  carry: { pose: 'knee', pivot: [-0.92, 0.85, -4.48], axis: [0.998, 0.059, 0.01], ratio: 0.85, inset: 0.029 },
  // 대퇴사두근(하전장골극) → 대퇴사두건 → 슬개골 → 슬개건 → 경골 조면. top·bottom 은 슬개골 좌표
  tendon: {
    origin: [1.5, 44.5, 2.4], originLink: 1, via: [[1.3, 31, 2.4], [0.9, 15, 1.9]], top: [0, 1.7, 0.2], bottom: [0, -1.6, 0.2], insert: [0, -4.9, 0.3], insertLink: 0,
    tight: { pose: 'knee', from: 5, to: 65 }, ease: { pose: 'hip', from: 0, to: 30, cut: 0.3 }, sedated: 0.85
  },
  // 바깥 관절융기 옆(힘줄이 당겨 못 넘어옴) → 바깥 활차 능선 → 활차구
  path: [[0, 4.5, 0, -1.3], [0.35, 3.3, 0, -0.1], [0.6, 2.0, -0.2, 0.45], [0.8, 1.2, -0.1, 0.5], [1, 0, 0, 0]],
  gates: [{ at: 0.35, to: 0.8, need: { ext: [['slack', 45, 75]] } }],
  gateMsg: { ext: '대퇴사두건과 슬개건이 팽팽해 슬개골이 바깥쪽에 걸려 있습니다. 더 세게 밀지 말고 무릎을 천천히 펴서 힘줄을 느슨하게 하세요.' },
  relax: { pose: 'hip', from: 0, to: 30, cut: 0.5 },    // 고관절을 굽히면 대퇴사두근이 풀림
  assist: { pose: 'knee', from: 30, to: 5, force: 0.3 }, // 무릎을 펴기만 해도 저절로 들어가기도 함
  seat: '대퇴골 활차', baseResistance: 0.45, give: 0,
  text: { start: '힘줄이 팽팽합니다(빨간색). 고관절을 살짝 굽혀 대퇴사두근을 풀고, 무릎을 천천히 펴면서 슬개골 바깥 가장자리를 안쪽으로 미세요.', moving: '슬개골이 안쪽으로 움직이고 있습니다. 무릎을 계속 천천히 펴세요.' },
  dirMsg: '미는 방향이 어긋났습니다. 슬개골 바깥 가장자리에서 안쪽으로 미세요.',
  demoSed: true, // 이 술기들은 진정·진통 후 하는 것이 전제
  techniques: [
    { name: '무릎 신전 + 안쪽 밀기', steps: [
      { sec: 3, knee: 60, hip: 30, force: 0, text: '앙와위. 종아리를 받치고 고관절을 살짝 굴곡해 대퇴사두근과 힘줄 이완' },
      { sec: 5, knee: 25, hip: 30, force: 0.1, text: '무릎을 부드럽게 신전해 힘줄을 느슨하게 함. 이때 저절로 정복되기도 함' },
      { sec: 6, knee: 5, hip: 30, force: 0.35, text: '안 들어가면 슬개골 바깥 가장자리를 안쪽으로 부드럽게 밀기' },
      { sec: 4, knee: 0, hip: 0, force: 0, text: '완전 신전 상태로 무릎 고정대 착용. 영상 확인' }] }
  ],
  sources: [['MSD Manual, 슬개골 외측 탈구 정복', 'https://www.msdmanuals.com/professional/injuries-poisoning/how-to-reduce-dislocations-and-subluxations/how-to-reduce-a-lateral-patellar-dislocation']]
};
if (typeof module !== 'undefined') module.exports = JOINT;
