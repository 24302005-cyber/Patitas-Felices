// URL de la API - cambia esto por tu URL cuando subas la API
const API_URL = 'http://localhost:3000/api';

// Datos de animales (backup por si la API no funciona)
const animalsDataBackup = [
    {
        id: 1,
        name: "Luna",
        species: "perro",
        age: 2,
        status: "available",
        image: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=300&h=200&fit=crop",
        description: "Luna es una perrita juguetona de 2 años. Le encanta correr y jugar con niños."
    },
    {
        id: 2,
        name: "Simón",
        species: "gato",
        age: 4,
        status: "available",
        image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=300&h=200&fit=crop",
        description: "Simón es un gato tranquilo de 4 años. Perfecto para un hogar calmado."
    },
    {
        id: 3,
        name: "Rocky",
        species: "perro",
        age: 1,
        status: "adopted",
        image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=300&h=200&fit=crop",
        description: "Rocky ya encontró su hogar feliz. ¡Gracias a su nueva familia!"
    },
    {
        id: 4,
        name: "Mía",
        species: "gato",
        age: 0.5,
        status: "available",
        image: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=300&h=200&fit=crop",
        description: "Mía es una gatita curiosa de 6 meses. Le encanta explorar y jugar."
    },
    {
        id: 5,
        name: "Max",
        species: "perro",
        age: 5,
        status: "available",
        image: "https://images.unsplash.com/photo-1517423447168-cb804aafa6e0?w=300&h=200&fit=crop",
        description: "Max es un perro adulto muy cariñoso. Ideal para personas mayores."
    },
    {
        id: 6,
        name: "Nala",
        species: "gato",
        age: 3,
        status: "adopted",
        image: "https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=300&h=200&fit=crop",
        description: "Nala ya tiene una familia que la adora. ¡Felicidades!"
    }
];

// Función para hacer peticiones a la API
async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error fetching API:', error);
        return null;
    }
}

// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', function() {
    initializeMenu();
    
    // Cargar animales según la página
    if (document.getElementById('featured-animals')) {
        loadFeaturedAnimals();
        updateStats();
    }
    
    if (document.getElementById('animals-grid')) {
        loadAllAnimals();
        initializeFilters();
    }
    
    // Inicializar modales
    initializeModals();
    
    // Inicializar formularios
    initializeForms();
});

// Menú responsive
function initializeMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');
    
    if (menuToggle && nav) {
        menuToggle.addEventListener('click', function() {
            nav.classList.toggle('nav-open');
        });
    }
}

// Cargar animales destacados en la página de inicio
async function loadFeaturedAnimals() {
    const featuredContainer = document.getElementById('featured-animals');
    
    // Mostrar loading
    featuredContainer.innerHTML = '<div class="loading">Cargando animales...</div>';
    
    // Intentar cargar desde la API
    const apiData = await fetchAPI('/animals/featured?limit=3');
    
    if (apiData && apiData.success) {
        featuredContainer.innerHTML = '';
        apiData.data.forEach(animal => {
            featuredContainer.appendChild(createAnimalCard(animal));
        });
    } else {
        // Usar datos locales si la API falla
        console.log('Usando datos locales');
        const availableAnimals = animalsDataBackup.filter(animal => animal.status === 'available');
        const featuredAnimals = availableAnimals.slice(0, 3);
        
        featuredContainer.innerHTML = '';
        featuredAnimals.forEach(animal => {
            featuredContainer.appendChild(createAnimalCard(animal));
        });
    }
}

// Cargar todos los animales en la página de animales
async function loadAllAnimals() {
    const animalsContainer = document.getElementById('animals-grid');
    
    // Mostrar loading
    animalsContainer.innerHTML = '<div class="loading">Cargando animales...</div>';
    
    // Intentar cargar desde la API
    const apiData = await fetchAPI('/animals');
    
    if (apiData && apiData.success) {
        animalsContainer.innerHTML = '';
        apiData.data.forEach(animal => {
            animalsContainer.appendChild(createAnimalCard(animal));
        });
        updateResultsCount(apiData.data.length);
    } else {
        // Usar datos locales si la API falla
        console.log('Usando datos locales');
        animalsContainer.innerHTML = '';
        animalsDataBackup.forEach(animal => {
            animalsContainer.appendChild(createAnimalCard(animal));
        });
        updateResultsCount(animalsDataBackup.length);
    }
}

