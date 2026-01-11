import GuiScreen from "../GuiScreen.js";
import Block from "../../world/block/Block.js";
import GuiTooltip from "../widgets/GuiTooltip.js";

export default class GuiContainer extends GuiScreen {

    constructor(container) {
        super();

        this.inventoryWidth = 176;
        this.inventoryHeight = 166;

        this.container = container;

        this.hoverSlot = null;
        this.hoveredTooltip = null;
        this.hoveredId = 0;
    }

    init() {
        super.init();

        this.x = Math.floor((this.width - this.inventoryWidth) / 2);
        this.y = Math.floor((this.height - this.inventoryHeight) / 2);
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.drawDefaultBackground(stack);
        this.drawInventoryBackground(stack);
        this.container.onUpdate(this.container.slots, this.minecraft.player);

        // Rebuild items
        if (this.container.dirty) {
            this.container.dirty = false;
            this.minecraft.itemRenderer.destroy("inventory");
            this.minecraft.itemRenderer.scheduleDirty("hotbar");
        }

        this.minecraft.stackRenderer.clear();
        this.minecraft.window.canvasItems2.getContext('2d').clearRect(0, 0, this.minecraft.window.canvasItems2.width, this.minecraft.window.canvasItems2.height); 

        // Draw slots
        this.hoverSlot = null;
        this.hoveredTooltip = null; // Reset the tooltip for this frame
        this.container.slots.forEach(slot => {
            this.drawSlot(stack, slot, mouseX, mouseY);
        });

        // Draw item in cursor
        let inventoryPlayer = this.minecraft.player.inventory;
        let typeId = inventoryPlayer.itemInCursor;

        if (typeId !== null && typeId !== 0) {
            let block = Block.getById(typeId);
            this.minecraft.itemRenderer.zIndex = 10;
            this.minecraft.itemRenderer.renderItemInGui(
                "inventory",
                "cursor",
                block,
                mouseX,
                mouseY,
                1,
                new GuiScreen(),
                mouseX,
                mouseY,
                stack
            );
            stack.webkitImageSmoothingEnabled = false;
            stack.mozImageSmoothingEnabled = false;
            stack.imageSmoothingEnabled = false;
            this.minecraft.itemRenderer.zIndex = 0;
            if (inventoryPlayer.itemDataInCursor['stack_num'] && inventoryPlayer.itemDataInCursor['stack_num']?.toString() > 1) {
                let newString = inventoryPlayer.itemDataInCursor['stack_num']?.toString();
                if (newString.charAt(0) === '0') { // fix "0" appearing at start sometimes
                    newString = newString.slice(1);
                }
                this.minecraft.stackRenderer.render(newString, mouseX + 3, mouseY + 2);
            }
        } else {
            this.minecraft.itemRenderer.destroy("inventory", "cursor");
        }

        // Draw title
        this.drawTitle(stack);

        // Draw the tooltip last to ensure it's on top of everything
        //if (this.hoveredTooltip) {this.hoveredTooltip.render(stack);}
        if (this.hoveredTooltip) {
            this.minecraft.tooltipRenderer.render(this.hoveredTooltip.text, this.hoveredTooltip.mouseX, this.hoveredTooltip.mouseY)
        } else {
            this.minecraft.tooltipRenderer.context.clearRect(0, 0, this.minecraft.tooltipRenderer.canvas.width, this.minecraft.tooltipRenderer.canvas.height);
        }

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }

    mouseClicked(mouseX, mouseY, mouseButton) {
        super.mouseClicked(mouseX, mouseY, mouseButton);

        for (const slot of this.container.slots) {
            if (this.isMouseOverSlot(slot, mouseX, mouseY)) {
                this.container.onSlotClick(slot, this.minecraft.player);
            }
        }
    }

    mouseRightClicked(mouseX, mouseY, mouseButton) {
        super.mouseRightClicked(mouseX, mouseY, mouseButton);

        for (const slot of this.container.slots) {
            if (this.isMouseOverSlot(slot, mouseX, mouseY)) {
                this.container.onSlotRightClick(slot, this.minecraft.player);
            }
        }
    }

    keyTyped(key, character) {
        // Swap to slot
        for (let i = 1; i <= 9; i++) {
            if (key === 'Digit' + i && this.hoverSlot !== null) {
                this.container.swapWithHotbar(this.hoverSlot, this.minecraft.player.inventory, i - 1);
            }
        }

        return super.keyTyped(key, character);
    }

    drawSlot(stack, slot, mouseX, mouseY) {
        let x = this.x + slot.x;
        let y = this.y + slot.y;

        let inventory = slot.inventory;
        let typeId = inventory.getItemInSlot(slot.index);
        let data = inventory.getItemDataInSlot(slot.index);
        let isMouseOver = this.isMouseOverSlot(slot, mouseX, mouseY);

        // Render item
        if (typeId === null || typeId === undefined) {
            inventory.setItem(slot.index, 0);
        }

        if (typeId !== null && typeId !== 0 && data) {
            let block = Block.getById(typeId);
            if (block === null || block === undefined) {
                inventory.setItem(slot.index, 0);
            }
            this.minecraft.itemRenderer.renderItemInGui(
                "inventory",
                inventory.name + ":" + slot.index,
                block,
                x + 8,
                y + 8,
                isMouseOver ? 1.5 : 1,
                new GuiScreen(),
                mouseX,
                mouseY,
                stack
            );

            stack.webkitImageSmoothingEnabled = false;
            stack.mozImageSmoothingEnabled = false;
            stack.imageSmoothingEnabled = false;
            if (data['stack_num'] && data['stack_num']?.toString() > 1) {
                let newString = data['stack_num']?.toString();
                if (newString.charAt(0) === '0') { // fix "0" appearing at start sometimes
                    newString = newString.slice(1);
                }
                this.minecraft.stackRenderer.render(newString, x + 10, y + 10);
            }
            if (isMouseOver) {
                const tooltipText = `${block.name}\n§9${block.registeredMod ?? "Breakmine"}§r`; //\n§7#${block.id}
                this.hoveredTooltip = new GuiTooltip(this.minecraft, tooltipText, mouseX, mouseY);
            }
        } else {
            // Destroy the cached item when slot is empty
            this.minecraft.itemRenderer.destroy("inventory", inventory.name + ":" + slot.index);
        }

        // Hover rectangle
        if (isMouseOver) {
            this.drawRect(stack, x, y, x + 16, y + 16, '#ffffff', 0.5);
            this.hoverSlot = slot;
        }
    }

    onClose() {
        super.onClose();

        this.minecraft.player.inventory.itemInCursor = null;
        this.minecraft.itemRenderer.destroy("inventory");
        this.minecraft.tooltipRenderer.context.clearRect(0, 0, this.minecraft.tooltipRenderer.canvas.width, this.minecraft.tooltipRenderer.canvas.height);
        this.minecraft.stackRenderer.clear();
    }

    drawTitle(stack) {

    }

    drawInventoryBackground(stack) {

    }

    isMouseOverSlot(slot, mouseX, mouseY) {
        let x = this.x + slot.x;
        let y = this.y + slot.y;
        return mouseX >= x && mouseX <= x + 16 && mouseY >= y && mouseY <= y + 16;
    }
}
