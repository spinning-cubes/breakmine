import Gui from "../Gui.js";
import ChatLine from "../../../util/ChatLine.js";
import GuiChat from "../screens/GuiChat.js";
import MathHelper from "../../../util/MathHelper.js";
import AddonContext from "../../addon/AddonContext.js";

export default class ChatOverlay extends Gui {

    constructor(minecraft) {
        super(minecraft);

        this.chatWidth = 320;

        this.messages = [];
        this.sentHistory = [];
        this.dirty = true;
    }

    render(stack, mouseX, mouseY, partialTicks) {
        let chatOpen = this.minecraft.currentScreen instanceof GuiChat;

        for (let i = 0; i < this.messages.length; i++) {
            let message = this.messages[i];
            
            if (message.updateCounter >= 200 && !chatOpen) {
                continue;
            }
            
            let opacity = MathHelper.clamp((1.0 - message.updateCounter / 200) * 10, 0.0, 1.0);
            let alpha = Math.floor(255 * opacity * opacity);
            if (chatOpen) {
                alpha = 255;
            }

            if (alpha > 0) {
                let y = this.minecraft.window.height - 40 - i * 9;

                let color = 0xffffff;

                if (message.color === 'yellow') {
                    color = 0xffff00;
                } else if (message.color === 'red') {
                    color = 0xff0000;
                } else if (message.color === 'green') {
                    color = 0x00ff00;
                } else if (message.color === 'blue') {
                    color = 0x0000ff;
                }

                this.drawRect(stack, 2, y - 1, 2 + this.chatWidth, y + 8, '#000000', alpha / 2 / 255);
                this.drawString(stack, message.message, 2, y, color + (alpha << 24), true, false);
            }
        }
        this.dirty = false;
    }

    onTick() {
        for (let i = 0; i < this.messages.length; i++) {
            let message = this.messages[i];
            message.updateCounter++;

            if (message.updateCounter >= 180 && message.updateCounter <= 200) {
                this.dirty = true;
            }
        }
    }

    addMessageJson(json) {
        const text = AddonContext.MixinSystem.callEvent('chatMessage', { message: json.text ?? json }).message ?? json ?? '';
        const color = json.color ?? null;
        
        const lines = this.minecraft.fontRenderer.listFormattedStringToWidth(text, this.chatWidth);
        
        for (let line of lines) {
            this.messages.splice(0, 0, new ChatLine(line, color));
        }
        this.dirty = true;
    }

    addMessage(message) {
        const lines = this.minecraft.fontRenderer.listFormattedStringToWidth(AddonContext.MixinSystem.callEvent('chatMessage', { message: message }).message, this.chatWidth);
        
        for (let line of lines) {
            this.messages.splice(0, 0, new ChatLine(line));
        }
        this.dirty = true;
    }

    addMessageToSentHistory(message) {
        this.sentHistory.splice(0, 0, message);
        this.dirty = true;
    }

    isDirty() {
        return this.dirty;
    }

    setDirty() {
        this.dirty = true;
    }
}