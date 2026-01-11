import GuiWorldSlotContainer from "./GuiWorldSlotContainer.js";
import GuiServerSlot from "./GuiServerSlot.js";
import GuiScreen from "../GuiScreen.js";

export default class GuiServerSlotContainer extends GuiWorldSlotContainer {

    constructor(parentGui, listContent) {
        super(parentGui, listContent);
        
        this.slotList = listContent.map((data, index) => 
            new GuiServerSlot(
                data, 
                parentGui.width / 2 - 110, 
                0, 
                220, 
                36, 
                () => {
                    this.setSelected(index);
                },
                parentGui.minecraft
            )
        );
    }
}