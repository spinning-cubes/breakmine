import GuiButton from "../widgets/GuiButton.js";
import GuiScreen from "../GuiScreen.js";
import GuiExperiments from "./GuiExperiments.js";
import GuiOptions from "./GuiOptions.js";
import Minecraft from "../../Minecraft.js";

export default class GuiIngameMenu extends GuiScreen {

    constructor() {
        super();
    }

    init() {
        super.init();

        let y = this.height / 2 - 30;
        this.buttonList.push(new GuiButton("Back to Game", this.width / 2 - 100, y, 200, 20, () => {
            this.minecraft.displayScreen(null);
        }));

        this.buttonList.push(new GuiButton("Options...", this.width / 2 - 100, y + 24, 200, 20, () => {
            this.minecraft.displayScreen(new GuiOptions(this));
        }));
        
        /*this.buttonList.push(new GuiButton("Load", this.width / 2 - 100, y + 24 * 2, 98, 20, () => {
            this.minecraft.world.loadWorld();
        }).setEnabled(false));
        
        this.buttonList.push(new GuiButton("Save", this.width / 2 + 2, y + 24 * 2, 98, 20, () => {
            this.minecraft.world.saveWorld();
        }).setEnabled(false));*/

        this.buttonList.push(new GuiButton("Experiments...", this.width / 2 - 100, y + 24 * 2, 200, 20, () => {
            this.minecraft.displayScreen(new GuiExperiments(this));
        }));

        this.buttonList.push(new GuiButton(this.minecraft.isSingleplayer() ? "Save and Quit to Title" : "Disconnect", this.width / 2 - 100, y + 24 * 3, 200, 20, () => {
            this.minecraft.loadWorld(null);
        }));
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        // Background
        this.drawRect(stack, 0, 0, this.width, this.height, 'black', 0.6);

        // Title
        this.drawCenteredString(stack, "Game menu", this.width / 2, 50);

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }

}
