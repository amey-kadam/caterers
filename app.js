// Main Application Logic
class CatererApp {
    constructor() {
        this.menuManager = new MenuManager();
        this.billGenerator = new BillGenerator();
        this.currentOrder = [];
        this.currentPage = 'menu';

        this.init();
    }

    init() {
        this.renderMenuItems();
        this.attachEventListeners();
        this.showPage('menu');
    }

    // ===== PAGE NAVIGATION =====
    showPage(pageName) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(`${pageName}-page`).classList.add('active');
        this.currentPage = pageName;
    }

    // ===== MENU RENDERING =====
    renderMenuItems() {
        const menuGrid = document.getElementById('menu-grid');
        const menuItems = this.menuManager.getAllItems();

        if (menuItems.length === 0) {
            menuGrid.innerHTML = '<p style="text-align: center; grid-column: 1/-1; padding: 40px; color: #7f8c8d;">No menu items available. Click "Edit Menu" to add items.</p>';
            return;
        }

        menuGrid.innerHTML = menuItems.map(item => `
            <div class="menu-item-card" data-item-id="${item.id}">
                <div class="menu-item-header">
                    <h3>${item.name}</h3>
                    <span class="price-tag">₹${item.pricePerPlate}/plate</span>
                </div>
                <div class="quantity-section">
                    <label>Plates:</label>
                    <input type="number" 
                           class="quantity-input" 
                           min="0" 
                           value="0" 
                           data-item-id="${item.id}"
                           data-price="${item.pricePerPlate}">
                </div>
                <div class="item-total" data-total-id="${item.id}">₹0</div>
            </div>
        `).join('');

        // Attach quantity change listeners
        document.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('input', (e) => this.handleQuantityChange(e));
        });
    }

    // ===== ORDER MANAGEMENT =====
    handleQuantityChange(event) {
        const itemId = event.target.dataset.itemId;
        const quantity = parseInt(event.target.value) || 0;
        const price = parseFloat(event.target.dataset.price);
        const total = quantity * price;

        // Update item total display
        const totalDisplay = document.querySelector(`[data-total-id="${itemId}"]`);
        if (totalDisplay) {
            totalDisplay.textContent = `₹${total.toFixed(2)}`;
        }

        // Update current order
        this.updateOrder(itemId, quantity);
        this.updateGrandTotal();
        this.updateReviewButton();
    }

    updateOrder(itemId, quantity) {
        const menuItem = this.menuManager.getItemById(itemId);
        if (!menuItem) return;

        const existingIndex = this.currentOrder.findIndex(item => item.menuItem.id === itemId);

        if (quantity > 0) {
            const orderItem = {
                menuItem: menuItem,
                quantity: quantity,
                total: quantity * menuItem.pricePerPlate
            };

            if (existingIndex !== -1) {
                this.currentOrder[existingIndex] = orderItem;
            } else {
                this.currentOrder.push(orderItem);
            }
        } else {
            if (existingIndex !== -1) {
                this.currentOrder.splice(existingIndex, 1);
            }
        }
    }

    updateGrandTotal() {
        const grandTotal = this.currentOrder.reduce((sum, item) => sum + item.total, 0);
        const grandTotalElement = document.getElementById('grand-total');
        if (grandTotalElement) {
            grandTotalElement.textContent = `₹${grandTotal.toFixed(2)}`;
        }
    }

    updateReviewButton() {
        const reviewBtn = document.getElementById('review-btn');
        const orderSummary = document.querySelector('.order-summary');

        if (this.currentOrder.length > 0) {
            reviewBtn.disabled = false;
            orderSummary.classList.add('has-items');
        } else {
            reviewBtn.disabled = true;
            orderSummary.classList.remove('has-items');
        }
    }

    resetOrder() {
        this.currentOrder = [];
        document.querySelectorAll('.quantity-input').forEach(input => {
            input.value = 0;
        });
        document.querySelectorAll('[data-total-id]').forEach(total => {
            total.textContent = '₹0';
        });
        this.updateGrandTotal();
        this.updateReviewButton();
    }

    // ===== REVIEW PAGE =====
    showReviewPage() {
        if (this.currentOrder.length === 0) {
            alert('Please select at least one item');
            return;
        }

        const tableBody = document.querySelector('#order-table tbody');
        const reviewGrandTotal = document.getElementById('review-grand-total');

        // Clear customer name
        document.getElementById('customer-name').value = '';

        // Populate table
        tableBody.innerHTML = this.currentOrder.map(item => `
            <tr>
                <td>${item.menuItem.name}</td>
                <td>₹${item.menuItem.pricePerPlate.toFixed(2)}</td>
                <td>${item.quantity}</td>
                <td>₹${item.total.toFixed(2)}</td>
            </tr>
        `).join('');

        const grandTotal = this.billGenerator.calculateGrandTotal(this.currentOrder);
        reviewGrandTotal.textContent = `₹${grandTotal.toFixed(2)}`;

        this.showPage('review');
    }

    // ===== BILL GENERATION =====
    generateBill() {
        const customerName = document.getElementById('customer-name').value.trim();
        const billContainer = document.getElementById('bill-container');
        const currentDate = new Date();

        const billHTML = this.billGenerator.generateBillHTML(
            this.currentOrder,
            customerName,
            currentDate
        );

        billContainer.innerHTML = billHTML;
        this.showPage('bill');
    }

    printBill() {
        window.print();
    }

    downloadPDF() {
        const customerName = document.getElementById('customer-name').value.trim();
        this.billGenerator.generatePDF(this.currentOrder, customerName, new Date());
    }

    // ===== MENU MANAGEMENT =====
    openMenuModal() {
        document.getElementById('menu-modal').classList.add('active');
        this.renderMenuList();
    }

    closeMenuModal() {
        document.getElementById('menu-modal').classList.remove('active');
        this.renderMenuItems(); // Refresh menu display
        this.resetOrder(); // Reset order when menu changes
    }

    renderMenuList() {
        const menuList = document.getElementById('menu-list');
        const menuItems = this.menuManager.getAllItems();

        if (menuItems.length === 0) {
            menuList.innerHTML = '<p style="text-align: center; color: #7f8c8d; padding: 20px;">No menu items yet. Add your first item above.</p>';
            return;
        }

        menuList.innerHTML = menuItems.map(item => `
            <div class="menu-list-item" data-item-id="${item.id}">
                <div class="menu-item-info">
                    <strong>${item.name}</strong>
                    <span>₹${item.pricePerPlate.toFixed(2)} per plate</span>
                </div>
                <div class="menu-item-actions">
                    <button class="edit-btn secondary-btn" onclick="app.editMenuItem('${item.id}')">Edit</button>
                    <button class="delete-btn" onclick="app.deleteMenuItem('${item.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    }

    addMenuItem(event) {
        event.preventDefault();

        const nameInput = document.getElementById('new-item-name');
        const priceInput = document.getElementById('new-item-price');

        const name = nameInput.value.trim();
        const price = parseFloat(priceInput.value);

        if (!name || !price || price <= 0) {
            alert('Please enter a valid item name and price');
            return;
        }

        this.menuManager.addItem(name, price);
        this.renderMenuList();

        // Clear form
        nameInput.value = '';
        priceInput.value = '';
    }

    editMenuItem(itemId) {
        const item = this.menuManager.getItemById(itemId);
        if (!item) return;

        const newName = prompt('Enter new name:', item.name);
        if (!newName || !newName.trim()) return;

        const newPrice = prompt('Enter new price per plate:', item.pricePerPlate);
        if (!newPrice || isNaN(newPrice) || parseFloat(newPrice) <= 0) return;

        this.menuManager.updateItem(itemId, newName, parseFloat(newPrice));
        this.renderMenuList();
    }

    deleteMenuItem(itemId) {
        const item = this.menuManager.getItemById(itemId);
        if (!item) return;

        if (confirm(`Are you sure you want to delete "${item.name}"?`)) {
            this.menuManager.deleteItem(itemId);
            this.renderMenuList();
        }
    }

    // ===== EVENT LISTENERS =====
    attachEventListeners() {
        // Menu page
        document.getElementById('edit-menu-btn').addEventListener('click', () => this.openMenuModal());
        document.getElementById('reset-btn').addEventListener('click', () => this.resetOrder());
        document.getElementById('review-btn').addEventListener('click', () => this.showReviewPage());

        // Review page
        document.getElementById('back-to-menu-btn').addEventListener('click', () => this.showPage('menu'));
        document.getElementById('generate-bill-btn').addEventListener('click', () => this.generateBill());

        // Bill page
        document.getElementById('new-order-btn').addEventListener('click', () => {
            this.resetOrder();
            this.showPage('menu');
        });
        document.getElementById('print-btn').addEventListener('click', () => this.printBill());
        document.getElementById('download-pdf-btn').addEventListener('click', () => this.downloadPDF());

        // Menu modal
        document.getElementById('close-modal').addEventListener('click', () => this.closeMenuModal());
        document.getElementById('add-item-form').addEventListener('submit', (e) => this.addMenuItem(e));

        // Close modal on backdrop click
        document.getElementById('menu-modal').addEventListener('click', (e) => {
            if (e.target.id === 'menu-modal') {
                this.closeMenuModal();
            }
        });
    }
}

// Initialize app when DOM is ready
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new CatererApp();
});
