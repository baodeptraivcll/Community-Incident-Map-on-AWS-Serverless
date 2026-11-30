(() => {
  const config = window.APP_CONFIG;
  const TYPES = {
    flood: { label: 'Ngập nước', icon: '🌊', color: '#bfdbfe' },
    traffic: { label: 'Kẹt xe', icon: '🚗', color: '#fde68a' },
    accident: { label: 'Tai nạn', icon: '🚨', color: '#fecaca' },
    pothole: { label: 'Ổ gà, đường hỏng', icon: '🚧', color: '#fed7aa' },
    other: { label: 'Khác', icon: '❗', color: '#e5e7eb' },
  };
  const MAX_SIDE = 1600;
  const $ = (id) => document.getElementById(id);

  const blankStyle = {
    version: 8,
    sources: {},
    layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#dde5ec' } }],
  };
  const styleUrl = config.mapApiKey
    ? `https://maps.geo.${config.region}.amazonaws.com/v2/styles/${config.mapStyle}/descriptor?key=${encodeURIComponent(config.mapApiKey)}`
    : blankStyle;

  const map = new maplibregl.Map({ container: 'map', style: styleUrl, center: config.center, zoom: config.zoom });
  map.addControl(new maplibregl.NavigationControl(), 'bottom-right');

  let markers = new Map();
  let picked = null;
  let pickMarker = null;
  let photoBlob = null;
  let photoJob = 0;
  let toastTimer;

  const toast = (text) => {
    $('toast').textContent = text;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 5000);
  };

  const api = async (path, options) => {
    const res = await fetch(config.apiBase + path, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const fallback = res.status === 429 || res.status === 403
        ? 'Yêu cầu bị từ chối, hãy thử lại sau'
        : `Lỗi ${res.status}`;
      throw new Error(data.error || fallback);
    }
    return data;
  };

  const post = (path, body) => api(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  // Dùng textContent để nội dung người dùng nhập không chạy được như HTML
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  const popupContent = (incident) => {
    const type = TYPES[incident.type] ?? TYPES.other;
    const root = el('div', '', 'popup');
    const img = el('img');
    img.src = incident.imageUrl;
    img.alt = `Ảnh ${type.label}`;
    root.append(img, el('p', `${type.icon} ${type.label}`));
    if (incident.description) root.append(el('p', incident.description));
    if (incident.address) root.append(el('p', `📍 ${incident.address}`));
    root.append(el('small', new Date(incident.createdAt * 1000).toLocaleString('vi-VN')));

    const votes = el('div', '', 'votes');
    for (const [vote, text, count] of [
      ['confirm', 'Vẫn còn', incident.confirmVotes],
      ['gone', 'Đã hết', incident.goneVotes],
    ]) {
      const button = el('button', `${text} (${count})`);
      button.type = 'button';
      button.addEventListener('click', async () => {
        button.disabled = true;
        try {
          await post('/votes', { incidentId: incident.incidentId, vote });
          if (vote === 'confirm') incident.confirmVotes += 1;
          else incident.goneVotes += 1;
          button.textContent = `${text} (${count + 1})`;
          toast('Đã ghi nhận bình chọn');
        } catch (err) {
          toast(err.message);
          button.disabled = false;
        }
      });
      votes.append(button);
    }
    root.append(votes);
    return root;
  };

  const loadIncidents = async () => {
    const b = map.getBounds();
    const bbox = [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()].map((n) => n.toFixed(5)).join(',');
    try {
      const { incidents } = await api(`/incidents?bbox=${bbox}`);
      const next = new Map();
      for (const incident of incidents) {
        let marker = markers.get(incident.incidentId);
        if (!marker) {
          const type = TYPES[incident.type] ?? TYPES.other;
          const pin = el('button', type.icon, 'marker');
          pin.type = 'button';
          pin.style.background = type.color;
          pin.setAttribute('aria-label', type.label);
          pin.addEventListener('click', (e) => {
            e.stopPropagation();
            marker.togglePopup();
          });
          const popup = new maplibregl.Popup({ offset: 22 });
          popup.on('open', () => popup.setDOMContent(popupContent(marker.incident)));
          marker = new maplibregl.Marker({ element: pin })
            .setLngLat([incident.lng, incident.lat])
            .setPopup(popup)
            .addTo(map);
        }
        marker.incident = incident;
        next.set(incident.incidentId, marker);
      }
      for (const [id, marker] of markers) {
        if (!next.has(id)) marker.remove();
      }
      markers = next;
      $('count').textContent = `${incidents.length} sự cố trong khung nhìn`;
    } catch (err) {
      console.error(err);
      $('count').textContent = 'Không tải được dữ liệu';
    }
  };

  const setLocation = (lng, lat) => {
    picked = { lng, lat };
    $('location').textContent = `${lat.toFixed(6)}, ${lng.toFixed(6)} (chạm bản đồ để chỉnh)`;
    if (!pickMarker) pickMarker = new maplibregl.Marker({ color: '#1d4ed8' });
    pickMarker.setLngLat([lng, lat]).addTo(map);
  };

  // Thu nhỏ bằng Canvas và xuất JPEG: nhẹ hơn, đồng thời bỏ toàn bộ EXIF (kể cả toạ độ gốc)
  const compress = async (file) => {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = $('preview');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
    if (!blob) throw new Error('Không xử lý được ảnh');
    canvas.hidden = false;
    return blob;
  };

  const resetForm = () => {
    $('reportForm').reset();
    $('preview').hidden = true;
    $('location').textContent = 'Chưa chọn. Bấm nút GPS hoặc chạm vào bản đồ.';
    pickMarker?.remove();
    picked = null;
    photoBlob = null;
  };

  const showPanel = (open) => {
    $('panel').hidden = !open;
    $('openReport').hidden = open;
    if (!open) pickMarker?.remove();
    else if (picked) pickMarker.addTo(map);
  };

  for (const [value, type] of Object.entries(TYPES)) {
    $('type').append(new Option(`${type.icon} ${type.label}`, value));
  }

  $('openReport').addEventListener('click', () => showPanel(true));
  $('closeReport').addEventListener('click', () => showPanel(false));

  $('photo').addEventListener('change', async (e) => {
    const job = ++photoJob;
    photoBlob = null;
    $('preview').hidden = true;
    const file = e.target.files[0];
    if (!file) return;
    $('submit').disabled = true;
    try {
      const blob = await compress(file);
      if (job === photoJob) photoBlob = blob;
    } catch {
      toast('Không đọc được ảnh này, hãy chọn ảnh khác');
      e.target.value = '';
    } finally {
      if (job === photoJob) $('submit').disabled = false;
    }
  });

  $('useGps').addEventListener('click', () => {
    if (!navigator.geolocation) return toast('Trình duyệt không hỗ trợ GPS');
    $('useGps').disabled = true;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        $('useGps').disabled = false;
        setLocation(coords.longitude, coords.latitude);
        map.flyTo({ center: [coords.longitude, coords.latitude], zoom: 16 });
      },
      () => {
        $('useGps').disabled = false;
        toast('Không lấy được GPS. Hãy chạm vào bản đồ để chọn vị trí.');
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });

  $('reportForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!photoBlob) return toast('Hãy chọn ảnh');
    if (!picked) return toast('Hãy chọn vị trí');
    $('submit').disabled = true;
    try {
      const { uploadUrl, uploadHeaders } = await post('/reports', {
        type: $('type').value,
        description: $('description').value,
        lat: picked.lat,
        lng: picked.lng,
        imageSize: photoBlob.size,
      });
      const upload = await fetch(uploadUrl, { method: 'PUT', headers: uploadHeaders, body: photoBlob });
      if (!upload.ok) throw new Error('Tải ảnh lên thất bại');
      resetForm();
      showPanel(false);
      toast('Đã gửi. Báo cáo sẽ hiện sau khi ảnh được duyệt.');
      setTimeout(loadIncidents, 8000);
    } catch (err) {
      toast(err.message);
    } finally {
      $('submit').disabled = false;
    }
  });

  map.on('click', (e) => {
    if (!$('panel').hidden) setLocation(e.lngLat.lng, e.lngLat.lat);
  });
  map.on('load', loadIncidents);
  map.on('moveend', loadIncidents);
  setInterval(() => {
    // Không tải lại khi đang mở popup hoặc tab bị ẩn
    if (!document.hidden && !document.querySelector('.maplibregl-popup')) loadIncidents();
  }, 60000);
})();
