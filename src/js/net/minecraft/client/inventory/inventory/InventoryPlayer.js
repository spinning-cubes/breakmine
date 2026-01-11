import Inventory from "../Inventory.js";

export default class InventoryPlayer extends Inventory {

    constructor() {
        super("player");

        this.selectedSlotIndex = 0;
        this.itemInCursor = null;
        this.itemDataInCursor = {};
        this.items = [];
        this.itemData = [];
    }

    setItem(index, typeId) {
        this.items[index] = typeId === null ? 0 : typeId;
        this.setItemDataInSlot(index, {'stack_num': 1});
    }

    setItemDataInSlot(index, data) {
        this.itemData[index] = data;
    }

    setItemInSelectedSlot(typeId) {
        this.items[this.selectedSlotIndex] = typeId;
    }

    setItemDataInSelectedSlot(data) {
        this.itemData[this.selectedSlotIndex] = data;
    }

    getItemInSelectedSlot() {
        return this.getItemInSlot(this.selectedSlotIndex);
    }

    getItemDataInSelectedSlot() {
        return this.getItemDataInSlot(this.selectedSlotIndex);
    }

    shiftSelectedSlot(offset) {
        if (this.selectedSlotIndex + offset < 0) {
            this.selectedSlotIndex = 9 + (this.selectedSlotIndex + offset);
        } else {
            this.selectedSlotIndex = (this.selectedSlotIndex + offset) % 9;
        }
    }

    getItemInSlot(slot) {
        return this.items.hasOwnProperty(slot) ? this.items[slot] : 0;
    }

    getItemDataInSlot(slot) {
        return this.itemData.hasOwnProperty(slot) ? this.itemData[slot] : {};
    }

    toBase64() {
        const inventoryState = {
            items: this.items.map(item => (item === null ? 0 : item)),
            itemData: this.itemData.map(item => (item === null ? {'stack_num': 1} : item)),
            selectedSlotIndex: this.selectedSlotIndex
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
            for (let index = 0; index < this.items.length; index++) {
                if (this.items[index] === null) {
                    this.items[index] = 0;
                }
            }
            for (let index = 0; index < this.itemData.length; index++) {
                if (this.itemData[index] === null) {
                    this.itemData[index] = {};
                }
            }
            this.selectedSlotIndex = inventoryState.selectedSlotIndex || 0;
            this.itemInCursor = null; 
            this.itemDataInCursor = {};

        } catch (e) {
            console.error("Error deserializing inventory from Base64:", e);
        }
    }
}