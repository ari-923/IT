const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const searchResult = document.getElementById('searchResult');
const quickTags = document.getElementById('quickTags');
const buildingSelect = document.getElementById('buildingSelect');
const roomSelect = document.getElementById('roomSelect');
const roomResults = document.getElementById('roomResults');
const assetTableBody = document.getElementById('assetTableBody');
const assetCount = document.getElementById('assetCount');

let assets = [];

async function loadAssets() {
  try {
    const response = await fetch('assets.json');
    assets = await response.json();

    populateQuickTags();
    populateBuildings();
    renderTable();
    assetCount.textContent = `${assets.length} assets`;
  } catch (error) {
    console.error('Failed to load assets:', error);
    searchResult.innerHTML = '<p>Unable to load asset data.</p>';
  }
}

function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

function getStatusClass(status) {
  const normalized = normalize(status);
  if (normalized.includes('active')) return 'active';
  if (normalized.includes('checkout')) return 'checkout';
  if (normalized.includes('maint')) return 'maintenance';
  if (normalized.includes('missing')) return 'missing';
  return 'active';
}

function renderAssetCard(asset) {
  return `
    <div class="asset-card">
      <div>
        <h3>${asset.device_name}</h3>
        <span class="status ${getStatusClass(asset.status)}">${asset.status}</span>
      </div>

      <div class="asset-meta">
        <div class="meta-box">
          <span>Asset Tag</span>
          <strong>${asset.asset_tag}</strong>
        </div>
        <div class="meta-box">
          <span>Device Type</span>
          <strong>${asset.device_type}</strong>
        </div>
        <div class="meta-box">
          <span>Location</span>
          <strong>${asset.building} • Room ${asset.room}</strong>
        </div>
        <div class="meta-box">
          <span>Assigned To</span>
          <strong>${asset.assigned_to}</strong>
        </div>
        <div class="meta-box">
          <span>Last Seen</span>
          <strong>${asset.last_seen}</strong>
        </div>
        <div class="meta-box">
          <span>Notes</span>
          <strong>${asset.notes}</strong>
        </div>
      </div>
    </div>
  `;
}

function searchAsset(tag) {
  const match = assets.find(asset => normalize(asset.asset_tag) === normalize(tag));

  if (!match) {
    searchResult.innerHTML = '<p><strong>No asset found.</strong> Check the tag and try again.</p>';
    return;
  }

  searchResult.innerHTML = renderAssetCard(match);
}

function populateQuickTags() {
  quickTags.innerHTML = '';
  assets.slice(0, 6).forEach(asset => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tag-button';
    btn.textContent = asset.asset_tag;
    btn.addEventListener('click', () => {
      searchInput.value = asset.asset_tag;
      searchAsset(asset.asset_tag);
    });
    quickTags.appendChild(btn);
  });
}

function populateBuildings() {
  const buildings = [...new Set(assets.map(asset => asset.building))].sort();

  buildings.forEach(building => {
    const option = document.createElement('option');
    option.value = building;
    option.textContent = building;
    buildingSelect.appendChild(option);
  });
}

function updateRooms() {
  const selectedBuilding = buildingSelect.value;
  roomSelect.innerHTML = '<option value="">Select a room</option>';

  if (!selectedBuilding) {
    roomSelect.disabled = true;
    roomResults.innerHTML = 'Select a building and room to view devices assigned there.';
    return;
  }

  const rooms = [...new Set(
    assets
      .filter(asset => asset.building === selectedBuilding)
      .map(asset => asset.room)
  )].sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }));

  rooms.forEach(room => {
    const option = document.createElement('option');
    option.value = room;
    option.textContent = room;
    roomSelect.appendChild(option);
  });

  roomSelect.disabled = false;
  roomResults.innerHTML = 'Now select a room.';
}

function renderRoomDevices() {
  const selectedBuilding = buildingSelect.value;
  const selectedRoom = roomSelect.value;

  if (!selectedBuilding || !selectedRoom) {
    roomResults.innerHTML = 'Select a building and room to view devices assigned there.';
    return;
  }

  const roomAssets = assets.filter(asset =>
    asset.building === selectedBuilding && String(asset.room) === String(selectedRoom)
  );

  if (roomAssets.length === 0) {
    roomResults.innerHTML = '<p>No devices found for this room.</p>';
    return;
  }

  roomResults.innerHTML = `
    <p><strong>${selectedBuilding} — Room ${selectedRoom}</strong></p>
    <div class="room-device-list">
      ${roomAssets.map(asset => `
        <div class="room-device-item">
          <strong>${asset.asset_tag}</strong> — ${asset.device_name}<br>
          <span>${asset.device_type} • ${asset.status} • Assigned to ${asset.assigned_to}</span>
        </div>
      `).join('')}
    </div>
  `;
}

function renderTable() {
  assetTableBody.innerHTML = assets.map(asset => `
    <tr>
      <td>${asset.asset_tag}</td>
      <td>${asset.device_name}<br><span class="muted">${asset.device_type}</span></td>
      <td>${asset.building}</td>
      <td>${asset.room}</td>
      <td><span class="status ${getStatusClass(asset.status)}">${asset.status}</span></td>
      <td>${asset.assigned_to}</td>
    </tr>
  `).join('');
}

searchForm.addEventListener('submit', event => {
  event.preventDefault();
  searchAsset(searchInput.value);
});

buildingSelect.addEventListener('change', updateRooms);
roomSelect.addEventListener('change', renderRoomDevices);

loadAssets();