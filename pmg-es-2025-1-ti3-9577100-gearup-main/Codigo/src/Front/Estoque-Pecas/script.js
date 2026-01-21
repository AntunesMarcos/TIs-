// API Base URL
const API_URL = "http://localhost:8080/api/parts";

// DOM Elements
const partsTableBody = document.getElementById("parts-table-body");
const searchInput = document.getElementById("search-input");
const showFiltersBtn = document.getElementById("show-filters");
const closeFiltersBtn = document.getElementById("close-filters");
const filterPanel = document.getElementById("filter-panel");
const resetFiltersBtn = document.getElementById("reset-filters");
const applyFiltersBtn = document.getElementById("apply-filters");
const exportBtn = document.getElementById("export-button");
const lowStockCard = document.getElementById("low-stock-card");
const paginationInfo = document.getElementById("pagination-info");
const prevPageBtn = document.getElementById("prev-page");
const nextPageBtn = document.getElementById("next-page");
const partModal = document.getElementById("part-modal");
const closeModalBtn = document.getElementById("close-modal");
const cancelButton = document.getElementById("cancel-button");
const saveButton = document.getElementById("save-button");
const partModalTitle = document.getElementById("part-modal-title");

let currentPage = 1;
const itemsPerPage = 7;
let filteredParts = [];
let editingPartId = null;  // This holds the ID of the part being edited or deleted

// Event listeners for page load
document.addEventListener("DOMContentLoaded", () => {
  fetchPartsFromAPI();

  searchInput.addEventListener("input", filterParts);
  showFiltersBtn.addEventListener("click", () => filterPanel.classList.add("active"));
  closeFiltersBtn.addEventListener("click", () => filterPanel.classList.remove("active"));

  document.addEventListener("click", (event) => {
  const sidebar = document.getElementById("sidebar");
  const toggle = document.getElementById("mobile-menu-toggle");

  if (
    sidebar.classList.contains("active") &&
    !sidebar.contains(event.target) &&
    !toggle.contains(event.target)
  ) {
    sidebar.classList.remove("active");
  }
});
document.getElementById("mobile-menu-toggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("active");
});

  resetFiltersBtn.addEventListener("click", () => {
    document.getElementById("filter-category").value = "";
    document.getElementById("filter-status").value = "";
    document.getElementById("filter-supplier").value = "";
    document.getElementById("filter-price-min").value = "";
    document.getElementById("filter-price-max").value = "";
    filterParts();
  });

  applyFiltersBtn.addEventListener("click", () => {
    filterParts();
    filterPanel.classList.remove("active");
  });

  prevPageBtn.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      renderPartsTable();
    }
  });

  nextPageBtn.addEventListener("click", () => {
    const totalPages = Math.ceil(filteredParts.length / itemsPerPage);
    if (currentPage < totalPages) {
      currentPage++;
      renderPartsTable();
    }
  });

  document.getElementById("add-part-button").addEventListener("click", openAddModal);
  closeModalBtn.addEventListener("click", closePartModal);
  cancelButton.addEventListener("click", closePartModal);
  saveButton.addEventListener("click", savePart);
});

// Fetch Parts from the API
async function fetchPartsFromAPI() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Erro ao buscar peças");
    const data = await res.json();
    filteredParts = data;
    renderPartsTable();
  } catch (error) {
    showToast("error", "Erro", error.message);
  }
}

// Render Table of Parts
function renderPartsTable() {
  partsTableBody.innerHTML = "";
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const pageData = filteredParts.slice(startIndex, endIndex);

  for (const part of pageData) {
    // Define the status based on the stock and minimum stock values
    let status = "sem-estoque";  // Default to "sem-estoque"
    if (part.stock >= part.minStock * 1.6) {
      status = "em-estoque";
    } else if (part.stock > 0 && part.stock < part.minStock * 1.6) {
      status = "estoque-baixo";
    }

    // Update the part's status dynamically
    part.status = status;

    let badgeClass = status === "em-estoque" ? "success" : status === "estoque-baixo" ? "warning" : "danger";
    let badgeText = status === "em-estoque" ? "Em estoque" : status === "estoque-baixo" ? "Estoque baixo" : "Sem estoque";

    partsTableBody.innerHTML += `
      <tr>
        <td>${part.code}</td>
        <td>${part.name}</td>
        <td>${part.category}</td>
        <td>${part.stock}</td>
        <td>R$ ${part.cost.toFixed(2).replace(".", ",")}</td>
        <td>R$ ${part.price.toFixed(2).replace(".", ",")}</td>
        <td><span class="status-badge status-badge-${badgeClass}">${badgeText}</span></td>
        <td>
          <div class="row-actions">
            <button class="action-button edit" data-id="${part.id}"><i class="fas fa-edit"></i></button>
            <button class="action-button delete" data-id="${part.id}"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`;
  }

  paginationInfo.textContent = `Mostrando ${startIndex + 1}-${Math.min(endIndex, filteredParts.length)} de ${filteredParts.length} itens`;
  prevPageBtn.disabled = currentPage === 1;
  nextPageBtn.disabled = currentPage >= Math.ceil(filteredParts.length / itemsPerPage);

  document.querySelectorAll(".edit").forEach(btn => {
    btn.onclick = () => openEditModal(parseInt(btn.dataset.id));
  });

  document.querySelectorAll(".delete").forEach(btn => {
    btn.onclick = () => {
      const part = filteredParts.find(p => p.id === parseInt(btn.dataset.id));
      if (part) {
        deletePart(part.id);
      }
    };
  });
}

