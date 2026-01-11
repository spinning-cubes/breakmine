import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiSwitchButton from "../widgets/GuiSwitchButton.js";
import GuiSwitchButtonGraphics from "../widgets/GuiSwitchButtonGraphics.js";
import GuiSliderButton from "../widgets/GuiSliderButton.js";
import GuiControls from "./GuiControls.js";
import GuiGraphics from "./GuiGraphics.js";
import GuiCredits from "./GuiCredits.js";

export default class GuiOptions extends GuiScreen {

    constructor(previousScreen) {
        super();

        this.previousScreen = previousScreen;
        this.renderDistance = {tooltip: ''};
    }

    init() {
        super.init();

        let settings = this.minecraft.settings;

        let y = this.height / 2 - 50;

        this.buttonList.push(new GuiButton("Credits...", this.width / 2 - 100, y - 24, 200, 20, value => {
            this.minecraft.displayScreen(new GuiCredits(this));
        }));

        this.buttonList.push(new GuiButton("Graphics...", this.width / 2 - 100, y, 200, 20, value => {
            //settings.noFrustum = value;
            //this.minecraft.worldRenderer.rebuildAll();
            this.minecraft.displayScreen(new GuiGraphics(this));
        }));
        this.buttonList.push(new GuiSwitchButton("View Bobbing", settings.viewBobbing, this.width / 2 - 100, y + 24, 200, 20, value => {
            settings.viewBobbing = value;
        }));
        this.buttonList.push(new GuiSliderButton("FOV", settings.fov, 50, 150, this.width / 2 - 100, y + 24 * 2, 200, 20, value => {
            settings.fov = value;
        }));

        this.renderDistance = new GuiSliderButton("Render Distance", settings.viewDistance, 2, 16, this.width / 2 - 100, y + 24 * 3, 200, 20, value => {
            settings.viewDistance = value;
            if (settings.viewDistance >= 10) {this.renderDistance.tooltip = "This might affect performance on older GPUs"} else {this.renderDistance.tooltip = ""};
        });
        if (settings.viewDistance >= 10) {this.renderDistance.tooltip = "This might affect performance on older GPUs"} else {this.renderDistance.tooltip = ""};
        this.buttonList.push(this.renderDistance);

        this.buttonList.push(new GuiButton("Controls...", this.width / 2 - 100, y + 24 * 4, 200, 20, () => {
            this.minecraft.displayScreen(new GuiControls(this));
        }));

        this.buttonList.push(new GuiButton("Done", this.width / 2 - 100, y + 130, 200, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        // Background
        this.drawDefaultBackground(stack);

        // Title
        this.drawCenteredString(stack, "Options", this.width / 2, 40);

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }

    onClose() {
        // Save settings
        this.minecraft.settings.save();
    }

}
