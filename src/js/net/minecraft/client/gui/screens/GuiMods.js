import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiSwitchButton from "../widgets/GuiSwitchButton.js";
import GuiSliderButton from "../widgets/GuiSliderButton.js";
import GuiControls from "./GuiControls.js";
import GuiModBrowser from "./GuiModBrowser.js";

export default class GuiMods extends GuiScreen {

    constructor(previousScreen) {
        super();

        this.previousScreen = previousScreen;
    }

    init() {
        super.init();

        let settings = this.minecraft.settings;

        let y = this.height / 2 - 50;
        
        this.buttonList.push(new GuiButton("Browse mods...", this.width / 2 - 100, y + 130 - 26, 200, 20, () => {
            this.minecraft.displayScreen(new GuiModBrowser(this));
        }));

        this.buttonList.push(new GuiButton("Install from JMF archive", this.width / 2 - 100, y + 130, 200, 20, () => {
            this.minecraft.applyMod();
        }));

        this.buttonList.push(new GuiButton("Back", this.width / 2 - 100, y + 130 + 26, 200, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        // Background
        this.drawDefaultBackground(stack);

        // Title

        let y = this.height / 2 - 100;

        this.drawCenteredString(stack, "Mods", this.width / 2, y - 10);

        let LoadedModsTemp = this.minecraft.modList ?? [];
        let LoadedMods = [];
        LoadedModsTemp.forEach(modinfo => {
            LoadedMods.push(`${modinfo.name} §7- ${modinfo.version} by ${modinfo.author}`);
            LoadedMods.push(`  §7${modinfo.desc}`);
        });
        
        if (LoadedMods.length === 0 || LoadedMods[0] === "") {
            LoadedMods[0] = "No mods installed";
        }
        
        this.drawString(stack, LoadedMods[0] ?? "", this.width / 2 - 100, y, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[1] ?? "", this.width / 2 - 100, y + 10, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[2] ?? "", this.width / 2 - 100, y + 20, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[3] ?? "", this.width / 2 - 100, y + 30, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[4] ?? "", this.width / 2 - 100, y + 40, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[5] ?? "", this.width / 2 - 100, y + 50, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[6] ?? "", this.width / 2 - 100, y + 60, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[7] ?? "", this.width / 2 - 100, y + 70, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[8] ?? "", this.width / 2 - 100, y + 80, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[9] ?? "", this.width / 2 - 100, y + 90, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[10] ?? "", this.width / 2 - 100, y + 100, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[11] ?? "", this.width / 2 - 100, y + 110, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[12] ?? "", this.width / 2 - 100, y + 120, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[13] ?? "", this.width / 2 - 100, y + 130, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[14] ?? "", this.width / 2 - 100, y + 140, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[15] ?? "", this.width / 2 - 100, y + 150, 0xFFFFFFff, true, false);
        this.drawString(stack, LoadedMods[16] ?? "", this.width / 2 - 100, y + 160, 0xFFFFFFff, true, false);

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }

    onClose() {
        // Save settings
        this.minecraft.settings.save();
    }

}
