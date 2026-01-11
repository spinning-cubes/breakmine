import FlagChecker from "../../misc/FlagChecker.js";
import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";

export default class GuiPopup extends GuiScreen {

    constructor(previousScreen, popup, level) {
        super();
        this.previousScreen = previousScreen;
        this.level = level;
        this.popup = popup;

        this.inventoryWidth = 195;
        this.inventoryHeight = 136;

        this.cantPauseGame = false;
    }

    init() {
        super.init();

        this.x = Math.floor((this.width - this.inventoryWidth) / 2);
        this.y = Math.floor((this.height - this.inventoryHeight) / 2);

        this.buttonList = [];
        this.buttonList.push(new GuiButton("X", this.x + 172, this.y + 3, 20, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.textureBg = this.getTexture(`gui/screen/${this.level}-popup.png`);
        this.drawSprite(
            stack,
            this.textureBg,
            0,
            0,
            this.inventoryWidth,
            this.inventoryHeight,
            this.x,
            this.y,
            this.inventoryWidth,
            this.inventoryHeight
        );
        
        // Title
        this.drawString(stack, this.popup.title, this.x + 23, this.y + 9, 0x404040, false);

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }
}