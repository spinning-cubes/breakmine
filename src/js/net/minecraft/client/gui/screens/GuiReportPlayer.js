import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";

export default class GuiReportPlayer extends GuiScreen {
    constructor(previousScreen, minecraft) {
        super();
        this.previousScreen = previousScreen;
        this.minecraft = minecraft;
        
        const playerMap = this.minecraft.playerController.getNetworkHandler().getPlayerInfoMap();
        this.players = Array.from(playerMap.values()).map(p => p.profile.getUsername());
        
        this.reasons = ["Cheating", "Griefing", "Harassment", "Offensive Skin", "Other"];
        
        this.selectedPlayerIndex = 0;
        this.selectedReasonIndex = 0;
        this.statusMessage = "";
    }

    async submitReport() {
        const target = this.players[this.selectedPlayerIndex];
        const reason = this.reasons[this.selectedReasonIndex];

        if (!target) {
            this.statusMessage = "No players found";
            return;
        }

        try {
            const response = await fetch('http://147.185.221.22:56656/api/report', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                },
                body: JSON.stringify({ target, reason })
            });

            if (response.ok) {
                this.statusMessage = "§aReport sent for review";
            } else {
                this.statusMessage = "§cFailed to send report";
            }
        } catch (e) {
            this.statusMessage = "§cConnection error";
        }
    }

    init() {
        super.init();
        this.buttonList = [];

        const centerX = this.width / 2;
        const centerY = this.height / 2;

        // Player Selection Button
        const playerBtnText = this.players.length > 0 ? `Player: ${this.players[this.selectedPlayerIndex]}` : "No Players Found";
        this.buttonPlayer = new GuiButton(playerBtnText, centerX - 100, centerY - 40, 200, 20, () => {
            if (this.players.length === 0) return;
            this.selectedPlayerIndex = (this.selectedPlayerIndex + 1) % this.players.length;
            this.buttonPlayer.string = `Player: ${this.players[this.selectedPlayerIndex]}`;
        });
        this.buttonList.push(this.buttonPlayer);

        // Reason Selection Button
        this.buttonReason = new GuiButton(`Reason: ${this.reasons[this.selectedReasonIndex]}`, centerX - 100, centerY - 15, 200, 20, () => {
            this.selectedReasonIndex = (this.selectedReasonIndex + 1) % this.reasons.length;
            this.buttonReason.string = `Reason: ${this.reasons[this.selectedReasonIndex]}`;
        });
        this.buttonList.push(this.buttonReason);

        // Submit Button
        this.buttonList.push(new GuiButton("Submit Report", centerX - 100, centerY + 20, 200, 20, () => {
            this.submitReport();
        }));

        // Back Button
        this.buttonList.push(new GuiButton("Cancel", centerX - 100, centerY + 45, 200, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.drawDefaultBackground(stack);
        this.drawCenteredString(stack, "Report Player", this.width / 2, 40, 0xFFFFFF);
        
        if (this.statusMessage) {
            this.drawCenteredString(stack, this.statusMessage, this.width / 2, this.height / 2 + 80, 0xFFFFFF);
        }

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }
}