/**
 * CONFIGURACIÓN Y ESTADO
 */
const API_KEY = "jfEhu41Rr2ikqmhX8VklGApHK8K2qTKjbJ49rzUf";
const BASE_URL = "https://api.nasa.gov/planetary/apod";
const gallery = document.getElementById("gallery");
const statusContainer = document.getElementById("statusContainer");
const PAGE_SIZE = 10;  // Cuántos mostrar por vez
let allItems = [];      // Guarda todos los resultados
let currentPage = 0;   // Página actual

// Restringir fecha máxima a hoy
const todayStr = new Date().toISOString().split("T")[0];
document.getElementById("start").max = todayStr;
document.getElementById("end").max = todayStr;

/**
 * SERVICIOS (LÓGICA DE DATOS)
 */
async function apiCall(params = "") {
    showLoading(true);
    try {
        const response = await fetch(`${BASE_URL}?api_key=${API_KEY}${params}`);
        if (!response.ok) throw new Error("Error en la respuesta de la NASA");
        const data = await response.json();
        return Array.isArray(data) ? data : [data];
    } catch (error) {
        showToast("🚀 Error de conexión");
        console.error(error);
        return [];
    } finally {
        showLoading(false);
    }
}

/**
 * UI HELPERS
 */
function showToast(msg) {
    const t = document.getElementById("toast");
    t.innerText = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 3000);
}

function showLoading(isLoading) {
    statusContainer.innerHTML = isLoading ? '<div class="loader">Sincronizando con satélites...</div>' : '';
}

function renderGallery(items) {
    gallery.innerHTML = "";
    if (items.length === 0) {
        gallery.innerHTML = "<p style='text-align:center; grid-column: 1/-1;'>No se encontraron imágenes en este sector.</p>";
        return;
    }
    items.forEach(item => {
        if (item.media_type === "image") createCard(item);
        else if (item.media_type === "video") createVideoCard(item);
    });
}

// Nueva función para renderizar con paginación. Nueva Función.
function renderGallery(items) {
    allItems = items;
    currentPage = 0;
    gallery.innerHTML = "";

    if (items.length === 0) {
        gallery.innerHTML = "<p style='text-align:center; grid-column: 1/-1;'>No se encontraron imágenes en este sector.</p>";
        return;
    }

    loadMore(); // Carga el primer bloque
}

function loadMore() {
    const start = currentPage * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    const chunk = allItems.slice(start, end);

    // Eliminar botón anterior si existe
    const oldBtn = document.getElementById("loadMoreBtn");
    if (oldBtn) oldBtn.remove();

    chunk.forEach(item => {
        if (item.media_type === "image") createCard(item);
        else if (item.media_type === "video") createVideoCard(item);
    });

    currentPage++;

    // Mostrar botón si aún hay más items
    if (currentPage * PAGE_SIZE < allItems.length) {
        const btn = document.createElement("button");
        btn.id = "loadMoreBtn";
        btn.className = "btn btn-primary";
        btn.style = "grid-column: 1/-1; margin: 0 auto; padding: 15px 40px; font-size: 1rem;";
        btn.innerHTML = ` Ver más (${allItems.length - currentPage * PAGE_SIZE} restantes)`;
        btn.onclick = loadMore;
        gallery.appendChild(btn);
    } else {
        showToast(" Todos los resultados cargados");
    }
}


/**
 * COMPONENTES
 */
function createCard(data) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
        <div class="card-img-container">
            <img src="${data.url}" alt="${data.title}" loading="lazy">
        </div>
        <div class="card-content">
            <small>${data.date}</small>
            <h3>${data.title}</h3>
        </div>
    `;
    card.onclick = () => openModal(data);
    gallery.appendChild(card);
}
// Funcion para crear tarjetas de video. Nueva Funcion.
function createVideoCard(data) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
        <div class="card-img-container video-thumb">
            <div class="play-icon">▶</div>
            <p class="video-label"> Video</p>
        </div>
        <div class="card-content">
            <small>${data.date}</small>
            <h3>${data.title}</h3>
        </div>
    `;
    card.onclick = () => openVideoModal(data);
    gallery.appendChild(card);
}

