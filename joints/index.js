// 관절 목록. 새 관절: joints/<id>.js 와 models/<id>.js 를 만들고 ready 를 true 로.
var JOINTS = [
  { id: 'shoulder', name: '어깨 전방 탈구', ready: true },
  { id: 'shoulder-post', name: '어깨 후방 탈구', model: 'shoulder', ready: true },
  { id: 'elbow', name: '팔꿈치 후방 탈구', ready: true },
  { id: 'pulled-elbow', name: '당겨진 팔꿈치(유아)', ready: true },
  { id: 'hip', name: '고관절 후방 탈구', ready: true },
  { id: 'patella', name: '슬개골 외측 탈구', ready: true },
  { id: 'ankle', name: '발목 후방 탈구', ready: true },
  { id: 'pip', name: '손가락 PIP 배측 탈구', ready: true },
  { id: 'jaw', name: '턱관절 전방 탈구', ready: true }
];

// 자세마다 쓰는 글쇠와 방향 이름. app.js 와 help.html 이 같이 씀. 순서: 좌우로 끄는 자세, 상하로 끄는 자세, 나머지.
// 좌우로 움직이는 자세(끄는 자세, side 가 있는 자세)는 왼쪽 글쇠가 늘 화면 왼쪽으로 가게 하고, 반전하면(flipped) 방향을 바꿈. side -1: 값이 커질 때 화면 왼쪽으로 감
function keyRows(J, flipped) {
  var x = J.drag.x, y = J.drag.y, rows = [];
  [x, y].concat(Object.keys(J.poses).filter(function (k) { return k !== x && k !== y; })).forEach(function (k, i) {
    if (!k) return;
    var p = J.poses[k], side = p.unit === '%' ? 0 : p.side || (k === x ? 1 : 0), rev = !!side && (side < 0) !== flipped;
    var ends = p.ends || (p.unit === '%' ? ['약하게', '세게'] : ['신전', '굴곡']);
    rows.push({ pose: k, keys: ['AD', 'SW', 'QE', 'ZC'][i], rev: rev, ends: rev ? [ends[1], ends[0]] : ends });
  });
  return rows;
}
