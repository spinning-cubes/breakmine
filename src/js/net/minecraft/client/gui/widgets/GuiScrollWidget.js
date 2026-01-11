import Gui from "../Gui.js";

export default class GuiScrollWidget extends Gui {
    constructor(minecraft, x, y, width, height) {
        super(minecraft);
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.scrollOffset = 0; // Current row offset
        this.maxScroll = 0;    // Maximum possible row offset
        this.isScrolling = false;
        
        this.itemList = [];
        this.rowsVisible = Math.floor(height / 12); // Assume 12px per row
        this.columns = 1;
    }

    // Call this whenever the data list changes
    setContent(list, columns = 1) {
        this.itemList = list;
        this.columns = columns;
        const totalRows = Math.ceil(this.itemList.length / this.columns);
        this.maxScroll = Math.max(0, totalRows - this.rowsVisible);
        this.scrollOffset = Math.min(this.scrollOffset, this.maxScroll);
    }

    render(stack, mouseX, mouseY) {
        // 1. Draw Background/Track
        this.drawRect(stack, this.x, this.y, this.x + this.width, this.y + this.height, "#000000", 0.5);

        // 2. Draw Scroll Thumb (2x5 White Rectangle)
        if (this.maxScroll > 0) {
            const trackHeight = this.height;
            const thumbHeight = 5; // Requested height
            const thumbWidth = 2;  // Requested width
            
            const scrollPercent = this.scrollOffset / this.maxScroll;
            const availableTrack = trackHeight - thumbHeight;
            
            // Positioned at the far right of the widget
            const thumbX = this.x + this.width - thumbWidth - 1;
            const thumbY = this.y + (scrollPercent * availableTrack);

            this.drawRect(stack, thumbX, thumbY, thumbX + thumbWidth, thumbY + thumbHeight, "#FFFFFF", 1.0);
        }
    }

    handleScrollInput(mouseY) {
        const thumbHeight = 5;
        const scrollRange = this.height - thumbHeight;
        let relativeY = mouseY - this.y - (thumbHeight / 2);
        
        let scrollPercent = relativeY / scrollRange;
        scrollPercent = Math.max(0, Math.min(1, scrollPercent));

        this.scrollOffset = Math.round(scrollPercent * this.maxScroll);
    }

    mouseClicked(mouseX, mouseY, button) {
        if (this.isMouseOver(mouseX, mouseY)) {
            // Check if clicking near the right edge where the thumb is
            if (mouseX >= this.x + this.width - 5) {
                this.isScrolling = true;
                this.handleScrollInput(mouseY);
            }
        }
    }

    mouseReleased(mouseX, mouseY, button) {
        this.isScrolling = false;
    }

    mouseDragged(mouseX, mouseY, button) {
        if (this.isScrolling) {
            this.handleScrollInput(mouseY);
        }
    }

    mouseScroll(mouseX, mouseY, direction) {
        if (this.isMouseOver(mouseX, mouseY)) {
            // direction > 0 is scroll up
            const amount = direction > 0 ? -1 : 1;
            this.scrollOffset = Math.max(0, Math.min(this.maxScroll, this.scrollOffset + amount));
            return true;
        }
        return false;
    }

    isMouseOver(mouseX, mouseY) {
        return mouseX >= this.x && mouseX <= this.x + this.width &&
               mouseY >= this.y && mouseY <= this.y + this.height;
    }
}