// Año dinámico
document.getElementById('year').textContent = new Date().getFullYear();

const catCards = document.querySelectorAll('.cat-card');
const filterButtons = document.querySelectorAll('[data-btn-filter]');
const items = document.querySelectorAll('#menuList > div[data-category]');
const searchInput = document.getElementById('search');
const noResults = document.getElementById('noResults');

// Variables del carrito
let cart = JSON.parse(localStorage.getItem('sushiCart')) || [];
const cartFloatingBtn = document.getElementById('cartFloatingBtn');
const cartItemCount = document.getElementById('cartItemCount');
const cartModal = new bootstrap.Modal(document.getElementById('cartModal'));

function applyFilters(){
    const activeBtn = document.querySelector('[data-btn-filter].active');
    const category = activeBtn ? activeBtn.dataset.btnFilter : 'all';
    const term = searchInput.value.trim().toLowerCase();
    let visibles = 0;

    items.forEach(el=>{
    const cat = el.dataset.category;
    const text = el.textContent.toLowerCase();
    const matchCat = category === 'all' || cat === category;
    const matchTerm = term === '' || text.includes(term);
    if(matchCat && matchTerm){
        el.style.display = '';
        visibles++;
    } else {
        el.style.display = 'none';
    }
});
noResults.style.display = visibles ? 'none':'block';
}

filterButtons.forEach(btn=>{
btn.addEventListener('click',()=>{
    filterButtons.forEach(b=>b.classList.remove('active','btn-light'));
    btn.classList.add('active','btn-light');
    applyFilters();
});
});

searchInput.addEventListener('input',applyFilters);

catCards.forEach(card=>{
    card.addEventListener('click',()=>{
    const filter = card.dataset.filter;
    const btn = document.querySelector('[data-btn-filter="'+filter+'"]');
    if(btn){
        btn.click();
        document.querySelector('#menu').scrollIntoView({behavior:'smooth', block:'start'});
    }
    });
});

// FUNCIONES DEL CARRITO
function saveCart() {
    localStorage.setItem('sushiCart', JSON.stringify(cart));
}

function updateCartDisplay() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartItemCount.textContent = totalItems;
    
    if (totalItems > 0) {
        cartFloatingBtn.style.display = 'block';
    } else {
        cartFloatingBtn.style.display = 'none';
    }
    
    updateCartModal();
}

