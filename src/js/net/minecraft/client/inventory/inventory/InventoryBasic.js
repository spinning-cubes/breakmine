import Inventory from "../Inventory.js";

export default class InventoryBasic extends Inventory {

    constructor() {
        super("basic");

        this.items = [];
        this.itemData = [];
    }

    getItemDataInSlot(index) {
        return this.itemData[index];
    }

    setItemDataInSlot(index, data) {
        this.itemData[index] = data;
    }

    getItemInSlot(index) {
        return this.items[index];
    }

    setItem(index, typeId) {
        this.items[index] = typeId;
        this.setItemDataInSlot(index, {'stack_num': 1});
    }

    toBase64() {
        const inventoryState = {
            items: this.items.map(item => (item === null ? 0 : item)),
            itemData: this.itemData.map(item => (item === null ? {'stack_num': 1} : item)),
            selectedSlotIndex: 0
        };
        console.warn(inventoryState, this.itemInCursor);
        const jsonString = JSON.stringify(inventoryState);
        return btoa(jsonString);
    }

    fromBase64(base64String) {
        try {
            const jsonString = atob(base64String);
            const inventoryState = JSON.parse(jsonString);

            this.items = inventoryState.items || [];
            this.itemData = inventoryState.itemData || [];
            this.itemInCursor = null; 
            this.itemDataInCursor = {};

        } catch (e) {
            console.error("Error deserializing inventory from Base64:", e);
        }
    }

}
