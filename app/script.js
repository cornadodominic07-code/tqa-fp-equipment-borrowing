
let currentUser = null;
let equipmentCache = [];
let borrowingCache = [];

const $ = (id) => document.getElementById(id);

async function api(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || 'Something went wrong.');
    }

    return data;
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

function notify(message) {
    const box = $('globalMessage');
    box.textContent = message;
    box.classList.remove('hidden');

    setTimeout(() => box.classList.add('hidden'), 3000);
}

function showApp(user) {
    currentUser = user;

    $('loginPage').classList.add('hidden');
    $('appPage').classList.remove('hidden');

    $('userName').textContent = user.full_name;
    $('userRole').textContent = user.role;
    $('welcomeName').textContent = user.full_name;
    $('sidebarUser').textContent = `${user.full_name} (${user.role})`;

    document.querySelectorAll('.personnel-only').forEach(element => {
        element.classList.toggle('hidden', user.role !== 'Personnel');
    });

    document.querySelectorAll('.student-only').forEach(element => {
        element.classList.toggle('hidden', user.role !== 'Student');
    });

    loadDashboard();
    loadEquipment();
    loadBorrowings();
}

function showLogin() {
    currentUser = null;
    $('appPage').classList.add('hidden');
    $('loginPage').classList.remove('hidden');
    $('loginForm').reset();
}

function showSection(section) {
    document.querySelectorAll('.content-section').forEach(element => {
        element.classList.add('hidden');
    });

    $(`${section}Section`).classList.remove('hidden');

    document.querySelectorAll('.nav-link').forEach(button => {
        button.classList.toggle('active', button.dataset.section === section);
    });

    const titles = {
        dashboard: 'Dashboard',
        equipment: 'Equipment Inventory',
        borrowings: 'Borrowing Records'
    };

    $('pageTitle').textContent = titles[section];
}

async function loadDashboard() {
    try {
        await loadEquipment();

        const total = equipmentCache.length;
        const available = equipmentCache.reduce(
            (sum, item) => sum + item.available_quantity, 0
        );

        $('totalEquipment').textContent = total;
        $('availableEquipment').textContent = available;

        const pending = borrowingCache.filter(
            item => item.status === 'Pending'
        ).length;

        const approved = borrowingCache.filter(
            item => item.status === 'Approved' || item.status === 'Overdue'
        ).length;

        $('pendingRequests').textContent = pending;
        $('approvedRequests').textContent = approved;

        $('dashboardEquipment').innerHTML = equipmentCache.slice(0, 5).map(item => `
            <div class="preview-item">
                <strong>${escapeHTML(item.equipment_name)}</strong>
                <span>${item.available_quantity} available</span>
            </div>
        `).join('') || '<p class="empty-row">No equipment records found.</p>';

    } catch (error) {
        notify(error.message);
    }
}

async function loadEquipment(search = '') {
    try {
        equipmentCache = await api(
            `/api/equipment?search=${encodeURIComponent(search)}`
        );

        renderEquipment();
        populateBorrowEquipment();

    } catch (error) {
        notify(error.message);
    }
}

function statusClass(status) {
    return String(status).toLowerCase().replace(/\s+/g, '-');
}

// DISPLAY EQUIPMENT
function renderEquipment() {
    const table = $('equipmentTable');

    if (!equipmentCache.length) {
        table.innerHTML = `
            <tr><td colspan="6" class="empty-row">No equipment found.</td></tr>
        `;
        return;
    }

    table.innerHTML = equipmentCache.map(item => `
        <tr>
            <td><strong>${escapeHTML(item.equipment_name)}</strong></td>
            <td>${escapeHTML(item.description || '-')}</td>
            <td>${item.quantity}</td>
            <td>${item.available_quantity}</td>
            <td>
                <span class="status ${statusClass(item.status)}">
                    ${escapeHTML(item.status)}
                </span>
            </td>
            <td>
                <button class="action-btn view-btn"
                    data-view="${item.equipment_id}">View</button>

                ${currentUser.role === 'Personnel' ? `
                    <button class="action-btn edit-btn"
                        data-edit="${item.equipment_id}">Edit</button>
                    <button class="action-btn delete-btn"
                        data-delete="${item.equipment_id}">Delete</button>
                ` : ''}
            </td>
        </tr>
    `).join('');
}

