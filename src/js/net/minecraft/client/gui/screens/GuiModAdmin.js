import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import { getPendingMods, adminConfirmMod } from "../../ModLib.js";

export default class GuiModAdmin extends GuiScreen {
    constructor(previousScreen) {
        super();
        this.previousScreen = previousScreen;
        this.pendingMods = [];
        this.statusMessage = "Fetching pending mods...";
    }

    async fetchPending() {
        try {
            this.statusMessage = "Accessing moderation queue...";
            this.pendingMods = await getPendingMods();
            
            if (this.pendingMods.length === 0) {
                this.statusMessage = "No mods currently awaiting review";
            } else {
                this.statusMessage = "";
            }
            this.init();
        } catch (error) {
            this.statusMessage = `Access Denied: ${error.message}`;
            console.error(error);
        }
    }

    async handleAction(modId, action) {
        try {
            this.statusMessage = `${action === 'approve' ? 'Approving' : 'Rejecting'} mod...`;
            await adminConfirmMod(modId, action);
            this.statusMessage = `Mod ${action}ed`;
            await this.fetchPending();
        } catch (error) {
            this.statusMessage = `Action failed: ${error.message}`;
        }
    }

    init() {
        super.init();
        this.buttonList = [];

        let startY = 60;
        let spacing = 30;

        this.pendingMods.forEach((mod, index) => {
            let yPos = startY + (index * spacing);
            
            if (yPos < this.height - 60) {
                // The API now returns full mod objects including the unique ID
                this.buttonList.push(new GuiButton("Approve", this.width / 2 + 10, yPos, 60, 20, () => {
                    this.handleAction(mod.id, 'approve');
                }));

                this.buttonList.push(new GuiButton("Reject", this.width / 2 + 75, yPos, 60, 20, () => {
                    this.handleAction(mod.id, 'reject');
                }));
            }
        });

        let y = this.height / 2 - 50;

        this.buttonList.push(new GuiButton("Back", this.width / 2 - 100, y + 130 + 26, 200, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));

        // Initial data fetch
        if (this.pendingMods.length === 0 && this.statusMessage === "Fetching pending mods...") {
            this.fetchPending();
        }
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.drawDefaultBackground(stack);
        this.drawCenteredString(stack, "Moderation Panel", this.width / 2, 20, 0xFFFFFF);

        if (this.statusMessage) {
            this.drawCenteredString(stack, this.statusMessage, this.width / 2, 40, 0xFFFFAA00);
        }

        let startY = 60;
        let spacing = 30;
        this.pendingMods.forEach((mod, index) => {
            let yPos = startY + (index * spacing);
            if (yPos < this.height - 60) {
                this.drawString(stack, `${mod.name}`, this.width / 2 - 160, yPos + 5, 0xFFFFFF);
                this.drawString(stack, `${mod.author}`, this.width / 2 - 60, yPos + 5, 0xAAAAAA);
            }
        });

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }
}