// Nueva función para abrir modal de video. Nueva Función.
function openVideoModal(data) {
    const isFavorite = checkIfFavorite(data.date);

    // Convertir URL de YouTube a formato embed
    let embedUrl = data.url;
    if (data.url.includes("youtube.com/watch?v=")) {
        embedUrl = data.url.replace("watch?v=", "embed/");
    } else if (data.url.includes("youtu.be/")) {
        embedUrl = data.url.replace("youtu.be/", "www.youtube.com/embed/");
    }

    document.getElementById("modalBody").innerHTML = `
        <small style="color:var(--primary)">${data.date}</small>
        <h2 style="margin:10px 0">${data.title}</h2>
        <div class="video-container">
            <iframe src="${embedUrl}" frameborder="0" allowfullscreen></iframe>
        </div>
        <p style="line-height:1.6; color:#cbd5e1; margin:20px 0">${data.explanation}</p>
        <div style="display:flex; gap:10px">
            <button class="btn" style="background:${isFavorite ? '#ef4444':'#22c55e'}; color:white" 
                onclick='toggleFavorite(${JSON.stringify(data).replace(/'/g, "&apos;")})'>
                ${isFavorite ? '🗑️ Eliminar de Favoritos' : '❤️ Guardar en Favoritos'}
            </button>
            <a href="${data.url}" target="_blank" class="btn" style="background:#334155; color:white; text-decoration:none">
                🎬 Ver en YouTube
            </a>
        </div>
    `;
    document.getElementById("modal").classList.add("active");
}  

function openModal(data) {
    const isFavorite = checkIfFavorite(data.date);
    document.getElementById("modalBody").innerHTML = `
        <small style="color:var(--primary)">${data.date}</small>
        <h2 style="margin:10px 0">${data.title}</h2>
        <img src="${data.hdurl || data.url}">
        <p style="line-height:1.6; color:#cbd5e1; margin-bottom:20px">${data.explanation}</p>
        
        <div style="display:flex; gap:10px">
            <button class="btn" style="background:${isFavorite ? '#ef4444':'#22c55e'}; color:white" 
                onclick='toggleFavorite(${JSON.stringify(data).replace(/'/g, "&apos;")})'>
                ${isFavorite ? '🗑️ Eliminar de Favoritos' : '❤️ Guardar en Favoritos'}
            </button>
            <a href="${data.hdurl || data.url}" target="_blank" class="btn" style="background:#334155; color:white; text-decoration:none">
                📥 Descargar HD
            </a>
        </div>
    `;
    document.getElementById("modal").classList.add("active");
}

function closeModal() {
    document.getElementById("modal").classList.remove("active");
}

/**
 * GESTIÓN DE FAVORITOS (LOCALSTORAGE)
 */
function getFavorites() {
    return JSON.parse(localStorage.getItem("nasa_favs")) || [];
}

function checkIfFavorite(date) {
    return getFavorites().some(f => f.date === date);
}

function toggleFavorite(data) {
    let favs = getFavorites();
    const index = favs.findIndex(f => f.date === data.date);

    if (index === -1) {
        favs.push(data);
        showToast("Guardado en favoritos 🚀");
    } else {
        favs.splice(index, 1);
        showToast("Eliminado de favoritos");
    }

    localStorage.setItem("nasa_favs", JSON.stringify(favs));
    closeModal();
    // Si estábamos viendo favoritos, refrescar la vista
    if (gallery.dataset.view === "favorites") showFavorites();
}

function showFavorites() {
    gallery.dataset.view = "favorites";
    const favs = getFavorites();
    renderGallery(favs);
}

/**
 * ACCIONES PRINCIPALES
 */
async function loadToday() {
    gallery.dataset.view = "all";
    const data = await apiCall();
    renderGallery(data);
}

async function loadRange() {
    const start = document.getElementById("start").value;
    const end = document.getElementById("end").value;
    
    if (!start || !end) return showToast("Faltan fechas");
    if (start > end) return showToast("Fecha inicio mayor a fin");

    const diff = (new Date(end) - new Date(start)) / (1000*60*60*24);
    if (diff > 30) return showToast("Máximo 30 días por búsqueda");

    gallery.dataset.view = "all";
    const data = await apiCall(`&start_date=${start}&end_date=${end}`);
    renderGallery(data.reverse());
}

// Carga inicial
loadToday();