// EQUIPMENT AVAILABLE FOR BORROWING
function populateBorrowEquipment() {
    const select = $('borrowEquipment');

    if (!select) return;

    const availableItems = equipmentCache.filter(
        item => item.available_quantity > 0 && item.status === 'Available'
    );

    select.innerHTML = '<option value="">Select equipment</option>' +
        availableItems.map(item => `
            <option value="${item.equipment_id}">
                ${escapeHTML(item.equipment_name)} (${item.available_quantity} available)
            </option>
        `).join('');
}

// DISPLAY BORROWING RECORDS
async function loadBorrowings() {
    try {
        borrowingCache = await api('/api/borrowings');

        const table = $('borrowingTable');

        if (!borrowingCache.length) {
            table.innerHTML = `
                <tr><td colspan="8" class="empty-row">No borrowing records found.</td></tr>
            `;
            return;
        }

        table.innerHTML = borrowingCache.map(item => `
            <tr>
                <td>${escapeHTML(item.full_name)}</td>
                <td>${escapeHTML(item.equipment_name)}</td>
                <td>${item.quantity}</td>
                <td>${escapeHTML(item.borrow_date || '-')}</td>
                <td>${escapeHTML(item.return_date || '-')}</td>
                <td>${escapeHTML(item.purpose || '-')}</td>
                <td>
                    <span class="status ${statusClass(item.status)}">
                        ${escapeHTML(item.status)}
                    </span>
                </td>
                ${currentUser.role === 'Personnel' ? `
                    <td>
                        ${item.status === 'Pending' ? `
                            <button class="action-btn approve-btn"
                                data-approve="${item.borrowing_id}">Approve</button>
                            <button class="action-btn reject-btn"
                                data-reject="${item.borrowing_id}">Reject</button>
                        ` : ''}
                        ${item.status === 'Approved' || item.status === 'Overdue' ? `
                            <button class="action-btn return-btn"
                                data-return="${item.borrowing_id}">Record Return</button>
                        ` : ''}
                    </td>
                ` : ''}
            </tr>
        `).join('');

    } catch (error) {
        notify(error.message);
    }
}

// LOGIN
$('loginForm').addEventListener('submit', async event => {
    event.preventDefault();

    $('loginMessage').textContent = '';

    try {
        const user = await api('/api/login', {
            method: 'POST',
            body: JSON.stringify({
                email: $('email').value,
                password: $('password').value
            })
        });

        showApp(user.user);
        notify('Welcome! You have successfully signed in.');

    } catch (error) {
        $('loginMessage').textContent = error.message;
    }
});

// LOGOUT
$('logoutBtn').addEventListener('click', async () => {
    try {
        await api('/api/logout', { method: 'POST' });
        showLogin();
    } catch (error) {
        notify(error.message);
    }
});

// NAVIGATION
document.querySelectorAll('.nav-link').forEach(button => {
    button.addEventListener('click', () => {
        showSection(button.dataset.section);

        if (button.dataset.section === 'borrowings') {
            loadBorrowings();
        }

        if (button.dataset.section === 'equipment') {
            loadEquipment();
        }
    });
});

document.querySelectorAll('[data-go]').forEach(button => {
    button.addEventListener('click', () => showSection(button.dataset.go));
});

// EQUIPMENT SEARCH
$('equipmentSearch').addEventListener('input', event => {
    loadEquipment(event.target.value);
});

// SHOW ADD FORM
$('showAddForm').addEventListener('click', () => {
    $('equipmentForm').reset();
    $('equipmentId').value = '';
    $('equipmentFormTitle').textContent = 'Add Equipment';
    $('equipmentForm').classList.remove('hidden');
});

// CANCEL EQUIPMENT FORM
$('cancelEquipment').addEventListener('click', () => {
    $('equipmentForm').classList.add('hidden');
});

