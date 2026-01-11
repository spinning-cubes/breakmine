import GuiButton from "./GuiButton.js";

export default class GuiTypeButton2 extends GuiButton {

    constructor(string, x, y, width, height, callback) {
        super(string, x, y, width, height, _ => callback(this.value));

        this.value = 1;

        this.string = this.getDisplayName();
        this.displayName = string;
    }

    onPress() {
        if (this.enabled && this.renderE) {
            if (this.value === 1) {
                this.value = 0;
            } else {   
                this.value += 1;
            }
            console.log(this.value);
            this.string = this.getDisplayName();
            this.callback(this.value);
        }
    }

    getDisplayName() {
        let gotName = this.displayName;
        if (gotName === undefined) {
            gotName = "Game Mode";
        }
        const worldTypes = ["Survival", "Creative"];
        return gotName + ": " + (worldTypes[this.value]);
    }
}
