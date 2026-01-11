import GuiButton from "./GuiButton.js";
import MathHelper from "../../../util/MathHelper.js";
import GuiSliderButton from "./GuiSliderButton.js";

export default class GuiSliderButtonT extends GuiSliderButton {

    constructor(name, value, min, max, x, y, width, height, callback) {
        super(name, value, min * 10, max * 10, x, y, width, height, _ => callback(this.value / 10));
    }

    setDisplayNameBuilder(builder) {
        this.getDisplayName = builder;
        this.string = this.getDisplayName(this.settingName, this.value / 10);
        return this;
    }
}
