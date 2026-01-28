// manager.js
let addedParts = [];
let currentRequestId = null;

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial Load
    loadRequests();

    // 2. Event Listeners (Moved inside DOMContentLoaded to prevent 'null' errors)
    const btnAddPart = document.getElementById('btnAddPart');
    if (btnAddPart) {
        btnAddPart.addEventListener('click', () => {
            const sel = document.getElementById('mPartSelect');
            const amt = document.getElementById('mPartAmount').value;
            if (sel.value) {
                addedParts.push({ id: sel.value, name: sel.options[sel.selectedIndex].text, amount: amt });
                renderPartsList();
            }
        });
    }

    const btnSubmitUpdate = document.getElementById('btnSubmitUpdate');
    if (btnSubmitUpdate) {
        btnSubmitUpdate.addEventListener('click', submitTicketUpdate);
    }

    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.removeItem('userId');
            window.location.href = 'index.html';
        });
    }
});

function loadRequests() {
    fetch('get_open_requests.php')
        .then(res => res.json())
        .then(data => {
            const container = document.getElementById('requestListContainer');
            if (!container) return; // Guard against null
            
            container.innerHTML = "";
            
            if (data.length === 0) {
                container.innerHTML = "<p class='subtitle'>No pending maintenance tasks.</p>";
                return;
            }

            data.forEach((req, index) => {
                const delay = index * 0.1;
                const item = document.createElement('div');
                item.className = "asset-item";
                item.style.animation = `fadeInUp 0.5s ease forwards ${delay}s`;
                
               // Replace the innerHTML part of your loadRequests loop
item.innerHTML = `
    <div style="display: flex; align-items: center; flex: 1; gap: 20px;">
        <div class="asset-icon">🔧</div>
        <div class="asset-info">
            <div class="asset-sn">${req.PriorityName} Priority</div>
            <div class="asset-name">${req.AssetName}</div>
            <div class="asset-label">${req.EmployeeFullName} • ${req.EMReportDate}</div>
        </div>
    </div>
    <button class="btn btn-black" onclick="openManageModal(${req.RequestID})" style="font-size:0.8rem; padding:10px 24px; border-radius: 20px;">Manage</button>
`;
                container.appendChild(item);
            });
        })
        .catch(err => console.error("Fetch Error:", err));
}

function openManageModal(reqId) {
    currentRequestId = reqId;
    addedParts = [];
    renderPartsList();
    
    fetch(`get_full_details.php?id=${reqId}`)
        .then(res => res.json())
        .then(data => {
            document.getElementById('mAsset').textContent = data.request.AssetName;
            document.getElementById('mId').textContent = reqId;
            
            const sel = document.getElementById('mPartSelect');
            sel.innerHTML = "";
            data.parts.forEach(p => {
                sel.innerHTML += `<option value="${p.ID}">${p.Name}</option>`;
            });

            openModal('manageModal');
        });
}

function renderPartsList() {
    const tbody = document.getElementById('mPartsTable');
    if (!tbody) return;
    tbody.innerHTML = "";
    addedParts.forEach((p, idx) => {
        tbody.innerHTML += `
            <tr style="animation: fadeInUp 0.3s ease forwards">
                <td>${p.name}</td>
                <td style="font-weight:700">${p.amount}</td>
                <td><span style="color:var(--danger);cursor:pointer;font-weight:bold" onclick="removePart(${idx})">✕</span></td>
            </tr>`;
    });
}

window.removePart = (idx) => { 
    addedParts.splice(idx, 1); 
    renderPartsList(); 
};

function submitTicketUpdate() {
    const start = document.getElementById('mStart').value;
    if (!start) return alert("Start Date Required");

    const payload = {
        requestId: currentRequestId,
        startDate: start,
        endDate: document.getElementById('mEnd').value || null,
        note: document.getElementById('mNote').value,
        parts: addedParts
    };

    fetch('update_request.php', { method: 'POST', body: JSON.stringify(payload) })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                closeModal('manageModal');
                alert("Ticket processed successfully.");
                loadRequests();
            } else {
                alert(data.message);
            }
        });
}

// Global UI Helpers
function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }