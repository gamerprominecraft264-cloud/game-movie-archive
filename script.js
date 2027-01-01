const STATUS_LABELS = {
    pending: "Ожидает",
    in_progress: "В процессе",
    completed: "Завершено"
};

const CATEGORY_LABELS = {
    game: "ИГРА",
    dlc: "DLC",
    movie: "ФИЛЬМ"
};

const SECTION_LABELS = {
    all: "Весь архив",
    game: "Игры",
    dlc: "Дополнения DLC",
    movie: "Фильмы"
};

let archiveItems = [];
let currentSection = "all";

const archiveList = document.getElementById("archive-list");
const searchInput = document.getElementById("search-input");
const statusFilter = document.getElementById("status-filter");

async function loadArchive() {
    try {
        const response = await fetch("./data.json");

        if (!response.ok) {
            throw new Error("Не удалось загрузить data.json");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Неверный формат архива");
        }

        archiveItems = data;
        updateInterface();

    } catch (error) {
        console.error("Ошибка загрузки архива:", error);

        archiveList.innerHTML = `
            <div class="empty-state">
                <h3>Не удалось загрузить архив</h3>
                <p>Проверь, существует ли файл data.json и правильно ли он заполнен.</p>
            </div>
        `;
    }
}

function updateStatistics() {
    const total = archiveItems.length;
    const pending = archiveItems.filter(item => item.status === "pending").length;
    const progress = archiveItems.filter(item => item.status === "in_progress").length;
    const completed = archiveItems.filter(item => item.status === "completed").length;

    document.getElementById("total-count").textContent = total;
    document.getElementById("pending-count").textContent = pending;
    document.getElementById("progress-count").textContent = progress;
    document.getElementById("completed-count").textContent = completed;
}

function getFilteredItems() {
    const search = searchInput.value.trim().toLowerCase();
    const status = statusFilter.value;

    return archiveItems.filter(item => {
        const matchesSection =
            currentSection === "all" || item.category === currentSection;

        const matchesSearch =
            item.title.toLowerCase().includes(search) ||
            (item.parent_title || "").toLowerCase().includes(search);

        const matchesStatus =
            status === "all" || item.status === status;

        return matchesSection && matchesSearch && matchesStatus;
    });
}

function renderArchive() {
    const items = getFilteredItems();

    document.getElementById("results-count").textContent =
        `${items.length} записей`;

    if (items.length === 0) {
        archiveList.innerHTML = `
            <div class="empty-state">
                <h3>Здесь пока пусто</h3>
                <p>Попробуй изменить параметры поиска или фильтрации.</p>
            </div>
        `;
        return;
    }

    archiveList.innerHTML = items.map(item => {
        const category = CATEGORY_LABELS[item.category] || "ДРУГОЕ";
        const status = STATUS_LABELS[item.status] || "Неизвестно";

        const meta = [
            item.release_year || "",
            item.parent_title || ""
        ].filter(Boolean).join(" · ");

        return `
            <article class="archive-card">
                <div class="card-top">
                    <span class="category-tag">${category}</span>
                </div>

                <h3>${escapeHTML(item.title)}</h3>

                <p class="card-meta">
                    ${escapeHTML(meta || "Без дополнительной информации")}
                </p>

                <span class="status ${item.status}">
                    ${status}
                </span>
            </article>
        `;
    }).join("");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function updateInterface() {
    updateStatistics();
    renderArchive();
}

function switchSection(section) {
    if (!SECTION_LABELS[section]) return;

    currentSection = section;

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.section === section
        );
    });

    document.getElementById("page-title").innerHTML =
        `${SECTION_LABELS[section]}<span>.</span>`;

    document.getElementById("breadcrumb-title").textContent =
        SECTION_LABELS[section];

    const descriptions = {
        all: "Всё, что ты прошёл и посмотрел, в одном месте.",
        game: "Твоя игровая история и будущие приключения.",
        dlc: "Дополнения, которые ты уже прошёл или планируешь пройти.",
        movie: "Фильмы, которые ты посмотрел или собираешься посмотреть."
    };

    document.getElementById("page-description").textContent =
        descriptions[section];

    renderArchive();
}

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        switchSection(button.dataset.section);
    });
});

searchInput.addEventListener("input", renderArchive);
statusFilter.addEventListener("change", renderArchive);

loadArchive();