// SAVE EQUIPMENT
$('equipmentForm').addEventListener('submit', async event => {
    event.preventDefault();

    const id = $('equipmentId').value;

    const data = {
        equipment_name: $('equipmentName').value.trim(),
        description: $('equipmentDescription').value.trim(),
        quantity: Number($('equipmentQuantity').value),
        status: $('equipmentStatus').value
    };

    try {
        await api(id ? `/api/equipment/${id}` : '/api/equipment', {
            method: id ? 'PUT' : 'POST',
            body: JSON.stringify(data)
        });

        $('equipmentForm').classList.add('hidden');
        $('equipmentForm').reset();

        await loadEquipment();
        await loadDashboard();

        notify(id ? 'Equipment updated successfully.' : 'Equipment added successfully.');

    } catch (error) {
        $('equipmentMessage').textContent = error.message;
    }
});

// VIEW, EDIT AND DELETE EQUIPMENT
$('equipmentTable').addEventListener('click', async event => {
    const viewId = event.target.dataset.view;
    const editId = event.target.dataset.edit;
    const deleteId = event.target.dataset.delete;

    // VIEW EQUIPMENT DETAILS
    if (viewId) {
        const item = equipmentCache.find(
            equipment => equipment.equipment_id === Number(viewId)
        );

        if (!item) return;

        alert(
            `Equipment Details\n\n` +
            `Name: ${item.equipment_name}\n` +
            `Description: ${item.description || '-'}\n` +
            `Total Quantity: ${item.quantity}\n` +
            `Available Quantity: ${item.available_quantity}\n` +
            `Status: ${item.status}`
        );

        return;
    }

    // EDIT EQUIPMENT
    if (editId) {
        const item = equipmentCache.find(
            equipment => equipment.equipment_id === Number(editId)
        );

        if (!item) return;

        $('equipmentId').value = item.equipment_id;
        $('equipmentName').value = item.equipment_name;
        $('equipmentDescription').value = item.description || '';
        $('equipmentQuantity').value = item.quantity;
        $('equipmentStatus').value = item.status;
        $('equipmentFormTitle').textContent = 'Edit Equipment';
        $('equipmentForm').classList.remove('hidden');

        return;
    }

    // DELETE EQUIPMENT
    if (deleteId && confirm('Are you sure you want to delete this equipment?')) {
        try {
            await api(`/api/equipment/${deleteId}`, { method: 'DELETE' });
            await loadEquipment();
            await loadDashboard();
            notify('Equipment deleted successfully.');
        } catch (error) {
            notify(error.message);
        }
    }
});

// SUBMIT BORROWING REQUEST
$('borrowForm').addEventListener('submit', async event => {
    event.preventDefault();

    const data = {
        equipment_id: Number($('borrowEquipment').value),
        quantity: Number($('borrowQuantity').value),
        return_date: $('returnDate').value,
        purpose: $('borrowPurpose').value.trim()
    };

    try {
        await api('/api/borrow', {
            method: 'POST',
            body: JSON.stringify(data)
        });

        $('borrowForm').reset();
        $('borrowMessage').textContent = 'Request submitted successfully.';

        await loadBorrowings();
        await loadDashboard();

    } catch (error) {
        $('borrowMessage').textContent = error.message;
    }
});

// APPROVE, REJECT AND RETURN
$('borrowingTable').addEventListener('click', async event => {
    const approveId = event.target.dataset.approve;
    const rejectId = event.target.dataset.reject;
    const returnId = event.target.dataset.return;

    try {
        if (approveId) {
            await api(`/api/borrowings/${approveId}/approve`, {
                method: 'PATCH'
            });
            notify('Borrowing request approved.');
        }

        if (rejectId) {
            await api(`/api/borrowings/${rejectId}/reject`, {
                method: 'PATCH'
            });
            notify('Borrowing request rejected.');
        }

        if (returnId) {
            if (!confirm('Confirm that the equipment has been returned?')) return;

            await api(`/api/borrowings/${returnId}/return`, {
                method: 'PATCH'
            });
            notify('Equipment return recorded.');
        }

        await loadBorrowings();
        await loadEquipment();
        await loadDashboard();

    } catch (error) {
        notify(error.message);
    }
});

// REFRESH BORROWINGS
$('refreshBorrowings').addEventListener('click', loadBorrowings);

// RESTORE EXISTING SESSION AFTER PAGE REFRESH
(async function restoreSession() {
    try {
        const user = await api('/api/me');
        showApp(user);
    } catch {
        showLogin();
    }
})();