// Crear tarjeta de animal
function createAnimalCard(animal) {
    const card = document.createElement('div');
    card.className = 'animal-card';
    
    const statusConfig = {
        available: { text: 'Disponible', class: 'available' },
        adopted: { text: 'Adoptado', class: 'adopted' },
        process: { text: 'En Proceso', class: 'process' }
    };
    
    const status = statusConfig[animal.status] || statusConfig.available;
    
    card.innerHTML = `
        <div class="animal-image-container">
            <img src="${animal.image_url || animal.image}" alt="${animal.name}" class="animal-img">
            <span class="animal-status ${status.class}">${status.text}</span>
        </div>
        <div class="animal-info">
            <h3 class="animal-name">${animal.name}</h3>
            <div class="animal-meta">
                <span class="animal-species">${animal.species === 'perro' ? '🐕 Perro' : '🐈 Gato'}</span>
                <span class="animal-age">${animal.age} ${animal.age === 1 ? 'año' : 'años'}</span>
            </div>
            <p class="animal-description">${animal.description}</p>
            ${animal.status === 'available' ? 
                `<button class="btn adopt-btn" onclick="openAdoptionModal('${animal.name}', ${animal.id})">Solicitar Adopción</button>` : 
                `<div class="adopted-message">🎉 ¡Encontró hogar!</div>`
            }
        </div>
    `;
    
    return card;
}

// Actualizar estadísticas
async function updateStats() {
    // Intentar cargar desde la API
    const apiData = await fetchAPI('/animals/stats');
    
    let availableCount, adoptedCount;
    
    if (apiData && apiData.success) {
        availableCount = apiData.data.available;
        adoptedCount = apiData.data.adopted;
    } else {
        // Usar datos locales si la API falla
        availableCount = animalsDataBackup.filter(animal => animal.status === 'available').length;
        adoptedCount = animalsDataBackup.filter(animal => animal.status === 'adopted').length;
    }
    
    const availableCountElement = document.getElementById('available-count');
    const availableCountStats = document.getElementById('available-count-stats');
    const adoptedCountElement = document.getElementById('adopted-count');
    
    if (availableCountElement) availableCountElement.textContent = availableCount;
    if (availableCountStats) availableCountStats.textContent = availableCount;
    if (adoptedCountElement) adoptedCountElement.textContent = adoptedCount;
}

// Filtros
function initializeFilters() {
    const speciesFilter = document.getElementById('species-filter');
    const statusFilter = document.getElementById('status-filter');
    const ageFilter = document.getElementById('age-filter');
    
    if (speciesFilter) speciesFilter.addEventListener('change', applyFilters);
    if (statusFilter) statusFilter.addEventListener('change', applyFilters);
    if (ageFilter) ageFilter.addEventListener('change', applyFilters);
}

async function applyFilters() {
    const species = document.getElementById('species-filter').value;
    const status = document.getElementById('status-filter').value;
    const age = document.getElementById('age-filter').value;
    
    // Construir query string para la API
    const params = new URLSearchParams();
    if (species !== 'all') params.append('species', species);
    if (status !== 'all') params.append('status', status);
    if (age !== 'all') params.append('age', age);
    
    const animalsContainer = document.getElementById('animals-grid');
    const noResults = document.getElementById('no-results');
    
    // Mostrar loading
    animalsContainer.innerHTML = '<div class="loading">Buscando animales...</div>';
    
    // Intentar cargar desde la API con filtros
    const apiData = await fetchAPI(`/animals?${params.toString()}`);
    
    let filteredAnimals = [];
    
    if (apiData && apiData.success) {
        filteredAnimals = apiData.data;
    } else {
        // Usar datos locales si la API falla
        filteredAnimals = animalsDataBackup.filter(animal => {
            const speciesMatch = species === 'all' || animal.species === species;
            const statusMatch = status === 'all' || animal.status === status;
            const ageMatch = age === 'all' || 
                (age === 'young' && animal.age < 3) ||
                (age === 'adult' && animal.age >= 3 && animal.age < 8) ||
                (age === 'senior' && animal.age >= 8);
            
            return speciesMatch && statusMatch && ageMatch;
        });
    }
    
    displayFilteredAnimals(filteredAnimals);
}

