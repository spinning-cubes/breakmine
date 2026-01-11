import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiTextField from "../widgets/GuiTextField.js";
import GuiPasswordField from "../widgets/GuiPasswordField.js";
import GuiConnecting from "./GuiConnecting.js";
import GuiError from "./GuiError.js";
import Minecraft from "../../Minecraft.js";
import { register, login, getUserInfo, userExists, uploadSkinForUser, getAuthToken } from "../../AuthLib.js";

export default class GuiAccount extends GuiScreen {

    constructor(previousScreen) {
        super();

        this.previousScreen = previousScreen;
        this.errorMessage = "";
    }

    async handleLogin() {
        const username = this.fieldUsername.text.trim();
        const password = this.fieldPassword.text.trim();
        this.errorMessage = ""; 

        if (!username || !password) {
            this.errorMessage = "Username and password cannot be empty.";
            return;
        }

        if (username.includes(' ')) {
            this.errorMessage = "Username cannot have spaces";
            return;
        }

        try {

            const exists = await userExists(username);
            let result;

            if (exists) {
                result = await login(username, password);
            } else {
                await register(username, password);
                result = await login(username, password);
            }

            this.minecraft.session = { 
                username: username,
                token: result.token
            };

            this.minecraft.settings.token = getAuthToken(); 

            this.loginUsername(username); 
            this.minecraft.displayScreen(this.previousScreen);
        } catch (error) {
            const errorDetail = error.message.includes('Details:') 
                              ? error.message.split('Details: ')[1]
                              : error.message;

            this.errorMessage = `Authentication failed: ${errorDetail}`; 
            console.error("Authentication Error:", error);

        }
    }

    async handleUploadSkin() {
        const username = this.fieldUsername.text.trim();
        const password = this.fieldPassword.text.trim(); 
        this.errorMessage = "";

        if (!username || !password) { 
            this.errorMessage = "Username and password cannot be empty.";
            return;
        }

        this.errorMessage = "Authenticating user...";

        try {

            await login(username, password);

            this.errorMessage = "Waiting for file selection...";

            const uploadResult = await uploadSkinForUser(username);

            this.errorMessage = `Changed ${username}'s skin`;
            console.log("Skin Upload Success:", uploadResult.message);

        } catch (error) {

            const errorDetail = error.message.includes('Details:') 
                              ? error.message.split('Details: ')[1]
                              : error.message;

            if (error.message.includes("cancelled by user")) {
                this.errorMessage = "";
            } else if (error.message.includes("Invalid credentials")) {
                this.errorMessage = `Authentication failed: Invalid credentials`;
            }
            else {

                this.errorMessage = `Operation failed: ${errorDetail}`;
                console.error("Skin Upload Error:", error);
            }
        }
    }

    loginUsername(username) {
        this.minecraft.newSessionFromUsername(username);
    }

    init() {
        super.init();

        let y = this.height / 2 - 50;

        this.fieldUsername = new GuiTextField(this.width / 2 - 100, y + 30, 200, 20);
        this.fieldPassword = new GuiPasswordField(this.width / 2 - 100, y + 67, 200, 20);
        this.fieldUsername.maxLength = 20;
        this.fieldUsername.tooltip = "Maximum 20 characters, no spaces";
        //this.fieldPassword.tooltip = "Choose a strong password";
        this.buttonList.push(this.fieldUsername);
        this.buttonList.push(this.fieldPassword);

        let loginButton = new GuiButton("Login or register", this.width / 2 - 100, y + 110, 98, 20, () => {
            this.handleLogin();
        });
        loginButton.tooltip = "You might have to wait after clicking";

        let uploadSkinButton = new GuiButton("Upload skin", this.width / 2 - 100, y + 134, 200, 20, () => {
            this.handleUploadSkin();
        });
        uploadSkinButton.tooltip = "You might have to wait after clicking";

        this.buttonList.push(uploadSkinButton);
        this.buttonList.push(loginButton);

        this.buttonList.push(new GuiButton("Cancel", this.width / 2 + 2, y + 110, 98, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));

    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.drawDefaultBackground(stack);
        this.drawCenteredString(stack, "Account", this.width / 2, 50);

        let y = this.height / 2 - 50;

        this.drawString(stack, "Username", this.width / 2 - 100, y + 17, -6250336);
        this.drawString(stack, "Password", this.width / 2 - 100, y + 17 + 38, -6250336);

        if (this.errorMessage) {
            let color = 0xFFFF5555;
            if (this.errorMessage.includes("successfully uploaded") || this.errorMessage.includes("'s skin")) {
                color = 0xFF55FF55;
            } else if (this.errorMessage.includes("Waiting for file selection") || this.errorMessage.includes("Authenticating user")) {
                color = 0xFFFFFF55;
            }

            this.drawCenteredString(stack, this.errorMessage, this.width / 2, y + 160, color);
        }

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }
    
    onClose() {
        // Save settings
        this.minecraft.settings.save();
    }

}