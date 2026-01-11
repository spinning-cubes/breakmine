import Container from "../Container.js";
import Slot from "../Slot.js";
import Block from "../../world/block/Block.js";
import GuiContainerSurvival from "../../gui/screens/container/GuiContainerSurvival.js";

export default class ContainerSurvival extends Container {

    constructor(player) {
        super();

        this.itemList = [];

        this.minecraft = player.minecraft;

        let playerInventory = player.inventory;

        // Add crafting slots (lazy)
        let offset = 46;
        this.addSlot(new Slot(playerInventory, offset + 0, 100 - 12, 26)); //top left,46
        this.addSlot(new Slot(playerInventory, offset + 1, 100 + 6, 26)); //top right,47
        this.addSlot(new Slot(playerInventory, offset + 2, 100 - 12, 44)); //bottom left,48
        this.addSlot(new Slot(playerInventory, offset + 3, 100 + 6, 44)); //bottom right,49

        // Add crafting result slot
        this.addSlot(new Slot(playerInventory, offset + 4, 144, 36));//50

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
            if (slot.index >= 46 && slot.index <= 49) {
                accKey += player.inventory.getItemInSlot(slot.index).toString() + '_';
                items.push(player.inventory.getItemInSlot(slot.index));
                /*if (slot.index === 47) {
                    accKey += '0_';
                } else if (slot.index === 49) {
                    accKey += '0_0_0_0_';
                }*/
            }
        });
        let prevNum = player.inventory.getItemDataInSlot(50)['stack_num'] ?? 1;
        let prevType = player.inventory.getItemInSlot(50);
        this.minecraft.recipeRegistry.recipes.forEach(recipe => {
            if (recipe.tiny === true) {
                let output = recipe.process(accKey, items);
                if (output.code === 1) {
                    slots.forEach(slot => {
                        if (slot.index >= 46 && slot.index <= 49) {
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
                    player.inventory.setItem(50, output.id);
                    player.inventory.setItemDataInSlot(50, {'stack_num': prevNum + output.amount});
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
                    GuiContainerSurvival.inventory.setItem(x + y * 9, this.itemList[index]);
                } else {
                    GuiContainerSurvival.inventory.setItem(x + y * 9, null);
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
