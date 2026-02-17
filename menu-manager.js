// Menu Manager - Handles menu CRUD operations and localStorage
class MenuManager {
    constructor() {
        this.storageKey = 'caterer_menu_items';
        this.loadMenu();
    }

    // Load menu from localStorage or use defaults
    loadMenu() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            this.menuItems = JSON.parse(stored);
        } else {
            // Default menu items
            this.menuItems = [
                { id: this.generateId(), name: 'Paneer Tikka', pricePerPlate: 180 },
                { id: this.generateId(), name: 'Veg Biryani', pricePerPlate: 150 },
                { id: this.generateId(), name: 'Dal Makhani', pricePerPlate: 120 },
                { id: this.generateId(), name: 'Mix Veg', pricePerPlate: 100 },
                { id: this.generateId(), name: 'Jeera Rice', pricePerPlate: 80 },
                { id: this.generateId(), name: 'Raita', pricePerPlate: 40 },
                { id: this.generateId(), name: 'Gulab Jamun', pricePerPlate: 50 }
            ];
            this.saveMenu();
        }
    }

    // Save menu to localStorage
    saveMenu() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.menuItems));
    }

    // Get all menu items
    getAllItems() {
        return [...this.menuItems];
    }

    // Add new menu item
    addItem(name, pricePerPlate) {
        const newItem = {
            id: this.generateId(),
            name: name.trim(),
            pricePerPlate: parseFloat(pricePerPlate)
        };
        this.menuItems.push(newItem);
        this.saveMenu();
        return newItem;
    }

    // Update existing menu item
    updateItem(id, name, pricePerPlate) {
        const index = this.menuItems.findIndex(item => item.id === id);
        if (index !== -1) {
            this.menuItems[index] = {
                ...this.menuItems[index],
                name: name.trim(),
                pricePerPlate: parseFloat(pricePerPlate)
            };
            this.saveMenu();
            return this.menuItems[index];
        }
        return null;
    }

    // Delete menu item
    deleteItem(id) {
        const index = this.menuItems.findIndex(item => item.id === id);
        if (index !== -1) {
            this.menuItems.splice(index, 1);
            this.saveMenu();
            return true;
        }
        return false;
    }

    // Get item by ID
    getItemById(id) {
        return this.menuItems.find(item => item.id === id);
    }

    // Generate unique ID
    generateId() {
        return 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}
