// =========================================
// Contacts Application JavaScript
// =========================================

const API_URL = '/api/contacts';
let contacts = [];
let deleteContactId = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadContacts();
    setupFormValidation();
});

// =========================================
// API Functions
// =========================================

async function loadContacts() {
    showLoading(true);
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Ошибка загрузки контактов');
        contacts = await response.json();
        renderContacts();
    } catch (error) {
        showToast('Ошибка загрузки контактов', 'error');
        console.error(error);
    } finally {
        showLoading(false);
    }
}

async function createContact(contact) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contact)
    });
    if (!response.ok) throw new Error('Ошибка создания контакта');
    return await response.json();
}

async function updateContact(id, contact) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...contact, contactId: id })
    });
    if (!response.ok) throw new Error('Ошибка обновления контакта');
}

async function deleteContact(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
    });
    if (!response.ok) throw new Error('Ошибка удаления контакта');
}

// =========================================
// UI Rendering
// =========================================

function renderContacts() {
    const tbody = document.getElementById('contactsBody');
    const emptyState = document.getElementById('emptyState');
    const table = document.getElementById('contactsTable');

    if (contacts.length === 0) {
        table.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    table.style.display = 'table';
    emptyState.style.display = 'none';

    tbody.innerHTML = contacts.map(contact => `
        <tr data-id="${contact.contactId}">
            <td><strong>${escapeHtml(contact.name)}</strong></td>
            <td>${escapeHtml(contact.mobilePhone)}</td>
            <td>${contact.jobTitle ? escapeHtml(contact.jobTitle) : '<span style="color: var(--text-muted)">—</span>'}</td>
            <td>${formatDate(contact.birthDate)}</td>
            <td>
                <div class="actions-cell">
                    <button class="btn-edit" onclick="openEditModal(${contact.contactId})">Изменить</button>
                    <button class="btn-delete" onclick="openDeleteModal(${contact.contactId})">Удалить</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function showLoading(show) {
    const loading = document.getElementById('loadingState');
    const table = document.getElementById('contactsTable');
    const empty = document.getElementById('emptyState');

    if (show) {
        loading.style.display = 'block';
        table.style.display = 'none';
        empty.style.display = 'none';
    } else {
        loading.style.display = 'none';
    }
}

// =========================================
// Modal Functions
// =========================================

function openAddModal() {
    document.getElementById('modalTitle').textContent = 'Добавить контакт';
    document.getElementById('contactForm').reset();
    document.getElementById('contactId').value = '';
    clearErrors();
    openModal('contactModal');
}

function openEditModal(id) {
    const contact = contacts.find(c => c.contactId === id);
    if (!contact) return;

    document.getElementById('modalTitle').textContent = 'Редактировать контакт';
    document.getElementById('contactId').value = contact.contactId;
    document.getElementById('name').value = contact.name;
    document.getElementById('mobilePhone').value = contact.mobilePhone;
    document.getElementById('jobTitle').value = contact.jobTitle || '';
    document.getElementById('birthDate').value = formatDateForInput(contact.birthDate);
    clearErrors();
    openModal('contactModal');
}

function openDeleteModal(id) {
    const contact = contacts.find(c => c.contactId === id);
    if (!contact) return;

    deleteContactId = id;
    document.getElementById('deleteContactName').textContent = contact.name;
    openModal('deleteModal');
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('contactModal').classList.remove('active');
    document.body.style.overflow = '';
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    document.body.style.overflow = '';
    deleteContactId = null;
}

// =========================================
// Form Handling & Validation
// =========================================

function setupFormValidation() {
    const form = document.getElementById('contactForm');
    const inputs = form.querySelectorAll('input[type="text"], input[type="tel"], input[type="date"]');

    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => {
            if (input.classList.contains('error')) {
                validateField(input);
            }
        });
    });
}

function validateField(input) {
    const value = input.value.trim();
    const errorElement = document.getElementById(`${input.id}Error`);
    let error = '';

    switch (input.id) {
        case 'name':
            if (!value) {
                error = 'Имя обязательно для заполнения';
            } else if (value.length < 2) {
                error = 'Имя должно содержать минимум 2 символа';
            } else if (value.length > 100) {
                error = 'Имя не должно превышать 100 символов';
            }
            break;

        case 'mobilePhone':
            if (!value) {
                error = 'Телефон обязателен для заполнения';
            } else if (!/^[\+]?[\d\s\-\(\)]{10,20}$/.test(value)) {
                error = 'Введите корректный номер телефона (10-20 цифр)';
            }
            break;

        case 'jobTitle':
            if (value && value.length > 100) {
                error = 'Должность не должна превышать 100 символов';
            }
            break;

        case 'birthDate':
            if (!value) {
                error = 'Введите дату рождения';
            } else {
                const date = new Date(value);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                
                if (isNaN(date.getTime())) {
                    error = 'Введите корректную дату';
                } else if (date > today) {
                    error = 'Введите корректную дату рождения';
                } else if (date < new Date('1900-01-01')) {
                    error = 'Введите корректную дату рождения';
                }
            }
            break;
    }

    if (error) {
        input.classList.add('error');
        errorElement.textContent = error;
        return false;
    } else {
        input.classList.remove('error');
        errorElement.textContent = '';
        return true;
    }
}

function validateForm() {
    const name = document.getElementById('name');
    const phone = document.getElementById('mobilePhone');
    const birthDate = document.getElementById('birthDate');

    const isNameValid = validateField(name);
    const isPhoneValid = validateField(phone);
    const isBirthDateValid = validateField(birthDate);
    validateField(document.getElementById('jobTitle'));

    return isNameValid && isPhoneValid && isBirthDateValid;
}

function clearErrors() {
    document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
}

async function saveContact(event) {
    event.preventDefault();

    if (!validateForm()) {
        const saveBtn = document.getElementById('saveBtn');
        saveBtn.classList.remove('btn-shake');
        // Trigger reflow to restart animation
        void saveBtn.offsetWidth;
        saveBtn.classList.add('btn-shake');
        return;
    }

    const id = document.getElementById('contactId').value;
    const contact = {
        name: document.getElementById('name').value.trim(),
        mobilePhone: document.getElementById('mobilePhone').value.trim(),
        jobTitle: document.getElementById('jobTitle').value.trim() || null,
        birthDate: document.getElementById('birthDate').value
    };

    try {
        document.getElementById('saveBtn').disabled = true;
        document.getElementById('saveBtn').textContent = 'Сохранение...';

        if (id) {
            await updateContact(parseInt(id), contact);
            showToast('Контакт успешно обновлён', 'success');
        } else {
            await createContact(contact);
            showToast('Контакт успешно создан', 'success');
        }

        closeModal();
        await loadContacts();
    } catch (error) {
        showToast(error.message, 'error');
        console.error(error);
    } finally {
        document.getElementById('saveBtn').disabled = false;
        document.getElementById('saveBtn').textContent = 'Сохранить';
    }
}

async function confirmDelete() {
    if (!deleteContactId) return;

    try {
        await deleteContact(deleteContactId);
        showToast('Контакт успешно удалён', 'success');
        closeDeleteModal();
        await loadContacts();
    } catch (error) {
        showToast(error.message, 'error');
        console.error(error);
    }
}

// =========================================
// Utility Functions
// =========================================

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function formatDateForInput(dateString) {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
}

// =========================================
// Toast Notifications
// =========================================

function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
        <span>${escapeHtml(message)}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
