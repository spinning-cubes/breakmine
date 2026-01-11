import Gui from "../Gui.js";

export default class GuiButton extends Gui {

    constructor(string, x, y, width, height, callback, minecraft = null) {
        super(minecraft);

        this.string = string;
        this.enabled = true;

        this.renderE = true;

        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.callback = callback;

        this.tooltip = "";

        this.getTooltip = () => {
            return this.tooltip;
        };
    }

    render(stack, mouseX, mouseY, partialTicks) {
        if (!this.renderE) {return};
        let mouseOver = this.isMouseOver(mouseX, mouseY);
        this.drawButton(stack, this.enabled, mouseOver, this.x, this.y, this.width, this.height);
        this.drawCenteredString(stack, this.string, this.x + this.width / 2, this.y + this.height / 2 - 4);
    }

    onPress() {
        if (this.enabled && this.renderE) {
            this.callback();
        }
    }

    onTick() {

    }

    mouseClicked(mouseX, mouseY, mouseButton) {
        this.onPress();
    }

    mouseReleased(mouseX, mouseY, mouseButton) {

    }

    mouseDragged(mouseX, mouseY, mouseButton) {

    }

    keyTyped(key, character) {

    }

    keyReleased(key) {

    }

    isMouseOver(mouseX, mouseY) {
        return mouseX > this.x && mouseX < this.x + this.width && mouseY > this.y && mouseY < this.y + this.height;
    }

    drawButton(stack, enabled, mouseOver, x, y, width, height) {
        let textureGui = this.getTexture("gui/gui.png");
        let spriteY = 66 + (enabled ? (mouseOver ? 20 : 0) : -20);

        // Use Math.floor to get a solid integer for the left side
        let leftWidth = Math.floor(width / 2);
        // Subtract from total width to ensure the right side covers the remainder
        let rightWidth = width - leftWidth;

        // Draw left side of the button
        this.drawSprite(stack, textureGui, 0, spriteY, leftWidth, 20, x, y, leftWidth, height);
        
        // Draw right side of the button (starting exactly where the left side ends)
        this.drawSprite(stack, textureGui, 200 - rightWidth, spriteY, rightWidth, 20, x + leftWidth, y, rightWidth, height);
    }

    setEnabled(enabled) {
        this.enabled = enabled;
        return this;
    }

}
