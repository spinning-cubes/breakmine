import GuiSwitchButton from "./GuiSwitchButton.js";

export default class GuiSwitchButtonGraphics extends GuiSwitchButton {
    getDisplayName() {
        return this.settingName + ": " + (this.value ? "Disabled" : "Enabled");
    }
}
