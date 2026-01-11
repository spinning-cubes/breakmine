import Gui from "../../gui/Gui.js";

export default class StackRenderer extends Gui {

    constructor(minecraft, canvas) {
        super(minecraft);
        this.canvas = canvas;
        this.context = canvas.getContext('2d');
        this.context.webkitImageSmoothingEnabled = false;
        this.context.mozImageSmoothingEnabled = false;
        this.context.imageSmoothingEnabled = false;
    }

    render(text, x, y, count) {
        this.context.webkitImageSmoothingEnabled = false;
        this.context.mozImageSmoothingEnabled = false;
        this.context.imageSmoothingEnabled = false;
        this.context.textAlign = 'right';
        this.context.textBaseline = 'bottom';
        
        this.drawString(this.context, text, x, y, -1, true);
    }
    
    clear() {
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}
