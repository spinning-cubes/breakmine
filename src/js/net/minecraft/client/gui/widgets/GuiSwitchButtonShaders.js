import GuiButton from "./GuiButton.js";

export default class GuiSwitchButtonShaders extends GuiButton {

    constructor(name, value, x, y, width, height, callback) {
        super(name, x, y, width, height, _ => callback(this.value));

        this.settingName = name;
        this.value = value;

        this.string = this.getDisplayName();
    }

    onPress() {
        if (this.value === 0) {
            this.value = 1;
        } else if (this.value === 1) {
            this.value = 2;
        } else if (this.value === 2) {
            this.value = 0;
        }
        this.string = this.getDisplayName();
        this.callback();
    }

    getDisplayName() {
        const valueList = ['Simple', 'Decent', 'Fancy'];
        return this.settingName + ": " + valueList[this.value];
    }
}
