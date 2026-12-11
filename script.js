let allObjects = [];
let selectedObjectId = '71';
let activeCategory = 'all';

async function loadObjects() {
    let response = await fetch('/api/objects');
    if (response.ok) {
        allObjects = await response.json();
        renderPins();
        applyFilters();

        let current = allObjects.find(item => item.id === selectedObjectId) || allObjects[0];
        if (current) {
            selectObject(current.id);
        }
    }
}

function renderPins() {
    let container = document.getElementById('pins-container');
    container.innerHTML = '';

    allObjects.forEach(obj => {
        if (!obj.pin_top || !obj.pin_left) return;

        let btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'map-pin' + (obj.status === 'booked' ? ' booked' : '') + (obj.id === selectedObjectId ? ' active' : '');
        btn.style.top = obj.pin_top;
        btn.style.left = obj.pin_left;
        btn.innerText = obj.id;
        btn.title = `Объект № ${obj.id} — ${obj.price_formatted}`;
        btn.onclick = () => selectObject(obj.id);
        container.appendChild(btn);
    });
}

function selectObject(id) {
    let obj = allObjects.find(item => item.id === id);
    if (!obj) return;

    selectedObjectId = obj.id;

    document.getElementById('card-number').innerText = 'Объект № ' + obj.id;
    document.getElementById('card-price').innerText = obj.price_formatted;
    document.getElementById('card-per-sotka').innerText = obj.per_sotka + ' за единицу площади';
    document.getElementById('card-area').innerText = obj.area_formatted;
    document.getElementById('card-cad').innerText = obj.cad_number;
    document.getElementById('card-desc').innerText = obj.description;

    let statusEl = document.getElementById('card-status');
    let bookBtn = document.getElementById('book-btn');

    if (obj.status === 'available') {
        statusEl.innerText = '● Свободен';
        statusEl.className = 'plot-status';
        bookBtn.disabled = false;
        bookBtn.innerText = 'Забронировать';
    } else {
        statusEl.innerText = '● Забронирован';
        statusEl.className = 'plot-status booked';
        bookBtn.disabled = true;
        bookBtn.innerText = 'Объект недоступен';
    }

    renderPins();
}

function setupCoordinateHelper() {
    let planMap = document.getElementById('plan-map');
    planMap.addEventListener('click', function (event) {
        if (!event.altKey) return;
        let rect = planMap.getBoundingClientRect();
        let leftPercent = (((event.clientX - rect.left) / rect.width) * 100).toFixed(1) + '%';
        let topPercent = (((event.clientY - rect.top) / rect.height) * 100).toFixed(1) + '%';
        console.log(`Координаты метки: "pin_top": "${topPercent}", "pin_left": "${leftPercent}"`);
    });
}

function setCategory(category, btnElement) {
    activeCategory = category;
    let buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    btnElement.classList.add('active');
    applyFilters();
}

function applyFilters() {
    let searchText = document.getElementById('search-input').value.toLowerCase();
    let sortValue = document.getElementById('sort-select').value;

    let filtered = allObjects.filter(obj => {
        let matchCategory = activeCategory === 'all' || obj.size_category === activeCategory;
        let matchSearch = obj.id.toLowerCase().includes(searchText) || obj.description.toLowerCase().includes(searchText);
        return matchCategory && matchSearch;
    });

    if (sortValue === 'price-asc') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'price-desc') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortValue === 'area-desc') {
        filtered.sort((a, b) => b.area - a.area);
    }

    renderCards(filtered);
}

function renderCards(list) {
    let grid = document.getElementById('objects-grid');
    grid.innerHTML = '';

    list.forEach(obj => {
        let card = document.createElement('div');
        card.className = 'object-card';
        card.onclick = () => {
            selectObject(obj.id);
            openDetailsModal(obj.id);
        };

        let badgeClass = obj.status === 'booked' ? 'card-badge booked' : 'card-badge';
        let badgeText = obj.status === 'booked' ? 'Забронирован' : 'Свободен';

        card.innerHTML = `
            <div>
                <span class="${badgeClass}">${badgeText}</span>
                <img src="${obj.image}" alt="Объект ${obj.id}">
                <h3>Объект № ${obj.id}</h3>
                <p>Площадь: ${obj.area_formatted} • ${obj.description}</p>
            </div>
            <div class="object-card-footer">
                <span class="object-price">${obj.price_formatted}</span>
                <span class="card-more-link">Подробнее →</span>
            </div>
        `;
        grid.appendChild(card);
    });
}