function displayFilteredAnimals(animals) {
    const animalsContainer = document.getElementById('animals-grid');
    const noResults = document.getElementById('no-results');
    
    animalsContainer.innerHTML = '';
    
    if (animals.length === 0) {
        noResults.style.display = 'block';
    } else {
        noResults.style.display = 'none';
        animals.forEach(animal => {
            animalsContainer.appendChild(createAnimalCard(animal));
        });
    }
    
    updateResultsCount(animals.length);
}

function updateResultsCount(count) {
    const resultsCount = document.getElementById('results-count');
    if (resultsCount) {
        resultsCount.textContent = count;
    }
}

function clearFilters() {
    document.getElementById('species-filter').value = 'all';
    document.getElementById('status-filter').value = 'all';
    document.getElementById('age-filter').value = 'all';
    applyFilters();
}

// Inicializar formularios
function initializeForms() {
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }
}

// Manejar formulario de contacto
async function handleContactForm(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    const contactData = {
        name: formData.get('name'),
        email: formData.get('email'),
        subject: formData.get('subject'),
        message: formData.get('message')
    };
    
    // Validación básica
    if (!contactData.name || !contactData.email || !contactData.message) {
        alert('Por favor completa todos los campos requeridos');
        return;
    }
    
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    
    try {
        submitButton.textContent = 'Enviando...';
        submitButton.disabled = true;
        
        // Enviar a la API
        const response = await fetch(`${API_URL}/contact`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(contactData)
        });
        
        if (response.ok) {
            alert('¡Mensaje enviado exitosamente! Te contactaremos pronto.');
            form.reset();
        } else {
            throw new Error('Error al enviar el mensaje');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al enviar el mensaje. Por favor intenta de nuevo.');
    } finally {
        submitButton.textContent = originalText;
        submitButton.disabled = false;
    }
}

