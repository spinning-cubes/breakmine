import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiSwitchButton from "../widgets/GuiSwitchButton.js";
import GuiSwitchButtonGraphics from "../widgets/GuiSwitchButtonGraphics.js";
import GuiSwitchButtonShaders from "../widgets/GuiSwitchButtonShaders.js";
import GuiSliderButton from "../widgets/GuiSliderButton.js";
import GuiControls from "./GuiControls.js";
import GuiSliderButtonT from "../widgets/GuiSliderButtonT.js";

export default class GuiGraphics extends GuiScreen {

    constructor(previousScreen) {
        super();

        this.previousScreen = previousScreen;
        this.brightnessSetting = {tooltip: ''};
    }

    init() {
        super.init();

        let settings = this.minecraft.settings;

        let y = this.height / 2 - 50;
        
        // left pane
        let shadows = new GuiSwitchButtonGraphics("Shadows", settings.noFrustum, this.width / 2 - 155, y, 150, 20, value => {
            settings.noFrustum = value;
            this.minecraft.worldRenderer.rebuildAll();
            if (!settings.noFrustum) {shadows.tooltip = "This might affect performance on older GPUs"} else {shadows.tooltip = ""};
        });
        if (!settings.noFrustum) {shadows.tooltip = "This might affect performance on older GPUs"} else {shadows.tooltip = ""};
        this.buttonList.push(shadows);

        this.buttonList.push(new GuiSwitchButtonShaders("Filter", settings.shadowType, this.width / 2 - 155, y + 24, 150, 20, value => {
            settings.shadowType = value;
            this.minecraft.worldRenderer.rebuildAll();
        }));

        this.buttonList.push(new GuiSwitchButton("Smooth Lighting", settings.ambientOcclusion, this.width / 2 - 155, y + 24 * 2, 150, 20, value => {
            settings.ambientOcclusion = value;
            this.minecraft.worldRenderer.rebuildAll();
        }));
        
        this.brightnessSetting = new GuiSliderButton("Brightness", settings.brightness, 0, 1000, this.width / 2 - 155, y + 24 * 3, 150, 20, value => {
            settings.brightness = value;
            if (settings.brightness >= 1000) {this.brightnessSetting.tooltip = "IT BURNS"} else {this.brightnessSetting.tooltip = "Ingame brightness\n§7Defaults to 30%"};
        }).setDisplayNameBuilder(function (name, value) {
            return name + ": " + value + "%";
        });
        if (settings.brightness >= 1000) {this.brightnessSetting.tooltip = "IT BURNS"} else {this.brightnessSetting.tooltip = "Ingame brightness\n§7Defaults to 30%"};
        
        this.buttonList.push(this.brightnessSetting);

        this.buttonList.push(new GuiSwitchButton("Particles", settings.particles, this.width / 2 - 155, y + 24 * 4, 150, 20, value => {
            settings.particles = value;
            this.minecraft.worldRenderer.rebuildAll();
        }));

        // right pane

        let powerpref = new GuiSwitchButton("Power Saving", settings.powerPreference, this.width / 2 + 5, y, 150, 20, value => {
            settings.powerPreference = value;
            this.minecraft.worldRenderer.rebuildAll();
        });
        powerpref.tooltip = "Sets graphics performance\n§7Can decrease battery usage on mobile devices\n§7Some browsers ignore this setting";
        this.buttonList.push(powerpref);

        let antialiaspref = new GuiSwitchButton("Antialiasing", settings.antialias, this.width / 2 + 5, y + 24, 150, 20, value => {
            settings.antialias = value;
            this.minecraft.worldRenderer.rebuildAll();
        });

        antialiaspref.tooltip = "Smooths out jagged edges and rough lines\n§7This can increase battery usage on mobile devices";
        this.buttonList.push(antialiaspref);

        // pixelRatio
        
        let pixelratiopref = new GuiSliderButton("Resolution", settings.pixelRatio * 10, 1, 30, this.width / 2 + 5, y + 24 * 2, 150, 20, value => {
            settings.pixelRatio = value / 10;
            this.minecraft.worldRenderer.rebuildAll();
        }).setDisplayNameBuilder(function (name, value) {
            return name + ": " + (value / 10) + "x";
        });

        pixelratiopref.tooltip = "Resolution of the ingame world\n§7Lower values can decrease battery usage";
        this.buttonList.push(pixelratiopref);
        
        // intel fix

        let logarithmicDepthBufferPref = new GuiSwitchButton("Intel Fix", settings.logarithmicDepthBuffer, this.width / 2 + 5, y + 24 * 3, 150, 20, value => {
            settings.logarithmicDepthBuffer = value;
            this.minecraft.worldRenderer.rebuildAll();
        });

        logarithmicDepthBufferPref.tooltip = "Applys the logarithmicDepthBuffer patch\n§7This can impact performance";
        this.buttonList.push(logarithmicDepthBufferPref);

        this.buttonList.push(new GuiButton("", this.width / 2 + 5, y + 24 * 4, 150, 20, value => {
            //
        }).setEnabled(false));

        // center

        this.buttonList.push(new GuiButton("Done", this.width / 2 - 100, y + 130, 200, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        // Background
        this.drawDefaultBackground(stack);

        // Title
        this.drawCenteredString(stack, "Graphics", this.width / 2, 40);

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }

    onClose() {
        // Save settings
        this.minecraft.settings.save();
    }

}
