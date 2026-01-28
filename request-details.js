// request-details.js
let currentRequestData = null;
let addedParts = [];

document.addEventListener('DOMContentLoaded', () => {
    const requestId = localStorage.getItem('selectedRequestId');
    
    if (!requestId) {
        alert("No request selected.");
        window.location.href = 'manager-dashboard.html';
        return;
    }

    // Load initial data from database
    fetch(`get_full_details.php?id=${requestId}`)
        .then(res => res.json())
        .then(data => {
            if (data.error) throw new Exception(data.error);
            
            currentRequestData = data.request;
            
            // Fill Asset Labels
            document.getElementById('debugID').textContent = "REQ ID: " + requestId;
            document.getElementById('assetSN').textContent = data.request.AssetSN;
            document.getElementById('assetName').textContent = data.request.AssetName;
            document.getElementById('assetDept').textContent = data.request.DepartmentName;
            document.getElementById('regDate').textContent = data.request.EMReportDate;

            // Pre-fill existing data if any
            document.getElementById('startDate').value = data.request.EMStartDate;
            document.getElementById('endDate').value = data.request.EMEndDate;
            document.getElementById('techNote').value = data.request.EMTechnicianNote;

            // Fill Parts Dropdown
            const select = document.getElementById('partSelect');
            data.parts.forEach(p => {
                let opt = document.createElement('option');
                opt.value = p.ID;
                opt.textContent = p.Name;
                select.appendChild(opt);
            });
        })
        .catch(err => console.error("Error loading details:", err));

    // Handle adding parts to the internal list
    document.getElementById('btnAddPart').addEventListener('click', () => {
        const select = document.getElementById('partSelect');
        const amount = document.getElementById('partAmount').value;
        
        if (parseFloat(amount) <= 0) {
            alert("Amount must be a positive number.");
            return;
        }

        addedParts.push({ 
            id: select.value, 
            name: select.options[select.selectedIndex].text, 
            amount: amount 
        });
        renderPartsTable();
    });

    // Handle the Final Submit
    document.getElementById('btnSubmit').addEventListener('click', () => {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        const note = document.getElementById('techNote').value;

        // --- VALIDATIONS (Per PDF Requirement 2.7) ---
        
        // 1. Start date is required
        if (!startDate) return alert("Start Date is required before submission.");

        // 2. Start date cannot be before registration date
        if (startDate < currentRequestData.EMReportDate) {
            return alert(`Start Date cannot be earlier than Request Date (${currentRequestData.EMReportDate}).`);
        }

        // 3. Completion date only allowed if technician note is attached
        if (endDate && note.trim().length < 5) {
            return alert("A detailed Technician Note is required before setting a Completion Date.");
        }

        // 4. End date cannot be before start date
        if (endDate && endDate < startDate) {
            return alert("Completion Date cannot be earlier than the Start Date.");
        }

        const payload = {
            requestId: requestId,
            startDate: startDate,
            endDate: (endDate === "") ? null : endDate,
            note: note,
            parts: addedParts
        };

        fetch('update_request.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                alert("Maintenance Record Successfully Updated.");
                window.location.href = 'manager-dashboard.html';
            } else {
                alert("Database Error: " + data.message);
            }
        });
    });

    document.getElementById('btnCancel').addEventListener('click', () => {
        window.location.href = 'manager-dashboard.html';
    });
});

function renderPartsTable() {
    const tbody = document.getElementById('partsTableBody');
    tbody.innerHTML = "";
    
    if(addedParts.length === 0) {
        tbody.innerHTML = "<tr><td colspan='3' style='text-align:center; color:var(--text-muted); font-size: 0.9rem;'>Waiting for parts allocation...</td></tr>";
        return;
    }

    addedParts.forEach((p, index) => {
        // We add a dynamic animation delay so rows float in one after another
        const delay = index * 0.08;
        tbody.innerHTML += `
            <tr style="animation: fadeInUp 0.4s var(--ease) ${delay}s both;">
                <td>${p.name}</td>
                <td style="font-weight:700">${p.amount}</td>
                <td style="text-align:right">
                    <button onclick="removePart(${index})" class="btn-small" style="color:var(--danger); display:inline-block; font-size:0.75rem">Discard</button>
                </td>
            </tr>`;
    });
}

window.removePart = (index) => {
    addedParts.splice(index, 1);
    renderPartsTable();
};