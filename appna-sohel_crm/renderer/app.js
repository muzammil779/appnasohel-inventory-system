const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);


// Simple state
let cart = [];
let products = [];


async function loadProducts() {
const res = window.electronAPI.query('SELECT * FROM products ORDER BY id DESC');
if (res.error) return alert('DB error: ' + res.error);
products = res;
renderProductsTable();
}


function renderProductsTable(){
const tbody = $('#productsTable tbody'); tbody.innerHTML='';
products.forEach(p => {
const tr = document.createElement('tr');
tr.innerHTML = `<td>${p.id}</td><td>${p.sku||''}</td><td>${p.name}</td><td>${p.sell_price.toFixed(2)}</td><td>${p.stock}</td><td><button data-id="${p.id}" class="edit">Edit</button></td>`;
tbody.appendChild(tr);
});
}


function addToCart(product, qty=1){
const existing = cart.find(c=>c.product.id===product.id);
if(existing){ existing.qty += qty; }
else cart.push({ product, qty });
renderCart();
}


function renderCart(){
const tbody = $('#cartTable tbody'); tbody.innerHTML='';
let i=1; let subtotal=0;
cart.forEach(item=>{
const total = item.qty * item.product.sell_price;
subtotal += total;
const tr = document.createElement('tr');
tr.innerHTML = `<td>${i++}</td><td>${item.product.name}</td><td>${item.product.sell_price.toFixed(2)}