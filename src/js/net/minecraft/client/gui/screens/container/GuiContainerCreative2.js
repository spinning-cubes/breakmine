import GuiContainer from "../GuiContainer.js";
import GuiContainerCreative from "./GuiContainerCreative.js";
import GuiContainerCreative3 from "./GuiContainerCreative3.js";
import ContainerCreative from "../../../inventory/container/ContainerCreative.js";
import InventoryBasic from "../../../inventory/inventory/InventoryBasic.js";

export default class GuiContainerCreative2 extends GuiContainer {

    static inventory = new InventoryBasic();

    constructor(player) {
        super(new ContainerCreative(player, 52));
        this.player = player;

        this.inventoryWidth = 195;
        this.inventoryHeight = 136;

        this.cantPauseGame = true;
    }

    init() {
        this.textureInventory = this.getTexture("gui/container/creative.png");

        super.init();
    }

    drawTitle(stack) {
        this.drawString(stack, "Creative Inventory - Page 2", this.x + 8, this.y + 6, 0x404040, false);
    }

    drawInventoryBackground(stack) {
        this.drawSprite(
            stack,
            this.textureInventory,
            0,
            0,
            this.inventoryWidth,
            this.inventoryHeight,
            this.x,
            this.y,
            this.inventoryWidth,
            this.inventoryHeight
        );
    }

    keyTyped(key, character) {
        if (key === this.minecraft.settings.keyOpenInventory) {
            this.minecraft.displayScreen(null);
            return true;
        }

        if (key === "ArrowLeft") {
            this.minecraft.displayScreen(new GuiContainerCreative(this.player));
            return true;
        }

        if (key === "ArrowRight") {
            this.minecraft.displayScreen(new GuiContainerCreative3(this.player));
            return true;
        }

        return super.keyTyped(key, character);
    }

}