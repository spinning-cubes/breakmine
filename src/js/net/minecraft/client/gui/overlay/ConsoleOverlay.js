import Gui from "../Gui.js";
import FontRenderer from "../../render/gui/FontRenderer.js";

export default class ConsoleOverlay extends Gui {
    constructor(minecraft) {
        super(minecraft);
        this.input = "";
        this.isOpen = false;
        this.cursorTimer = 0;
        this.historyIndex = -1; // For future command history navigation
    }

    render(stack) {
        const width = this.minecraft.window.width;
        const height = this.minecraft.window.height;
        stack.webkitImageSmoothingEnabled = false;
        stack.mozImageSmoothingEnabled = false;
        stack.imageSmoothingEnabled = false;
        stack.clearRect(0, 0, width, height);
        if (!this.isOpen) return;

        const lineHeight = FontRenderer.FONT_HEIGHT + 2;
        const consoleHeight = height / 3;

        this.drawRect(stack, 0, 0, width, consoleHeight, 'rgba(0, 0, 0, 0.8)');
        const logs = window.mcLogHistory || [];
        const startY = consoleHeight - lineHeight - 5;
        
        for (let i = 0; i < logs.length; i++) {
            const logEntry = logs[logs.length - 1 - i];
            const yPos = startY - (i * lineHeight) - 5;
            
            if (yPos < 0) break;
            let color = 0xffffffff;
            if (logEntry.split(' ')[1].includes('/ERROR]')) color = 0xffff5555;
            if (logEntry.split(' ')[1].includes('/WARN]')) color = 0xffffaa00;

            this.drawString(stack, logEntry, 4, yPos, color, true);
        }

        this.drawRect(stack, 0, consoleHeight - lineHeight, width, consoleHeight, 'rgba(255, 255, 255, 0.1)');
        
        this.cursorTimer++;
        const showCursor = (Math.floor(this.cursorTimer / 15) % 2 === 0);
        const displayInput = `> ${this.input}${showCursor ? "_" : ""}`;
        
        this.drawString(stack, displayInput, 4, consoleHeight - lineHeight + 1, 0xffffff00, true);
    }

    handleInput(event) {
        if (!this.isOpen) return;

        if (event.key === "Enter") {
            this.execute();
        } else if (event.key === "Backspace") {
            this.input = this.input.slice(0, -1);
        } else if (event.key === "Escape") {
            this.toggle();
        } else if (event.key.length === 1) {
            this.input += event.key;
        }
    }

    execute() {
        const cmd = this.input.trim();
        if (cmd === "") return;

        try {
            // indirect eval to run in global scope
            const result = (0, eval)(cmd);
            if (result !== undefined) {
                console.fakeLog('Console', `${result}`);
            }
        } catch (err) {
            console.fakeError('Console', `${err.message}`);
        }

        this.input = "";
    }

    toggle() {
        this.isOpen = !this.isOpen;
        this.input = "";
    }
}