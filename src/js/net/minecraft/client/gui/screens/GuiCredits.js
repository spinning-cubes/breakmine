import FlagChecker from "../../misc/FlagChecker.js";
import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";

export default class GuiCredits extends GuiScreen {

    constructor(previousScreen) {
        super();
        this.previousScreen = previousScreen;

        this.credits = [
            { name: FlagChecker.isFlagOn('fullName') ? "Kai William Randall" : "Kai", role: "Developer" },
            { name: "Finley", role: "First tester" },
            { name: "Sara", role: "Beta tester" },
            { name: "Ulysses", role: "Beta tester" },
            { name: "Chloe", role: "Beta tester" },
            { name: "Archer", role: "K.K. Slider" },
            { name: "Blizzard72", role: "Texture artist" },
            { name: "Paul", role: "Texture artist" },
        ];
    }

    init() {
        super.init();
        this.buttonList = [];

        // Back Button to return to the previous menu
        this.buttonList.push(new GuiButton("Done", this.width / 2 - 100, this.height - 30, 200, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        // Draw the standard dark background
        this.drawDefaultBackground(stack);
        
        // Title
        this.drawCenteredString(stack, "Credits", this.width / 2, 20, 0xFFFFFF);

        let startY = 50;
        let spacing = 15;
        let margin = 70; 
        let leftEdge = margin;
        let rightEdge = this.width - margin;

        this.credits.forEach((entry, index) => {
            let yPos = startY + (index * spacing);

            // NAMES: Left-Aligned at the left margin
            this.drawString(stack, entry.name, leftEdge, yPos, 0xFFFFFF);
            
            // ROLES: Right-Aligned at the right margin
            this.drawRightString(stack, entry.role, rightEdge, yPos, 0xAAAAAA);
        });

        // Render the "Done" button
        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }
}