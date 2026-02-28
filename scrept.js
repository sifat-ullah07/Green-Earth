// main script for the Green Earth app

const categoryContainer = document.getElementById('category-container');
const plantsContainer = document.getElementById('plants-container');
const cartList = document.getElementById('cart-list');
const cartTotalPriceEl = document.getElementById('cart-total-price');
const spinner = document.getElementById('spinner');
const modal = document.getElementById('plant-modal');
const modalContent = document.getElementById('modal-content');
const modalCloseBtn = document.getElementById('modal-close');

let cart = [];
let activeCategoryBtn = null;

const showSpinner = () => spinner.classList.remove('hidden');
const hideSpinner = () => spinner.classList.add('hidden');

async function loadCategories() {
    showSpinner();
    try {
        const res = await fetch('https://openapi.programming-hero.com/api/categories');
        const data = await res.json();
        displayCategories(data.categories || []);
    } catch (err) {
        console.error('Error fetching categories', err);
    } finally {
        hideSpinner();
    }
}

function displayCategories(categories) {
    categoryContainer.innerHTML = '';
    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = 'w-full text-left px-4 py-3 rounded-lg border border-gray-300 text-gray-800 hover:bg-green-700 hover:text-white hover:border-green-700 transition font-medium';
        btn.textContent = cat.category_name;
        btn.addEventListener('click', () => {
            if (activeCategoryBtn) {
                activeCategoryBtn.classList.remove('bg-green-700', 'text-white', 'border-green-700');
                activeCategoryBtn.classList.add('border-gray-300', 'text-gray-800');
            }
            btn.classList.add('bg-green-700', 'text-white', 'border-green-700');
            btn.classList.remove('border-gray-300', 'text-gray-800');
            activeCategoryBtn = btn;
            loadTreesByCategory(cat.id);
        });
        categoryContainer.appendChild(btn);
    });
    if (categories.length) {
        categoryContainer.firstChild.click();
    }
}

async function loadTreesByCategory(id) {
    showSpinner();
    try {
        const res = await fetch(`https://openapi.programming-hero.com/api/category/${id}`);
        const data = await res.json();
        displayTrees(data.plants || []);
    } catch (err) {
        console.error('Error fetching trees', err);
    } finally {
        hideSpinner();
    }
}

function displayTrees(trees) {
    plantsContainer.innerHTML = '';
    if (!trees || trees.length === 0) {
        plantsContainer.textContent = 'No plants found for this category.';
        return;
    }
    trees.forEach(tree => {
        const card = document.createElement('div');
        card.className = 'bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition';
        card.innerHTML = `
            <div class="bg-gray-200 h-48 w-full flex items-center justify-center">
                <img class="h-48 w-full object-cover" src="${tree.image}" alt="${tree.name}" onerror="this.style.display='none'">
            </div>
            <div class="p-4">
                <h4 class="plant-name text-gray-800 font-semibold text-lg cursor-pointer mb-2 hover:text-green-700" data-id="${tree.id}">${tree.name}</h4>
                <p class="plant-desc text-sm text-gray-600 mb-3 line-clamp-2">${tree.description || 'A fast-growing tree that produce delicious fruits.'}</p>
                <div class="mb-3">
                    <span class="inline-block bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded">Fruit Tree</span>
                </div>
                <div class="flex items-center justify-between">
                    <p class="plant-price text-lg font-bold text-gray-900">$${tree.price ? tree.price.toFixed(2) : '0.00'}</p>
                    <button class="add-cart bg-green-700 text-white px-4 py-2 rounded font-semibold hover:bg-green-800 transition" data-id="${tree.id}" data-name="${tree.name}" data-price="${tree.price || 0}">Add to Cart</button>
                </div>
            </div>
        `;
        plantsContainer.appendChild(card);
    });
}

// cart handlers
function updateCart() {
    cartList.innerHTML = '';
    let total = 0;
    cart.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'text-sm flex justify-between items-start bg-white p-2 rounded border border-gray-200';
        li.innerHTML = `
            <div class="flex-1">
                <p class="font-semibold text-gray-800">${item.name}</p>
                <p class="text-green-700 font-bold">$${item.price.toFixed(2)}</p>
            </div>
            <button class="remove-cart text-red-500 hover:text-red-700 ml-2 text-lg" data-index="${index}">×</button>
        `;
        cartList.appendChild(li);
        total += item.price;
    });
    cartTotalPriceEl.textContent = `$${total.toFixed(2)}`;
}

plantsContainer.addEventListener('click', e => {
    if (e.target.matches('.add-cart')) {
        const id = e.target.dataset.id;
        const name = e.target.dataset.name;
        const price = parseFloat(e.target.dataset.price);
        cart.push({ id, name, price });
        updateCart();
    } else if (e.target.matches('.plant-name')) {
        const id = e.target.dataset.id;
        openModal(id);
    }
});

cartList.addEventListener('click', e => {
    if (e.target.matches('.remove-cart')) {
        const idx = parseInt(e.target.dataset.index, 10);
        cart.splice(idx, 1);
        updateCart();
    }
});

async function openModal(id) {
    showSpinner();
    try {
        const res = await fetch(`https://openapi.programming-hero.com/api/plant/${id}`);
        const data = await res.json();
        const tree = data.plants || {};
        modalContent.innerHTML = `
            <h2 class="text-xl font-bold text-green-800">${tree.name || ''}</h2>
            <img class="w-full rounded mt-3 mb-4" src="${tree.image || ''}" alt="${tree.name || ''}">
            <p class="text-gray-700">${tree.description || ''}</p>
            <p class="text-sm text-gray-500 mt-3">Category: ${tree.category || ''}</p>
            <p class="text-lg font-semibold mt-2">Price: $${tree.price ? tree.price.toFixed(2) : '0.00'}</p>
        `;
        modal.showModal();
    } catch (err) {
        console.error('Error fetching plant detail', err);
    } finally {
        hideSpinner();
    }
}

modalCloseBtn.addEventListener('click', () => modal.close());

// initialize
document.addEventListener('DOMContentLoaded', () => {
    loadCategories();
});

