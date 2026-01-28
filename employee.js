// employee.js
let selectedAssetId = null;

document.addEventListener('DOMContentLoaded', () => {
    loadAssets();

    const btnOpenRequestModal = document.getElementById('btnOpenRequestModal');
    if (btnOpenRequestModal) {
        btnOpenRequestModal.addEventListener('click', () => {
            if (!selectedAssetId) return alert("Please select an asset from the list first.");
            openModal('requestModal');
        });
    }

    const btnSubmitRequest = document.getElementById('btnSubmitRequest');
    if (btnSubmitRequest) {
        btnSubmitRequest.addEventListener('click', submitNewRequest);
    }

    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.removeItem('userId');
            window.location.href = 'index.html';
        });
    }
});

function loadAssets() {
    const userId = localStorage.getItem('userId');
    if (!userId) return window.location.href = 'index.html';

    fetch(`get_assets.php?userId=${userId}`)
        .then(res => res.json())
        .then(assets => {
            const container = document.getElementById('assetListContainer');
            if (!container) return;
            container.innerHTML = "";

            assets.forEach((asset, index) => {
                const isOpen = parseInt(asset.OpenRequests) > 0;
                const delay = index * 0.1;
                
                const item = document.createElement('div');
                item.className = `asset-item ${isOpen ? 'critical' : ''}`;
                item.style.animation = `fadeInUp 0.5s ease forwards ${delay}s`;
                
                item.innerHTML = `
                    <div class="asset-icon">${isOpen ? '⚠️' : '📦'}</div>
                    <div class="asset-info">
                        <div class="asset-sn">${asset.AssetSN}</div>
                        <div class="asset-name">${asset.AssetName}</div>
                    </div>
                    <div class="asset-meta">
                        <div class="asset-stat">${asset.NumberOfEMs}</div>
                        <div class="asset-label">Logs</div>
                    </div>
                `;

                item.addEventListener('click', () => {
                    document.querySelectorAll('.asset-item').forEach(i => i.style.boxShadow = "none");
                    item.style.boxShadow = "0 0 0 2px black";
                    selectedAssetId = asset.ID;
                    document.getElementById('modalAssetName').textContent = asset.AssetName;
                    document.getElementById('selectedAssetId').value = asset.ID;
                });

                container.appendChild(item);
            });
        });
}

function submitNewRequest() {
    const assetId = document.getElementById('selectedAssetId').value;
    const priorityMap = { "Normal": 1, "High": 2, "Very High": 3 };
    const pText = document.getElementById('reqPriority').value;
    
    const payload = {
        assetId: assetId,
        priorityId: priorityMap[pText],
        description: document.getElementById('reqDesc').value,
        other: document.getElementById('reqOther').value
    };

    if (!payload.description) return alert("Please provide a description of the issue.");

    fetch('save_request.php', { method: 'POST', body: JSON.stringify(payload) })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                closeModal('requestModal');
                alert("Maintenance ticket submitted.");
                loadAssets();
            } else {
                alert(data.message);
            }
        });
}

function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }