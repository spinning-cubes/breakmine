import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiTextField from "../widgets/GuiTextField.js";
import GuiConnecting from "./GuiConnecting.js";
import Minecraft from "../../Minecraft.js";

export default class GuiDirectConnect extends GuiScreen {

    constructor(previousScreen, addServer = false) {
        super();

        this.addServer = addServer;
        this.previousScreen = previousScreen;
    }

    init() {
        super.init();

        let y = this.height / 2 - 50;

        if (this.addServer) {
            this.fieldName = new GuiTextField(this.width / 2 - 100, y - 8, 200, 20);
            this.buttonList.push(this.fieldName);
        }
        this.fieldAddress = new GuiTextField(this.width / 2 - 100, y + 30, 200, 20);
        this.fieldProxy = new GuiTextField(this.width / 2 - 100, y + 67, 200, 20);
        this.fieldAddress.maxLength = 30;
        this.fieldAddress.text = this.minecraft.settings.serverAddress;
        this.fieldAddress.tooltip = "Some proxies might ignore this";
        this.fieldProxy.text = this.minecraft.settings.proxy;
        this.buttonList.push(this.fieldAddress);
        this.buttonList.push(this.fieldProxy);

        let btnTxt = this.addServer ? "Add Server" : "Connect";
        this.buttonList.push(new GuiButton(btnTxt, this.width / 2 - 155, y + 110, 150, 20, () => {
            if (this.addServer) {
                const baseData = {
                    name: this.fieldName.text,
                    details: this.fieldProxy.text,
                    address: this.fieldAddress.text,
                }
    
                this.minecraft.fs.saveFile(JSON.stringify(baseData), `servers/${this.fieldName.text.replaceAll(' ', '_').replaceAll('/', '_')}.json`).then(() => {
                    this.minecraft.displayScreen(this.previousScreen);
                }).catch(error => {
                    console.error(error);
                });
            } else {
                this.minecraft.displayScreen(new GuiConnecting(this, this.fieldAddress.text, this.fieldProxy.text, "server"));
            }
        }));
        this.buttonList.push(new GuiButton("Cancel", this.width / 2 + 5, y + 110, 150, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        // Background
        this.drawDefaultBackground(stack);

        // Title
        this.drawCenteredString(stack, this.addServer ? "Add a server" : "Connect to a server", this.width / 2, 50);

        let y = this.height / 2 - 50;

        if (this.addServer) {
            // Server name
            this.drawString(stack, "Name", this.width / 2 - 100, y - 21, -6250336);
        }

        // Server address
        this.drawString(stack, "Server Address", this.width / 2 - 100, y + 17, -6250336);
        
        // Server proxy
        this.drawString(stack, "Server Proxy", this.width / 2 - 100, y + 17 + 38, -6250336);

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }

    onClose() {
        this.minecraft.settings.serverAddress = this.fieldAddress.text;
        this.minecraft.settings.proxy = this.fieldProxy.text;
        this.minecraft.settings.save();
    }

}
