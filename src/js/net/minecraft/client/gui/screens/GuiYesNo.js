import GuiScreen from "../GuiScreen.js";
import GuiSmallButton from "../widgets/GuiSmallButton.js";

export default class GuiYesNo extends GuiScreen {

    constructor(previousScreen, str1, str2, btn1, btn2, callback) {
        super();

        this.previousScreen = previousScreen;
        this.callback = callback;
        this.str1 = str1;
        this.str2 = str2;
        this.btn1 = btn1;
        this.btn2 = btn2;
    }

    init() {
        super.init();

        this.buttonYes = new GuiSmallButton(this.btn1, this.width / 2 - 155, this.height / 6 + 96, () => {
            this.callback();
            this.minecraft.displayScreen(this.previousScreen);
        }, this.minecraft);

        this.buttonNo = new GuiSmallButton(this.btn2, this.width / 2 - 155 + 160, this.height / 6 + 96, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }, this.minecraft);

        this.buttonList.push(this.buttonYes);
        this.buttonList.push(this.buttonNo);
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.drawDefaultBackground(stack);
        super.drawScreen(stack, mouseX, mouseY, partialTicks);
        this.drawCenteredString(stack, this.str1, this.width / 2, 70);
        this.drawCenteredString(stack, this.str2, this.width / 2, 90);
    }
    
    onClose() {

    }
}