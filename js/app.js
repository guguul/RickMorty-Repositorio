document.addEventListener('DOMContentLoaded', () => {
    // Referencias al DOM
    const viewContainer = document.getElementById('view-container');
    const navItems = document.querySelectorAll('.nav-item[data-view]');
    const themeToggle = document.getElementById('theme-toggle');
    const modal = document.getElementById('details-modal');
    const modalContent = document.getElementById('modal-content');
    const modalBody = document.getElementById('modal-body');
    const closeModal = document.getElementById('close-modal');

    // Estado global
    let currentData = [];
    let currentView = '';

    // Manejo de Tema Claro/Oscuro
    const isLightMode = localStorage.getItem('theme') === 'light';
    if (isLightMode) document.body.classList.add('light-mode');

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        const theme = document.body.classList.contains('light-mode') ? 'light' : 'dark';
        localStorage.setItem('theme', theme);
    });

    // Navegación
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active from all
            navItems.forEach(n => n.classList.remove('active'));
            // Add active to current
            item.classList.add('active');

            const view = item.getAttribute('data-view');
            loadView(view);
        });
    });

    // Set active on load
    const initialNav = document.querySelector('.nav-item[data-view="home"]');
    if (initialNav) initialNav.classList.add('active');

    // Cargar Vista
    async function loadView(view) {
        currentView = view;
        viewContainer.innerHTML = '<div class="text-center mt-10"><h2 class="text-2xl">Cargando...</h2></div>';
        
        if (view === 'home') {
            await renderHome();
        } else if (view === 'characters') {
            await renderTable('character');
        } else if (view === 'episodes') {
            await renderTable('episode');
        } else if (view === 'search') {
            renderSearch();
        }
    }

    // Render Home (Netflix Style Carousel)
    async function renderHome() {
        const characters = await window.ApiService.fetchCharacters();
        const episodes = await window.ApiService.fetchEpisodes();

        viewContainer.innerHTML = `
            <h1 class="text-3xl font-bold mb-6">Inicio</h1>
            
            <h2 class="text-xl font-semibold mb-4 mt-8">Personajes Destacados</h2>
            <div class="carousel-container">
                ${characters.map(c => `
                    <div class="card flex-shrink-0" onclick="app.showDetails('character', ${c.id})">
                        <img src="${c.image || 'https://via.placeholder.com/250x250?text=No+Image'}" alt="${c.name}">
                        <div class="card-content">
                            <h3 class="font-bold text-lg mb-1 truncate">${c.name}</h3>
                            <div class="text-xs text-gray-400 space-y-1">
                                <p><span class="font-semibold text-white">ID:</span> ${c.id}</p>
                                <p><span class="font-semibold text-white">Especie:</span> ${c.species}</p>
                                <p><span class="font-semibold text-white">Género:</span> ${c.gender}</p>
                                <p><span class="font-semibold text-white">Tipo:</span> ${c.type || 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>

            <h2 class="text-xl font-semibold mb-4 mt-8">Episodios Recientes</h2>
            <div class="carousel-container">
                ${episodes.map(e => `
                    <div class="card flex-shrink-0" onclick="app.showDetails('episode', ${e.id})">
                        <div class="bg-netflix-dark h-32 flex items-center justify-center">
                            <span class="text-4xl text-netflix-red">&#9654;</span>
                        </div>
                        <div class="card-content">
                            <h3 class="font-bold">${e.name}</h3>
                            <p class="text-sm text-gray-400">${e.episode}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Render Table (Characters or Episodes)
    async function renderTable(type) {
        const isChar = type === 'character';
        const data = isChar ? await window.ApiService.fetchCharacters() : await window.ApiService.fetchEpisodes();
        currentData = data;

        const columns = isChar 
            ? ['ID', 'Nombre', 'Especie', 'Género', 'Tipo']
            : ['ID', 'Nombre', 'Fecha Emisión', 'Código'];

        viewContainer.innerHTML = `
            <h1 class="text-3xl font-bold mb-6">Gestión de ${isChar ? 'Personajes' : 'Episodios'}</h1>
            <div class="table-container">
                <table id="data-table">
                    <thead>
                        <tr>
                            ${columns.map(col => `<th onclick="app.sortTable('${col.toLowerCase()}')">${col} &#8597;</th>`).join('')}
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="table-body">
                        ${generateTableRows(data, type)}
                    </tbody>
                </table>
            </div>
        `;
    }

    function generateTableRows(data, type) {
        const isChar = type === 'character';
        return data.map(item => {
            if (isChar) {
                return `
                    <tr>
                        <td data-label="ID">${item.id}</td>
                        <td data-label="Nombre" class="font-bold">${item.name}</td>
                        <td data-label="Especie">${item.species}</td>
                        <td data-label="Género">${item.gender}</td>
                        <td data-label="Tipo">${item.type || 'N/A'}</td>
                        <td data-label="Acciones"><button class="bg-netflix-red px-3 py-1 rounded text-white font-bold text-sm" onclick="app.showDetails('character', ${item.id})">Ver</button></td>
                    </tr>
                `;
            } else {
                return `
                    <tr>
                        <td data-label="ID">${item.id}</td>
                        <td data-label="Nombre" class="font-bold">${item.name}</td>
                        <td data-label="Fecha Emisión">${item.air_date}</td>
                        <td data-label="Código">${item.episode}</td>
                        <td data-label="Acciones"><button class="bg-netflix-red px-3 py-1 rounded text-white font-bold text-sm" onclick="app.showDetails('episode', ${item.id})">Ver</button></td>
                    </tr>
                `;
            }
        }).join('');
    }

    // Sorting
    let sortAsc = true;
    window.app = {
        sortTable: (columnRaw) => {
            const type = currentView === 'characters' ? 'character' : 'episode';
            let key = columnRaw;
            // Map column name to object property
            if (columnRaw.includes('nombre')) key = 'name';
            else if (columnRaw.includes('especie')) key = 'species';
            else if (columnRaw.includes('género')) key = 'gender';
            else if (columnRaw.includes('tipo')) key = 'type';
            else if (columnRaw.includes('fecha')) key = 'air_date';
            else if (columnRaw.includes('código')) key = 'episode';
            else key = 'id';

            sortAsc = !sortAsc;
            currentData.sort((a, b) => {
                let valA = a[key] || '';
                let valB = b[key] || '';
                if (typeof valA === 'string') valA = valA.toLowerCase();
                if (typeof valB === 'string') valB = valB.toLowerCase();
                
                if (valA < valB) return sortAsc ? -1 : 1;
                if (valA > valB) return sortAsc ? 1 : -1;
                return 0;
            });
            document.getElementById('table-body').innerHTML = generateTableRows(currentData, type);
        },

        // Show Details & Edit Modal
        showDetails: (type, id) => {
            const item = currentData.find(i => i.id === id);
            if (!item) return;

            const isChar = type === 'character';
            
            let formFields = '';
            if (isChar) {
                formFields = `
                    <div class="mb-4"><label class="block text-sm mb-1 text-gray-400">Nombre</label><input type="text" id="edit-name" value="${item.name}" class="w-full p-2 bg-netflix-dark rounded text-white border border-gray-600"></div>
                    <div class="mb-4"><label class="block text-sm mb-1 text-gray-400">Especie</label><input type="text" id="edit-species" value="${item.species}" class="w-full p-2 bg-netflix-dark rounded text-white border border-gray-600"></div>
                    <div class="mb-4"><label class="block text-sm mb-1 text-gray-400">Género</label><input type="text" id="edit-gender" value="${item.gender}" class="w-full p-2 bg-netflix-dark rounded text-white border border-gray-600"></div>
                    <div class="mb-4"><label class="block text-sm mb-1 text-gray-400">Tipo</label><input type="text" id="edit-type" value="${item.type || ''}" class="w-full p-2 bg-netflix-dark rounded text-white border border-gray-600"></div>
                `;
            } else {
                formFields = `
                    <div class="mb-4"><label class="block text-sm mb-1 text-gray-400">Nombre</label><input type="text" id="edit-name" value="${item.name}" class="w-full p-2 bg-netflix-dark rounded text-white border border-gray-600"></div>
                    <div class="mb-4"><label class="block text-sm mb-1 text-gray-400">Fecha Emisión</label><input type="text" id="edit-date" value="${item.air_date}" class="w-full p-2 bg-netflix-dark rounded text-white border border-gray-600"></div>
                    <div class="mb-4"><label class="block text-sm mb-1 text-gray-400">Código</label><input type="text" id="edit-code" value="${item.episode}" class="w-full p-2 bg-netflix-dark rounded text-white border border-gray-600"></div>
                `;
            }

            modalBody.innerHTML = `
                ${isChar ? `<img src="${item.image}" alt="${item.name}" class="w-full h-64 object-cover rounded-lg mb-6">` : '<div class="w-full h-32 bg-netflix-dark rounded-lg mb-6 flex items-center justify-center"><span class="text-4xl text-netflix-red">&#9654;</span></div>'}
                <h2 class="text-2xl font-bold mb-6">${item.name}</h2>
                <form id="edit-form">
                    ${formFields}
                    <button type="submit" class="w-full bg-netflix-red text-white p-3 rounded font-bold hover:bg-red-700 transition mt-4">Guardar Cambios Locales</button>
                </form>
            `;

            document.getElementById('edit-form').addEventListener('submit', (e) => {
                e.preventDefault();
                const newData = {
                    name: document.getElementById('edit-name').value
                };
                if (isChar) {
                    newData.species = document.getElementById('edit-species').value;
                    newData.gender = document.getElementById('edit-gender').value;
                    newData.type = document.getElementById('edit-type').value;
                } else {
                    newData.air_date = document.getElementById('edit-date').value;
                    newData.episode = document.getElementById('edit-code').value;
                }
                
                window.ApiService.saveLocalEdit(type, id, newData);
                alert('Cambios guardados localmente.');
                closeModalFunc();
                loadView(currentView); // reload to apply changes
            });

            modal.classList.remove('hidden');
            setTimeout(() => modalContent.classList.remove('translate-x-full'), 10);
        }
    };

    function closeModalFunc() {
        modalContent.classList.add('translate-x-full');
        setTimeout(() => modal.classList.add('hidden'), 300);
    }

    closeModal.addEventListener('click', closeModalFunc);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModalFunc();
    });

    // Render Search
    function renderSearch() {
        viewContainer.innerHTML = `
            <h1 class="text-3xl font-bold mb-6">Búsqueda Global</h1>
            <div class="search-bar-container flex gap-4 mb-8">
                <input type="text" id="search-input" placeholder="Buscar por nombre..." class="flex-1 p-3 bg-netflix-gray rounded text-white border border-gray-600 focus:outline-none focus:border-white">
                <select id="search-type" class="p-3 bg-netflix-gray rounded text-white border border-gray-600">
                    <option value="character">Personajes</option>
                    <option value="episode">Episodios</option>
                </select>
                <button id="search-btn" class="bg-netflix-red px-6 py-3 rounded text-white font-bold hover:bg-red-700 transition">Buscar</button>
            </div>
            <div id="search-results" class="carousel-container grid-view" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; overflow: visible;">
            </div>
        `;

        document.getElementById('search-btn').addEventListener('click', async () => {
            const query = document.getElementById('search-input').value;
            const type = document.getElementById('search-type').value;
            const resultsContainer = document.getElementById('search-results');
            resultsContainer.innerHTML = '<p>Buscando...</p>';

            let results = [];
            if (type === 'character') {
                results = await window.ApiService.searchCharacters(query);
            } else {
                results = await window.ApiService.searchEpisodes(query);
            }

            currentData = results; // For the modal to work

            if (results.length === 0) {
                resultsContainer.innerHTML = '<p>No se encontraron resultados.</p>';
                return;
            }

            resultsContainer.innerHTML = results.map(item => `
                <div class="card w-full" onclick="app.showDetails('${type}', ${item.id})">
                    ${type === 'character' 
                        ? `<img src="${item.image}" alt="${item.name}" class="w-full h-48 object-cover">` 
                        : `<div class="bg-netflix-dark h-48 flex items-center justify-center"><span class="text-4xl text-netflix-red">&#9654;</span></div>`
                    }
                    <div class="card-content">
                        <h3 class="font-bold truncate">${item.name}</h3>
                        <p class="text-sm text-gray-400">${type === 'character' ? item.species : item.episode}</p>
                    </div>
                </div>
            `).join('');
        });
    }

    // Load initial view
    loadView('home');
});