function addToCart(productData) {
    const existingItem = cart.find(item => item.name === productData.name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: productData.name,
            price: parseFloat(productData.price),
            category: productData.category,
            description: productData.description,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartDisplay();
}

function removeFromCart(productName) {
    cart = cart.filter(item => item.name !== productName);
    saveCart();
    updateCartDisplay();
}

function updateQuantity(productName, newQuantity) {
    const item = cart.find(item => item.name === productName);
    if (item) {
        if (newQuantity <= 0) {
            removeFromCart(productName);
        } else {
            item.quantity = newQuantity;
            saveCart();
            updateCartDisplay();
        }
    }
}

function getCartTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function formatChileanPrice(price) {
    return '$' + Math.round(price).toLocaleString('es-CL');
}

function sendOrderToWhatsApp() {
    // Número de WhatsApp del restaurante (Chile)
    const phoneNumber = "56971307840"; // Número chileno del restaurante
    
    // Crear mensaje del pedido
    let message = "*NUEVO PEDIDO - SUSHI HOUSE*\n\n";
    message += "*Detalles del pedido:*\n";
    
    cart.forEach((item, index) => {
            message += `${index + 1}. *${item.name}* (${item.category})\n`;
            message += `   Descripcion: ${item.description}\n`;
            message += `   Precio: ${formatChileanPrice(item.price)} x ${item.quantity} = ${formatChileanPrice(item.price * item.quantity)}\n\n`;
        });
        
        message += `*TOTAL: ${formatChileanPrice(getCartTotal())}*\n\n`;
    message += "Por favor confirmen la disponibilidad y tiempo de entrega.\n";
    message += "Gracias!";
    
    // Codificar el mensaje para URL
    const encodedMessage = encodeURIComponent(message);
    
    // Crear URL de WhatsApp
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    
    // Abrir WhatsApp
    window.open(whatsappURL, '_blank');
}

function updateCartModal() {
    const cartEmpty = document.getElementById('cartEmpty');
    const cartItems = document.getElementById('cartItems');
    const cartItemsList = document.getElementById('cartItemsList');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (cart.length === 0) {
        cartEmpty.style.display = 'block';
        cartItems.style.display = 'none';
        checkoutBtn.disabled = true;
    } else {
        cartEmpty.style.display = 'none';
        cartItems.style.display = 'block';
        checkoutBtn.disabled = false;
        
        // Limpiar lista actual
        cartItemsList.innerHTML = '';
        
        // Agregar cada item del carrito
        cart.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'col-12';
            itemElement.innerHTML = `
                <div class="d-flex align-items-center bg-secondary bg-opacity-25 rounded p-3">
                    <div class="flex-grow-1">
                        <h6 class="mb-1 text-white">${item.name}</h6>
                        <p class="small text-white-50 mb-0">${item.description}</p>
                        <span class="badge badge-cat">${item.category}</span>
                    </div>
                    <div class="d-flex align-items-center gap-2">
                        <button class="btn btn-sm btn-outline-light" onclick="updateQuantity('${item.name}', ${item.quantity - 1})">-</button>
                        <span class="text-white fw-bold">${item.quantity}</span>
                        <button class="btn btn-sm btn-outline-light" onclick="updateQuantity('${item.name}', ${item.quantity + 1})">+</button>
                    </div>
                    <div class="text-end ms-3">
                        <div class="text-warning fw-bold">${formatChileanPrice(item.price * item.quantity)}</div>
                        <button class="btn btn-sm btn-outline-danger mt-1" onclick="removeFromCart('${item.name}')">
                            🗑️
                        </button>
                    </div>
                </div>
            `;
            cartItemsList.appendChild(itemElement);
        });
        
        cartTotal.textContent = formatChileanPrice(getCartTotal());
    }
}

// Event listeners para botones agregar
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('add-to-cart')) {
        const btn = e.target;
        const productData = {
            name: btn.dataset.name,
            price: btn.dataset.price,
            category: btn.dataset.category,
            description: btn.dataset.description
        };
        
        addToCart(productData);
        
        // Feedback visual
        btn.textContent = 'Añadido ✓';
        btn.disabled = true;
        setTimeout(() => {
            btn.textContent = 'Agregar';
            btn.disabled = false;
        }, 1000);
    }
});

// Event listener para botón flotante del carrito
cartFloatingBtn.addEventListener('click', () => {
    cartModal.show();
});

// Event listener para finalizar pedido
document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (cart.length > 0) {
        sendOrderToWhatsApp();
        
        // Limpiar carrito después de enviar
        cart = [];
        saveCart();
        updateCartDisplay();
        cartModal.hide();
        
        // Mostrar mensaje de confirmación
        setTimeout(() => {
            alert('🍣 ¡Pedido enviado por WhatsApp! Te contactaremos pronto para confirmar tu orden.');
        }, 500);
    }
});

// FUNCIONES DEL FORMULARIO DE RESERVA
function setMinDate() {
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    document.getElementById('reservationDate').min = formattedDate;
}