// Manejar formulario de adopción (en el modal)
async function submitAdoptionForm(animalId, formData) {
    try {
        const adoptionData = {
            animal_id: animalId,
            full_name: formData.get('full_name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            family_members: parseInt(formData.get('family_members')),
            has_pets: formData.get('has_pets') === 'yes',
            pet_experience: formData.get('pet_experience'),
            home_type: formData.get('home_type'),
            has_yard: formData.get('has_yard') === 'yes',
            notes: formData.get('notes')
        };
        
        const response = await fetch(`${API_URL}/adoptions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(adoptionData)
        });
        
        if (response.ok) {
            return { success: true, message: 'Solicitud enviada exitosamente' };
        } else {
            throw new Error('Error al enviar la solicitud');
        }
    } catch (error) {
        console.error('Error:', error);
        return { success: false, message: 'Error al enviar la solicitud' };
    }
}

// Modales
function initializeModals() {
    // Cerrar modal al hacer clic fuera
    document.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal-overlay')) {
            event.target.style.display = 'none';
        }
    });
}

function openAdoptionModal(animalName, animalId) {
    const modal = document.getElementById('adoption-modal');
    const modalTitle = document.getElementById('modal-title');
    
    modalTitle.textContent = `Solicitar Adopción de ${animalName}`;
    
    // Crear formulario dinámico si no existe
    let form = modal.querySelector('.adoption-form');
    if (!form) {
        form = createAdoptionForm(animalId);
        modal.querySelector('.modal-content').appendChild(form);
    } else {
        form.dataset.animalId = animalId;
    }
    
    modal.style.display = 'flex';
}

function createAdoptionForm(animalId) {
    const form = document.createElement('form');
    form.className = 'adoption-form';
    form.dataset.animalId = animalId;
    
    form.innerHTML = `
        <div class="form-group">
            <label for="full_name">Nombre completo *</label>
            <input type="text" id="full_name" name="full_name" required>
        </div>
        
        <div class="form-group">
            <label for="email">Correo electrónico *</label>
            <input type="email" id="email" name="email" required>
        </div>
        
        <div class="form-group">
            <label for="phone">Teléfono</label>
            <input type="tel" id="phone" name="phone">
        </div>
        
        <div class="form-group">
            <label for="address">Dirección *</label>
            <textarea id="address" name="address" required></textarea>
        </div>
        
        <div class="form-group">
            <label for="family_members">Miembros de la familia</label>
            <input type="number" id="family_members" name="family_members" min="1" value="1">
        </div>
        
        <div class="form-group">
            <label>¿Tienes otras mascotas?</label>
            <div class="radio-group">
                <label><input type="radio" name="has_pets" value="yes"> Sí</label>
                <label><input type="radio" name="has_pets" value="no" checked> No</label>
            </div>
        </div>
        
        <div class="form-group">
            <label for="home_type">Tipo de vivienda</label>
            <select id="home_type" name="home_type">
                <option value="casa">Casa</option>
                <option value="apartamento">Apartamento</option>
                <option value="otro">Otro</option>
            </select>
        </div>
        
        <div class="form-group">
            <label>¿Tienes patio/terraza?</label>
            <div class="radio-group">
                <label><input type="radio" name="has_yard" value="yes"> Sí</label>
                <label><input type="radio" name="has_yard" value="no" checked> No</label>
            </div>
        </div>
        
        <div class="form-group">
            <label for="pet_experience">Experiencia previa con mascotas</label>
            <textarea id="pet_experience" name="pet_experience" placeholder="Cuéntanos sobre tu experiencia con mascotas..."></textarea>
        </div>
        
        <div class="form-group">
            <label for="notes">Comentarios adicionales</label>
            <textarea id="notes" name="notes" placeholder="Algo más que quieras contarnos..."></textarea>
        </div>
        
        <div class="modal-actions">
            <button type="submit" class="btn btn-primary">Enviar Solicitud</button>
            <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
        </div>
    `;
    
    form.addEventListener('submit', async function(event) {
        event.preventDefault();
        const formData = new FormData(form);
        const submitButton = form.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        
        try {
            submitButton.textContent = 'Enviando...';
            submitButton.disabled = true;
            
            const result = await submitAdoptionForm(animalId, formData);
            
            if (result.success) {
                alert('¡Solicitud enviada exitosamente! Te contactaremos pronto.');
                closeModal();
            } else {
                alert(result.message);
            }
        } catch (error) {
            alert('Error al enviar la solicitud. Por favor intenta de nuevo.');
        } finally {
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }
    });
    
    return form;
}

function closeModal() {
    document.getElementById('adoption-modal').style.display = 'none';
    document.getElementById('donation-modal').style.display = 'none';
}

// Donaciones
function showDonationModal() {
    document.getElementById('donation-modal').style.display = 'flex';
}

function closeDonationModal() {
    document.getElementById('donation-modal').style.display = 'none';
}

function processDonation() {
    const customAmount = document.getElementById('custom-amount').value;
    let amount = customAmount;
    
    if (!amount) {
        const activeAmount = document.querySelector('.amount-btn.active');
        if (activeAmount) {
            amount = activeAmount.getAttribute('data-amount');
        }
    }
    
    if (!amount || amount <= 0) {
        alert('Por favor selecciona un monto válido');
        return;
    }
    
    alert(`¡Gracias por tu donación de $${amount}! Serás redirigido al proceso de pago.`);
    closeDonationModal();
}

// Inicializar botones de cantidad
document.addEventListener('click', function(event) {
    if (event.target.classList.contains('amount-btn')) {
        document.querySelectorAll('.amount-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
        document.getElementById('custom-amount').value = '';
    }
});