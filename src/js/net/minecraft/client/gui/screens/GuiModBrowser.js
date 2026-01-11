import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiTextField from "../widgets/GuiTextField.js";
import { searchMods, getModDownloadUrl } from "../../ModLib.js";
import { getAuthToken } from "../../AuthLib.js";
import { applyModFromUrl } from "../../ModLoader.js";
import GuiModUpload from "./GuiModUpload.js";
import GuiModAdmin from "./GuiModAdmin.js";

export default class GuiModBrowser extends GuiScreen {
    constructor(previousScreen) {
        super();
        this.previousScreen = previousScreen;
        this.mods = [];
        this.statusMessage = "Fetching recent mods...";
        this.searchQuery = "";
        this.hasLoaded = false;
    }

    async fetchMods(query = "") {
        try {
            this.mods = await searchMods(query);
            this.statusMessage = this.mods.length === 0 ? "No mods found" : "";
            this.hasLoaded = true;
            this.init(); 
        } catch (error) {
            this.statusMessage = "Error connecting to server";
        }
    }

    async handleInstall(name, version) {
        const url = getModDownloadUrl(name, version);
    
        this.statusMessage = `Installing ${name}...`;
        console.log(`Installing ${name} v${version}`);

        try {
            await applyModFromUrl(url, this.minecraft);

            this.statusMessage = `Installed ${name}`;
            console.info(`${name} is now active`);
            this.init(); 
        } catch (error) {
            this.statusMessage = `Installation failed: ${error.message}`;
            console.error("ModLoader Error:", error);
        }
    }

    init() {
        super.init();
        this.buttonList = [];

        // Search UI
        this.searchField = new GuiTextField(this.width / 2 - 100, 40, 150, 20);
        this.buttonList.push(this.searchField);
        this.buttonList.push(new GuiButton("Search", this.width / 2 + 55, 40, 45, 20, () => {
            this.fetchMods(this.searchField.text);
        }));

        // Mod List
        let startY = 80;
        let spacing = 24;
        this.mods.forEach((mod, index) => {
            let yPos = startY + (index * spacing);
            if (yPos < this.height - 60) {
                let infoBtn = new GuiButton("i", this.width / 2 + (60 - 23), yPos, 20, 20, () => {});
                infoBtn.tooltip = `${mod.name} - v${mod.version}\n§7by ${mod.author ?? "Unknown author"}\n§7${mod.description ?? "[No description]"}\n§7${mod.downloads ?? 0} downloads`;
                this.buttonList.push(infoBtn);
                this.buttonList.push(new GuiButton("Install", this.width / 2 + 60, yPos, 50, 20, () => {
                    this.handleInstall(mod.name, mod.version);
                }));
            }
        });
        
        let y = this.height / 2 - 50;

        this.buttonList.push(new GuiButton("Back", this.width / 2 - 100, y + 130 + 26, 200, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));

        console.log(getAuthToken());

        if (getAuthToken()) {
            this.buttonList.push(new GuiButton("Upload Mod", this.width - 90, 10, 80, 20, () => {
                this.minecraft.displayScreen(new GuiModUpload(this));
            }));
        }

        if (new URLSearchParams(window.location.search).get('betaTesterApprove') === 'y') {
            this.buttonList.push(new GuiButton("Moderation...", 10, 10, 80, 20, () => {
                this.minecraft.displayScreen(new GuiModAdmin(this));
            }));
        }

        if (!this.hasLoaded) this.fetchMods();
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.drawDefaultBackground(stack);
        this.drawCenteredString(stack, "Browse Mods", this.width / 2, 15, 0xFFFFFF);

        if (this.statusMessage) {
            this.drawCenteredString(stack, this.statusMessage, this.width / 2, this.height / 2, 0xAAAAAA);
        }

        let startY = 80;
        let spacing = 24;
        this.mods.forEach((mod, index) => {
            let yPos = startY + (index * spacing);
            if (yPos < this.height - 60) {
                this.drawString(stack, `${mod.name}`, this.width / 2 - 100, yPos + 5, 0xFFFFFF);
            }
        });

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }
}