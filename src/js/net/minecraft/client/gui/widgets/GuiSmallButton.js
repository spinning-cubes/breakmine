import GuiButton from "./GuiButton.js";

export default class GuiSmallButton extends GuiButton {

    constructor(string, x, y, callback, minecraft = null) {
        super(string, x, y, 150, 20, callback, minecraft);
    }

}
