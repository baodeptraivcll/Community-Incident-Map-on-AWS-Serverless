// SỬA FILE NÀY trước khi tải lên S3.
window.APP_CONFIG = {
  region: 'ap-southeast-1',
  // API key của Amazon Location (chỉ cấp quyền Maps). Để trống thì hiện nền trống.
  mapApiKey: "",
  mapStyle: 'Standard',
  center: [106.7009, 10.7769], // [kinh độ, vĩ độ] - TP.HCM
  zoom: 13,
  apiBase: '/api',
};
