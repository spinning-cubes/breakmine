import Gui from "../../gui/Gui.js";

export default class TooltipRenderer extends Gui {

    constructor(minecraft, canvas) {
        super(minecraft);
        this.canvas = canvas;
        this.context = canvas.getContext('2d');
    }

    render(text, mouseX, mouseY) {
        this.context.webkitImageSmoothingEnabled = false;
        this.context.mozImageSmoothingEnabled = false;
        this.context.imageSmoothingEnabled = false;
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (!text) {
            return;
        }

        const lines = text.split('\n');
        
        let maxWidth = 0;
        for (const line of lines) {
            const width = this.getStringWidth(this.context, line, true);
            if (width > maxWidth) {
                maxWidth = width;
            }
        }

        for (let index = 0; index < lines.length; index++) {
            const string = lines[index];
            const factor = 10 * index;
            this.drawLine(string, mouseX, mouseY + factor, maxWidth); 
        }
    }

    drawLine(text, mouseX, mouseY, maxWidth) {
        const padding = 2;
        
        const textWidth = maxWidth; 
        
        const textHeight = 8;
        const tooltipWidth = textWidth + padding * 2;
        const tooltipHeight = textHeight + padding * 2;
        let x = mouseX + 4;
        const y = mouseY - 10;
        const screenWidth = this.minecraft.window.width; 
        
        if (x + tooltipWidth > screenWidth) { 
            x = mouseX - 4 - tooltipWidth;
        }
        
        this.drawRect(this.context, x, y, x + tooltipWidth, y + tooltipHeight, 'rgba(0,0,0,0.8)');
        this.drawString(this.context, text, x + padding, y + padding, 0xFFFFFFFF, true, false);
    }
    
    clear() {
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}