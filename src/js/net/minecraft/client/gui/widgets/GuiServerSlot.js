import GuiButton from "./GuiButton.js";

export default class GuiServerSlot extends GuiButton {

    worldName = "";
    worldDate = "";
    worldDetails = "";
    
    constructor(worldData, x, y, width, height, callback, minecraft) {
        super(worldData.name, x, y, width, height, callback, minecraft); 
        
        this.worldName = worldData.name;
        this.worldDate = worldData.date;
        this.worldDetails = worldData.details;

        this.drawButton = () => {}; 
    }

    render(stack, mouseX, mouseY, partialTicks) {
        if (!this.renderE) {return};
        
        const slotX = this.x;
        const slotY = this.y;
        
        const WHITE = 16777215;
        const GRAY = 8421504;
        
        this.drawString(stack, this.worldName, slotX + 2, slotY + 1, WHITE, false, false);
        this.drawString(stack, this.worldDate, slotX + 2, slotY + 12, GRAY, false, false);
        this.drawString(stack, this.worldDetails, slotX + 2, slotY + 22, GRAY, false, false);
    }
    
    mouseClicked(mouseX, mouseY, mouseButton) {
        if (this.isMouseOver(mouseX, mouseY)) {
            this.callback(); 
        }
    }
}