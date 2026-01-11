import Gui from "../Gui.js";

export default class GuiTooltip extends Gui {
    constructor(minecraft, text, mouseX, mouseY) {
        super(minecraft);
        this.text = text;
        this.mouseX = mouseX;
        this.mouseY = mouseY;
    }

    render(stack) {
        if (!this.text) {
            return;
        }

        const lines = this.text.split('\n');
        
        let maxWidth = 0;
        for (const line of lines) {
            const width = this.getStringWidth(stack, line, true);
            if (width > maxWidth) {
                maxWidth = width;
            }
        }

        for (let index = 0; index < lines.length; index++) {
            const string = lines[index];
            const factor = 10 * index;
            this.drawLine(stack, string, this.mouseX, this.mouseY + factor, maxWidth); 
        }
    }

    drawLine(stack, text, mouseX, mouseY, maxWidth) {
        const padding = 2;
        
        const textWidth = maxWidth; 
        
        const textHeight = 8;
        const tooltipWidth = textWidth + padding * 2;
        const tooltipHeight = textHeight + padding * 2;
        let x = this.mouseX + 4;
        const y = mouseY - 10;
        const screenWidth = this.minecraft.window.width; 
        
        if (x + tooltipWidth > screenWidth) { 
            x = mouseX - 4 - tooltipWidth;
        }
        
        this.drawRect(stack, x, y, x + tooltipWidth, y + tooltipHeight, 'rgba(0,0,0,0.8)');
        this.drawString(stack, text, x + padding, y + padding, 0xFFFFFFFF, true, false);
    }
}