function openDetailsModal(id) {
    let obj = allObjects.find(item => item.id === id);
    if (!obj) return;

    selectedObjectId = obj.id;

    document.getElementById('detail-img').src = obj.image;
    document.getElementById('detail-title').innerText = 'Объект № ' + obj.id;
    document.getElementById('detail-price').innerText = obj.price_formatted;
    document.getElementById('detail-full-desc').innerText = obj.full_description || obj.description;
    document.getElementById('detail-area').innerText = obj.area_formatted;
    document.getElementById('detail-sotka').innerText = obj.per_sotka;
    document.getElementById('detail-cad').innerText = obj.cad_number;
    document.getElementById('detail-comm').innerText = obj.communications || 'По границе';
    document.getElementById('detail-relief').innerText = obj.relief || 'Ровный';

    let badge = document.getElementById('detail-badge');
    let bookBtn = document.getElementById('detail-book-btn');

    if (obj.status === 'available') {
        badge.innerText = 'Свободен';
        badge.className = 'detail-status-badge';
        bookBtn.disabled = false;
        bookBtn.innerText = 'Оформить бронь';
    } else {
        badge.innerText = 'Забронирован';
        badge.className = 'detail-status-badge booked';
        bookBtn.disabled = true;
        bookBtn.innerText = 'Недоступен';
    }

    document.getElementById('details-modal').style.display = 'flex';
}

function closeDetailsModal() {
    document.getElementById('details-modal').style.display = 'none';
}

function showOnPlanFromDetails() {
    closeDetailsModal();
    selectObject(selectedObjectId);
    document.getElementById('plan').scrollIntoView({ behavior: 'smooth' });
}

function proceedToBookingFromDetails() {
    closeDetailsModal();
    openBookingModal();
}

function changePhoto(element, imagePath) {
    document.getElementById('main-photo').src = imagePath;
    let thumbs = document.querySelectorAll('.thumb');
    thumbs.forEach(item => item.classList.remove('active'));
    element.classList.add('active');
}

function openBookingModal() {
    clearFormErrors();
    document.getElementById('modal-title').innerText = 'Бронирование: Объект № ' + selectedObjectId;
    document.getElementById('booking-modal').style.display = 'flex';
}

function closeBookingModal() {
    document.getElementById('booking-modal').style.display = 'none';
}

function handleBackdropClick(event, modalId) {
    if (event.target.id === modalId) {
        document.getElementById(modalId).style.display = 'none';
    }
}

function setupPhoneMask() {
    let phoneInput = document.getElementById('client-phone');

    phoneInput.addEventListener('input', function () {
        let digits = phoneInput.value.replace(/\D/g, '');

        if (digits.startsWith('8')) {
            digits = '7' + digits.slice(1);
        } else if (digits.length > 0 && !digits.startsWith('7')) {
            digits = '7' + digits;
        }

        digits = digits.substring(0, 11);

        let formatted = '';
        if (digits.length > 0) {
            formatted = '+7';
        }
        if (digits.length > 1) {
            formatted += ' (' + digits.substring(1, 4);
        }
        if (digits.length >= 4) {
            formatted += ') ' + digits.substring(4, 7);
        }
        if (digits.length >= 7) {
            formatted += '-' + digits.substring(7, 9);
        }
        if (digits.length >= 9) {
            formatted += '-' + digits.substring(9, 11);
        }

        phoneInput.value = formatted;
    });
}

function clearFormErrors() {
    document.getElementById('client-name').classList.remove('input-error');
    document.getElementById('client-phone').classList.remove('input-error');
    document.getElementById('name-error').innerText = '';
    document.getElementById('phone-error').innerText = '';
}

function validateBookingForm() {
    clearFormErrors();
    let isValid = true;

    let nameInput = document.getElementById('client-name');
    let phoneInput = document.getElementById('client-phone');

    let nameVal = nameInput.value.trim();
    let phoneDigits = phoneInput.value.replace(/\D/g, '');

    if (nameVal.length < 2) {
        nameInput.classList.add('input-error');
        document.getElementById('name-error').innerText = 'Введите имя (минимум 2 символа)';
        isValid = false;
    }

    if (phoneDigits.length !== 11) {
        phoneInput.classList.add('input-error');
        document.getElementById('phone-error').innerText = 'Введите полный номер телефона из 11 цифр';
        isValid = false;
    }

    return isValid;
}

async function submitBooking(event) {
    event.preventDefault();

    if (!validateBookingForm()) {
        return;
    }

    let clientName = document.getElementById('client-name').value.trim();
    let clientPhone = document.getElementById('client-phone').value.trim();

    let response = await fetch('/api/book', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            plot_id: selectedObjectId,
            name: clientName,
            phone: clientPhone
        })
    });

    if (response.ok) {
        alert('Заявка принята, статус объекта обновлён!');
        document.getElementById('client-name').value = '';
        document.getElementById('client-phone').value = '';
        closeBookingModal();
        await loadObjects();
    } else {
        let errorData = await response.json();
        alert(errorData.detail || 'Ошибка при оформлении заявки');
    }
}

setupCoordinateHelper();
setupPhoneMask();
loadObjects();
