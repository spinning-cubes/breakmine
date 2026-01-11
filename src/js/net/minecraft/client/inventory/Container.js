export default class Container {

    constructor() {
        this.slots = [];
        this.dirty = true;
    }

    addSlot(slot) {
        this.slots.push(slot);
    }

    swapWithHotbar(slot, inventoryPlayer, hotbarIndex) {
        let slotInventory = slot.inventory;

        let typeId = slotInventory.getItemInSlot(slot.index);
        let data = slotInventory.getItemDataInSlot(slot.index);
        let hotbarTypeId = inventoryPlayer.getItemInSlot(hotbarIndex);
        let hotbarData = inventoryPlayer.getItemDataInSlot(hotbarIndex);

        slotInventory.setItem(slot.index, hotbarTypeId);
        slotInventory.setItemDataInSlot(slot.index, hotbarData);
        inventoryPlayer.setItem(hotbarIndex, typeId);
        inventoryPlayer.setItemDataInSlot(hotbarIndex, data);

        this.dirty = true;
    }

    onSlotRightClick(slot, player) {
        let inventoryPlayer = player.inventory;
        let typeId = slot.inventory.getItemInSlot(slot.index);
        let data = slot.inventory.getItemDataInSlot(slot.index);
        let itemData = inventoryPlayer.itemDataInCursor?.stack_num ?? 1;

        if(inventoryPlayer.itemInCursor === null || inventoryPlayer.itemInCursor === 0) {
            return;
        } else {
            if (typeId === inventoryPlayer.itemInCursor) {
                let prevNum = data?.stack_num ?? 1;
                slot.inventory.setItemDataInSlot(slot.index, {'stack_num': prevNum + 1});
                if (inventoryPlayer.itemDataInCursor?.stack_num <= 1) {
                    inventoryPlayer.itemDataInCursor = {};
                    inventoryPlayer.itemInCursor = 0;
                    return;
                } else {
                    inventoryPlayer.itemDataInCursor.stack_num = itemData - 1;
                }
            } else if (typeId === 0 || typeId === null) {
                slot.inventory.setItem(slot.index, inventoryPlayer.itemInCursor);
                if (inventoryPlayer.itemDataInCursor?.stack_num <= 1) {
                    inventoryPlayer.itemDataInCursor = {};
                    inventoryPlayer.itemInCursor = 0;
                    return;
                } else {
                    inventoryPlayer.itemDataInCursor.stack_num = itemData - 1;
                }
            }
        }
        this.dirty = true;
    }

    onUpdate(slots, player) {
        //
    }

    onSlotClick(slot, player) {
        let inventoryPlayer = player.inventory;
        let typeId = slot.inventory.getItemInSlot(slot.index);
        let data = slot.inventory.getItemDataInSlot(slot.index);
        let itemData = inventoryPlayer.itemDataInCursor?.stack_num ?? 1;

        if(inventoryPlayer.itemInCursor === null || inventoryPlayer.itemInCursor === 0) {
            slot.inventory.setItem(slot.index, 0);
            inventoryPlayer.itemInCursor = typeId;
            inventoryPlayer.itemDataInCursor = data;
        } else {
            let prevNum = data?.stack_num ?? 1;
            slot.inventory.setItem(slot.index, inventoryPlayer.itemInCursor);
            slot.inventory.setItemDataInSlot(slot.index, inventoryPlayer.itemDataInCursor);
            if (typeId === inventoryPlayer.itemInCursor) {
                slot.inventory.setItemDataInSlot(slot.index, {'stack_num': prevNum + itemData});
                inventoryPlayer.itemInCursor = 0;
                inventoryPlayer.itemDataInCursor = {};
            } else {
                inventoryPlayer.itemInCursor = typeId;
                inventoryPlayer.itemDataInCursor = data;
            }
        }
        this.dirty = true;
    }

}
