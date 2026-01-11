import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiSwitchButton from "../widgets/GuiSwitchButton.js";
import GuiSliderButton from "../widgets/GuiSliderButton.js";
import GuiControls from "./GuiControls.js";

export default class GuiError extends GuiScreen {

    constructor() {
        super();

        this.msg = "";
        this.msg2 = "";
        this.title = "";
    }

    setup2(msg, msg2, title) {
        this.msg = msg ?? "";
        this.msg2 = msg2 ?? "";
        this.title = title ?? "Error";
    }

    init() {
        super.init();
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        // Render dirt background
        this.drawBackground(stack, this.textureBackground, this.width, this.height);
        
        // Title
        this.drawCenteredString(stack, this.title, this.width / 2, 40);

        let y = this.height / 2 - 50;
        
        this.drawString(stack, this.msg, 2, y, 0xFFFFFFff);
        this.drawString(stack, this.msg2, 2, y + 10, 0xFFFFFFff);
        
        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }

}