// Filter Parts Based on Search Input and Filters
function filterParts() {
  const term = searchInput.value.toLowerCase();
  
  const category = (document.getElementById("filter-category").value || "").toLowerCase();
  const status = (document.getElementById("filter-status").value || "").toLowerCase();
  const supplier = (document.getElementById("filter-supplier").value || "").toLowerCase();
  
  const priceMin = parseFloat(document.getElementById("filter-price-min").value) || 0;
  const priceMax = parseFloat(document.getElementById("filter-price-max").value) || Infinity;

  // Filter the parts based on the conditions
  filteredParts = filteredParts.filter(part => {
    const matchesTerm = part.name.toLowerCase().includes(term) ||
                        part.code.toLowerCase().includes(term) ||
                        part.category.toLowerCase().includes(term);
    
    const matchesCategory = category ? part.category.toLowerCase() === category : true;
    const matchesStatus = status ? part.status.toLowerCase() === status : true;
    const matchesSupplier = supplier ? part.supplier.toLowerCase() === supplier : true;
    const matchesPrice = part.price >= priceMin && part.price <= priceMax;

    return matchesTerm && matchesCategory && matchesStatus && matchesSupplier && matchesPrice;
  });

  currentPage = 1; // Reset to the first page after applying filters
  renderPartsTable();
}

// Save or Edit Part
async function savePart() {
  const form = document.getElementById("part-form");

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const code = document.getElementById("part-code").value;
  const name = document.getElementById("part-name").value;
  const category = document.getElementById("part-category").value;
  const cost = parseFloat(document.getElementById("part-cost").value);
  const price = parseFloat(document.getElementById("part-price").value);
  const stock = parseInt(document.getElementById("part-stock").value);
  const minStock = parseInt(document.getElementById("part-min-stock").value);
  const location = document.getElementById("part-location").value;
  const supplier = document.getElementById("part-supplier").value;

  const partData = {
    code,
    name,
    category,
    cost,
    price,
    stock,
    minStock,
    location,
    supplier
  };

  try {
    if (editingPartId) {
      const response = await fetch(`${API_URL}/${editingPartId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partData)
      });
      if (!response.ok) throw new Error("Erro ao editar a peça.");
      showToast("success", "Peça Atualizada", "A peça foi atualizada com sucesso.");
    } else {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partData)
      });
      if (!response.ok) throw new Error("Erro ao adicionar a peça.");
      showToast("success", "Peça Adicionada", "A peça foi adicionada com sucesso.");
    }

    closePartModal();
    fetchPartsFromAPI();
  } catch (error) {
    showToast("error", "Erro", error.message);
  }
}

// Delete Part
async function deletePart(partId) {
  try {
    const response = await fetch(`${API_URL}/${partId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) throw new Error("Erro ao excluir a peça.");

    // After deletion, reload the parts list
    fetchPartsFromAPI();

    showToast("success", "Peça Deletada", "A peça foi excluída com sucesso.");
  } catch (error) {
    showToast("error", "Erro", error.message);
  }
}

// Toast Notifications
function showToast(type, title, message) {
  const toastContainer = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<div class="toast-title">${title}</div><div>${message}</div>`;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 1000);
}

// Modal Handlers
function openAddModal() {
  editingPartId = null;
  document.getElementById("part-form").reset();
  partModalTitle.textContent = "Adicionar Nova Peça";
  partModal.classList.add("active");
}

function openEditModal(id) {
  const part = filteredParts.find(p => p.id === id);
  if (!part) return;

  editingPartId = id;
  partModalTitle.textContent = "Editar Peça";
  document.getElementById("part-code").value = part.code;
  document.getElementById("part-name").value = part.name;
  document.getElementById("part-category").value = part.category;
  document.getElementById("part-cost").value = part.cost;
  document.getElementById("part-price").value = part.price;
  document.getElementById("part-stock").value = part.stock;
  document.getElementById("part-min-stock").value = part.minStock;
  document.getElementById("part-location").value = part.location;
  document.getElementById("part-supplier").value = part.supplier;
  partModal.classList.add("active");
}

function closePartModal() {
  partModal.classList.remove("active");
}
