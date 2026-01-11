import Container from "../Container.js";
import Slot from "../Slot.js";
import Block from "../../world/block/Block.js";
import GuiContainerCraftingTable from "../../gui/screens/container/GuiContainerCraftingTable.js";
import Recipe from "../recipes/Recipe.js";

export default class ContainerCraftingTable extends Container {

    constructor(player, minecraft) {
        super();

        this.minecraft = player.minecraft;

        this.itemList = [];

        let playerInventory = player.inventory;

        //this.minecraft.reportError("This is a bit broken!", "Beware! - ContainerCraftingTable.js");

        // Add crafting table slots
        for (let y = 0; y < 3; ++y) {
            for (let x = 0; x < 3; ++x) {
                console.log((y * 3 + x) + 36);
                this.addSlot(new Slot(playerInventory,  (y * 3 + x) + 36, 30 + x * 18, 17 + y * 18));
            }
        }

        // Add crafting result slot
        this.addSlot(new Slot(playerInventory, 45, 124, 35));

        // Add inventory slots
        for (let y = 0; y < 3; ++y) {
            for (let x = 0; x < 9; ++x) {
                this.addSlot(new Slot(playerInventory,  (y * 9 + x) + 9, 8 + x * 18, 84 + y * 18));
            }
        }

        // Add player hotbar
        for (let x = 0; x < 9; ++x) {
            this.addSlot(new Slot(playerInventory, x, 8 + x * 18, 142));
        }

        this.initItems();
        this.scrollTo(0);
    }

    onUpdate(slots, player) {
        let accKey = '';
        let items = [];
        slots.forEach(slot => {
            if (slot.index >= 36 && slot.index <= 44) {
                accKey += player.inventory.getItemInSlot(slot.index).toString() + '_';
                items.push(player.inventory.getItemInSlot(slot.index));
            }
        });
        let prevNum = player.inventory.getItemDataInSlot(45)['stack_num'] ?? 1;
        let prevType = player.inventory.getItemInSlot(45);
        this.minecraft.recipeRegistry.recipes.forEach(recipe => {
            if (recipe.tiny === false) {
                let output = recipe.process(accKey, items);
                if (output.code === 1) {
                    slots.forEach(slot => {
                        if (slot.index >= 36 && slot.index <= 44) {
                            let num = player.inventory.getItemDataInSlot(slot.index)['stack_num'] ?? 1;
                            let id = player.inventory.getItemInSlot(slot.index) ?? 0;
                            if (num === 1) {
                                player.inventory.setItem(slot.index, 0);
                            } else if (num > 1) {
                                player.inventory.setItem(slot.index, id);
                                player.inventory.setItemDataInSlot(slot.index, {'stack_num': num - 1});
                            }
                        }
                    });
                    if (prevType === 0) {
                        prevNum = 0;
                    }
                    player.inventory.setItem(45, output.id);
                    player.inventory.setItemDataInSlot(45, {'stack_num': prevNum + output.amount});
                }
            }
        });
    }

    scrollTo(scrollOffset) {
        let xOffset = (this.itemList.length + 9 - 1) / 9 - 5;
        let yOffset = Math.floor((scrollOffset * xOffset) + 0.5);

        if (yOffset < 0) {
            yOffset = 0;
        }

        for (let y = 0; y < 5; ++y) {
            for (let x = 0; x < 9; ++x) {
                let index = x + (y + yOffset) * 9;

                if (index >= 0 && index < this.itemList.length) {
                    GuiContainerCraftingTable.inventory.setItem(x + y * 9, this.itemList[index]);
                } else {
                    GuiContainerCraftingTable.inventory.setItem(x + y * 9, null);
                }
            }
        }
    }

    initItems() {
        Block.blocks.forEach((block) => {
            this.itemList.push(block.getId());
        });
    }
}
