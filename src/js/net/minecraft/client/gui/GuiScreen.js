import Gui from "./Gui.js";
import GuiTooltip from "./widgets/GuiTooltip.js";

export default class GuiScreen extends Gui {

    constructor() {
        super();

        this.buttonList = [];
        this.previousScreen = null;
        this.hoveredTooltip = null;

        this.cantPauseGame = false;
    }

    setup(minecraft, width, height) {
        this.minecraft = minecraft;
        this.width = width;
        this.height = height;
        this.textureBackground = this.getTexture("gui/background.png");

        this.init();
    }

    init() {
        this.buttonList = [];
    }

    onClose() {

    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.hoveredTooltip = null;
        for (let i in this.buttonList) {
            let button = this.buttonList[i];
            button.minecraft = this.minecraft;
            button.render(stack, mouseX, mouseY, partialTicks);
            if (button.isMouseOver(mouseX, mouseY) && button.getTooltip) {
                this.hoveredTooltip = new GuiTooltip(this.minecraft, button.getTooltip(), mouseX, mouseY);
            }
        }
        if (this.hoveredTooltip) {
            this.hoveredTooltip.render(stack);
        }
    }

    updateScreen() {
        for (let i in this.buttonList) {
            let button = this.buttonList[i];

            button.onTick();
        }
    }

    keyTyped(key, character) {
        if (key === "Escape") {
            this.minecraft.displayScreen(this.previousScreen);
            return true;
        }

        for (let i in this.buttonList) {
            let button = this.buttonList[i];

            button.keyTyped(key, character);
        }

        return false;
    }

    keyReleased(key) {
        for (let i in this.buttonList) {
            let button = this.buttonList[i];

            button.keyReleased(key);
        }

        return false;
    }

    mouseClicked(mouseX, mouseY, mouseButton) {
        for (let i in this.buttonList) {
            let button = this.buttonList[i];

            if (button.isMouseOver(mouseX, mouseY)) {
                button.mouseClicked(mouseX, mouseY, mouseButton);
            }
        }
    }

    mouseRightClicked(mouseX, mouseY, mouseButton) {
        for (let i in this.buttonList) {
            let button = this.buttonList[i];

            if (button.isMouseOver(mouseX, mouseY)) {
                button?.mouseRightClicked(mouseX, mouseY, mouseButton); //not used
            }
        }
    }

    mouseReleased(mouseX, mouseY, mouseButton) {
        for (let i in this.buttonList) {
            let button = this.buttonList[i];

            button.mouseReleased(mouseX, mouseY, mouseButton);
        }
    }

    mouseDragged(mouseX, mouseY, mouseButton) {
        for (let i in this.buttonList) {
            let button = this.buttonList[i];

            button.mouseDragged(mouseX, mouseY, mouseButton);
        }
    }

    drawDefaultBackground(stack) {
        if (this.minecraft) {
            if (this.minecraft.isInGame()) {
                // Render transparent background
                this.drawRect(stack, 0, 0, this.width, this.height, 'black', 0.6);
            } else {
                // Render dirt background
                this.drawBackground(stack, this.textureBackground, this.width, this.height); 
            }
        } else {
            // Render dirt background
            this.drawBackground(stack, this.textureBackground, this.width, this.height);
        }
    }
}
