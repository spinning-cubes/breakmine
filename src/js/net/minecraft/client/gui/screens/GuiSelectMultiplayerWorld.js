import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiWorldSlotContainer from "../widgets/GuiWorldSlotContainer.js";
import GuiCreateWorld from "./GuiCreateWorld.js";
import GuiYesNo from "./GuiYesNo.js";
import GuiWorldSlot from "../widgets/GuiWorldSlot.js";
import Minecraft from "../../Minecraft.js";
import World from "../../world/World.js";
import PlayerControllerLAN from "../../network/controller/PlayerControllerLAN.js";
import ChunkProviderGenerate from "../../world/provider/ChunkProviderGenerate.js";

export default class GuiSelectMultiplayerWorld extends GuiScreen {

    constructor(previousScreen, worldList, callback) {
        super();

        this.worldList = worldList;
        this.callback = callback;

        this.previousScreen = previousScreen;
        this.worldSlotContainer = null;
        this.saveList = []; 
        this.selectedWorld = -1;
    }
    
    setSelectedWorld(index) {
        this.selectedWorld = index;
        const bool = (index >= 0 && index < this.saveList.length);
        this.buttonSelect.enabled = bool;
        this.buttonRename.enabled = false;
        this.buttonCancel.enabled = false;
        this.buttonDelete.enabled = false;
    }

    compareVersions(version1, version2) {
        const v1Parts = version1.split('.').map(Number);
        const v2Parts = version2.split('.').map(Number);
        const maxLength = Math.max(v1Parts.length, v2Parts.length);
        for (let i = 0; i < maxLength; i++) {
            const v1Component = v1Parts[i] || 0;
            const v2Component = v2Parts[i] || 0;

            if (v1Component < v2Component) {
                return 2; //older
            }
            if (v1Component > v2Component) {
                return 1; //newer
            }
        }
        return 0; //same
    }

    init() {
        super.init();

        this.saveList = [];

        this.worldSlotContainer = new GuiWorldSlotContainer(this, this.saveList);
        this.beenAdded = [];
        this.lanBeenAdded = [];

        this.worldList.forEach(world => {
            console.log(`added ${world} (mpwl)`);
            if (!this.beenAdded.includes(world)) {
                this.saveList.push({
                    name: world.name ?? "Unnamed",
                    date: world.row1,
                    details: world.row2
                })
                this.beenAdded.push(world);
            }
            this.worldSlotContainer.slotList = this.saveList.map((data, index) => 
                new GuiWorldSlot(
                    data, 
                    this.width / 2 - 110, 
                    0, 
                    220, 
                    36, 
                    () => {
                        this.worldSlotContainer.setSelected(index);
                    },
                    this.minecraft
                )
            );
        });

        this.buttonSelect = new GuiButton("Play", this.width / 2 - 154, this.height - 52, 150, 20, () => {
            if (this.selectedWorld !== -1) {
                const world = this.worldSlotContainer.slotList[this.selectedWorld];
                const worldName = world.worldName;
                const worldRow1 = world.worldRow1;
                const worldRow2 = world.worldRow2;
            }
        }, this.minecraft);
        this.buttonRename = new GuiButton("", this.width / 2 - 74, this.height - 28, 70, 20, () => {
            //
        }, this.minecraft);
        this.buttonDelete = new GuiButton("", this.width / 2 - 154, this.height - 28, 70, 20, () => {
            //
        }, this.minecraft);

        this.buttonCancel = new GuiButton("", this.width / 2 + 4, this.height - 28, 150, 20, () => {
            //this.minecraft.displayScreen(this.previousScreen);
        }, this.minecraft);

        this.buttonCreate = new GuiButton("", this.width / 2 + 4, this.height - 52, 150, 20, () => {
            //this.minecraft.displayScreen(new GuiCreateWorld(this));
        }, this.minecraft);

        this.buttonList.push(this.buttonSelect);
        this.buttonList.push(this.buttonRename);
        this.buttonList.push(this.buttonDelete);
        this.buttonList.push(this.buttonCancel);
        this.buttonList.push(this.buttonCreate);
        
        this.buttonSelect.enabled = false;
        this.buttonRename.enabled = false;
        this.buttonDelete.enabled = false;
        this.buttonCancel.enabled = false;
        this.buttonCreate.enabled = false;
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.worldSlotContainer.drawScreen(stack, mouseX, mouseY, partialTicks);
        this.drawCenteredString(stack, "Select server/world", this.width / 2, 20);
        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }
    
    mouseClicked(mouseX, mouseY, mouseButton) {
        this.worldSlotContainer.mouseClicked(mouseX, mouseY, mouseButton);
        super.mouseClicked(mouseX, mouseY, mouseButton); 
    }

    onClose() {

    }
}