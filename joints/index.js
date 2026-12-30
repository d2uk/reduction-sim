// 관절 목록. 새 관절: joints/<id>.js 와 models/<id>.js 를 만들고 ready 를 true 로.
var JOINTS = [
  { id: 'shoulder', name: '어깨 전방 탈구', ready: true },
  { id: 'shoulder-post', name: '어깨 후방 탈구', model: 'shoulder', ready: true },
  { id: 'elbow', name: '팔꿈치 후방 탈구', ready: true },
  { id: 'hip', name: '고관절 후방 탈구', ready: true },
  { id: 'patella', name: '슬개골 외측 탈구', ready: true },
  { id: 'ankle', name: '발목 후방 탈구', ready: true },
  { id: 'pip', name: '손가락 PIP 배측 탈구', ready: true },
  { id: 'jaw', name: '턱관절 전방 탈구', ready: true }
];
