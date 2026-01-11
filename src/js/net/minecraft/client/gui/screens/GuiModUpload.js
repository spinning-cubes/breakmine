import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiTextField from "../widgets/GuiTextField.js";
import { uploadMod } from "../../ModLib.js";
import { getAuthToken } from "../../AuthLib.js";

export default class GuiModUpload extends GuiScreen {
    constructor(previousScreen) {
        super();
        this.previousScreen = previousScreen;
        this.statusMessage = "";
        this.statusColor = 0xFFFFFF;
    }

    async handleUpload() {
        const name = this.fieldName.text.trim();
        const version = this.fieldVersion.text.trim();
        const description = this.fieldDescription.text.trim();
        const token = getAuthToken();

        if (!token) {
            this.statusMessage = "You must be signed in to upload";
            this.statusColor = 0xFFFF5555;
            return;
        }

        if (!name || !version) {
            this.statusMessage = "Name and Version are required";
            this.statusColor = 0xFFFF5555;
            return;
        }

        // Create a hidden file input to select the mod file
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.jmf';

        fileInput.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            this.statusMessage = "Uploading...";
            this.statusColor = 0xFFFFFF55;

            try {
                await uploadMod(name, version, description, file);
                this.statusMessage = "Mod sent for review";
                this.statusColor = 0xFF55FF55;
                
                // Clear fields on success
                this.fieldName.text = "";
                this.fieldVersion.text = "";
                this.fieldDescription.text = "";
            } catch (error) {
                this.statusMessage = `Upload failed: ${error.message}`;
                this.statusColor = 0xFFFF5555;
            }
        };

        fileInput.click();
    }

    init() {
        super.init();
        this.buttonList = [];

        let y = this.height / 2 - 60;

        // Mod Name Field
        this.fieldName = new GuiTextField(this.width / 2 - 100, y, 200, 20);
        this.fieldName.placeholder = "Mod Name";
        this.buttonList.push(this.fieldName);

        // Version Field
        this.fieldVersion = new GuiTextField(this.width / 2 - 100, y + 37, 200, 20);
        this.fieldVersion.placeholder = "Version (e.g. 1.0.0)";
        this.buttonList.push(this.fieldVersion);

        // Description Field
        this.fieldDescription = new GuiTextField(this.width / 2 - 100, y + 60 + 14, 200, 20);
        this.fieldDescription.placeholder = "Brief Description";
        this.buttonList.push(this.fieldDescription);

        // Upload Button
        this.buttonList.push(new GuiButton("Upload JMF", this.width / 2 - 100, y + 100, 200, 20, () => {
            this.handleUpload();
        }));

        // Back Button
        this.buttonList.push(new GuiButton("Cancel", this.width / 2 - 100, y + 126, 200, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.drawDefaultBackground(stack);
        this.drawCenteredString(stack, "Upload a Mod", this.width / 2, 40, 0xFFFFFF);

        let y = this.height / 2 - 60;
        this.drawString(stack, "Mod Name", this.width / 2 - 100, y - 12, 0xA0A0A0);
        this.drawString(stack, "Version", this.width / 2 - 100, y + 18 + 7, 0xA0A0A0);
        this.drawString(stack, "Description", this.width / 2 - 100, y + 48 + 14, 0xA0A0A0);

        if (this.statusMessage) {
            this.drawCenteredString(stack, this.statusMessage, this.width / 2, y + 160, this.statusColor);
        }

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }
}