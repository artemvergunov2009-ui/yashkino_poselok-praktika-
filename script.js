let currentPlot = 'Участок № 71';

function changePhoto(element, imagePath) {
    document.getElementById('main-photo').src = imagePath;
    
    let thumbs = document.querySelectorAll('.thumb');
    thumbs.forEach(item => item.classList.remove('active'));
    element.classList.add('active');
}

function selectPlot(pinElement, number, price, area, perSotka, cadNumber) {
    currentPlot = 'Участок № ' + number;
    
    document.getElementById('card-number').innerText = currentPlot;
    document.getElementById('card-price').innerText = price;
    document.getElementById('card-area').innerText = area;
    document.getElementById('card-per-sotka').innerText = perSotka + ' за сотку';
    document.getElementById('card-cad').innerText = cadNumber;

    let pins = document.querySelectorAll('.map-pin');
    pins.forEach(pin => pin.classList.remove('active'));
    if (pinElement) {
        pinElement.classList.add('active');
    }
}

function selectFromCard(number, price, area, perSotka, cadNumber) {
    selectPlot(null, number, price, area, perSotka, cadNumber);
    document.getElementById('plan').scrollIntoView({ behavior: 'smooth' });
}

function filterPlots(category, btnElement) {
    let buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    btnElement.classList.add('active');

    let cards = document.querySelectorAll('.object-card');
    cards.forEach(card => {
        if (category === 'all' || card.getAttribute('data-size') === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function openModal() {
    document.getElementById('modal-title').innerText = 'Бронирование: ' + currentPlot;
    document.getElementById('booking-modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('booking-modal').style.display = 'none';
}

async function submitBooking(event) {
    event.preventDefault();

    let clientName = document.getElementById('client-name').value;
    let clientPhone = document.getElementById('client-phone').value;

    let response = await fetch('/api/book', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            plot: currentPlot,
            name: clientName,
            phone: clientPhone
        })
    });

    if (response.ok) {
        alert('Заявка на ' + currentPlot + ' отправлена и сохранена на сервере!');
        document.getElementById('client-name').value = '';
        document.getElementById('client-phone').value = '';
        closeModal();
    } else {
        alert('Ошибка при отправке заявки');
    }
}