function sendReservationToWhatsApp(formData) {
    // Número de WhatsApp del restaurante (Chile)
    const phoneNumber = "56971307840";
    
    // Crear mensaje de reserva
    let message = "*NUEVA RESERVA - SUSHI HOUSE*\n\n";
    message += "*Datos de la reserva:*\n";
    message += `*Nombre:* ${formData.name}\n`;
    message += `*Email:* ${formData.email}\n`;
    message += `*Fecha:* ${formData.date}\n`;
    message += `*Hora:* ${formData.time}\n`;
    message += `*Numero de personas:* ${formData.people}\n`;
    
    if (formData.message.trim()) {
        message += `*Mensaje:* ${formData.message}\n`;
    }
    
    // Si hay productos en el carrito, incluirlos
    if (cart.length > 0) {
        message += "\n*PEDIDO INCLUIDO:*\n";
        cart.forEach((item, index) => {
            message += `${index + 1}. *${item.name}* x${item.quantity} - ${formatChileanPrice(item.price * item.quantity)}\n`;
        });
        message += `*Total del pedido: ${formatChileanPrice(getCartTotal())}*\n`;
    }
    
    message += "\nPor favor confirmen disponibilidad de mesa";
    if (cart.length > 0) {
        message += " y pedido";
    }
    message += ".\nGracias!";
    
    // Codificar el mensaje para URL
    const encodedMessage = encodeURIComponent(message);
    
    // Crear URL de WhatsApp
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    
    // Abrir WhatsApp
    window.open(whatsappURL, '_blank');
}

function validateForm() {
    const name = document.getElementById('customerName').value.trim();
    const email = document.getElementById('customerEmail').value.trim();
    const date = document.getElementById('reservationDate').value;
    const time = document.getElementById('reservationTime').value;
    const people = document.getElementById('peopleCount').value;
    
    if (!name || !email || !date || !time || !people) {
        alert('⚠️ Por favor, completa todos los campos obligatorios.');
        return false;
    }
    
    // Validar que la fecha no sea anterior a hoy
    const today = new Date();
    const todayString = today.getFullYear() + '-' + 
                       String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                       String(today.getDate()).padStart(2, '0');
    
    if (date < todayString) {
        alert('⚠️ La fecha de reserva no puede ser anterior al día de hoy.');
        return false;
    }
    
    // Validar email básico
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('⚠️ Por favor, ingresa un email válido.');
        return false;
    }
    
    // Validar número de personas
    if (people < 1 || people > 20) {
        alert('⚠️ El número de personas debe estar entre 1 y 20.');
        return false;
    }
    
    // Validar horario de apertura (12:00 - 23:30)
    const selectedTime = time.split(':');
    const selectedHour = parseInt(selectedTime[0]);
    const selectedMinute = parseInt(selectedTime[1]);
    
    // Convertir a minutos para facilitar comparación
    const selectedTotalMinutes = selectedHour * 60 + selectedMinute;
    const openingMinutes = 12 * 60; // 12:00
    const closingMinutes = 23 * 60 + 30; // 23:30
    
    if (selectedTotalMinutes < openingMinutes || selectedTotalMinutes > closingMinutes) {
        alert('⚠️ La hora de reserva debe estar entre 12:00 y 23:30 (horario de apertura).');
        return false;
    }
    
    return true;
}

// Event listener para el formulario de reserva
document.getElementById('reservationForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }
    
    const formData = {
        name: document.getElementById('customerName').value.trim(),
        email: document.getElementById('customerEmail').value.trim(),
        date: document.getElementById('reservationDate').value,
        time: document.getElementById('reservationTime').value,
        people: document.getElementById('peopleCount').value,
        message: document.getElementById('customerMessage').value.trim()
    };
    
    // Enviar por WhatsApp
    sendReservationToWhatsApp(formData);
    
    // Limpiar formulario
    document.getElementById('reservationForm').reset();
    document.getElementById('peopleCount').value = '2'; // Restaurar valor por defecto
    
    // Mostrar mensaje de confirmación
    setTimeout(() => {
        alert('📱 ¡Reserva enviada por WhatsApp! Te contactaremos pronto para confirmar.');
    }, 500);
    
    // Nota: NO limpiamos el carrito aquí, solo en el checkout del pedido
});

// Inicializar
updateCartDisplay();
setMinDate();