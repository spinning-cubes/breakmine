import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiTypeButton from "../widgets/GuiTypeButton.js";
import GuiTypeButton2 from "../widgets/GuiTypeButton2.js";
import World from "../../world/World.js";
import GuiTextField from "../widgets/GuiTextField.js";
import Random from "../../../util/Random.js";
import Long from "../../../../../../../libraries/long.js";
import ChunkProviderGenerate from "../../world/provider/ChunkProviderGenerate.js";
import PlayerController from "../../network/controller/PlayerController.js";
import Minecraft from "../../Minecraft.js"
import InventoryPlayer from "../../inventory/inventory/InventoryPlayer.js";

export default class GuiCreateWorld extends GuiScreen {

    constructor(previousScreen) {
        super();

        this.previousScreen = previousScreen;
        this.worldType = 1;
        this.mode = 1;
        this.folderName = "New_World";
        this.moreOptions = false;
    }

    init() {
        super.init();

        let y = this.height / 2 - 50;

        this.fieldName = new GuiTextField(this.width / 2 - 100, 60, 200, 20);
        this.fieldName.maxLength = 30;
        this.buttonList.push(this.fieldName);

        this.fieldSeed = new GuiTextField(this.width / 2 - 100, 60, 200, 20);
        this.fieldSeed.maxLength = 30;
        this.fieldSeed.renderE = false;
        this.buttonList.push(this.fieldSeed);

        this.worldbtn = new GuiTypeButton("World Type", this.width / 2 + 5, 100, 150, 20, (passed) => {
            this.worldType = passed;
        });

        this.modebtn = new GuiTypeButton2("Game Mode", this.width / 2 - 75, 100, 150, 20, (passed) => {
            this.mode = passed;
        });
        
        this.generatestructuresbtn = new GuiButton("Generate Structures: ON", this.width / 2 - 155, 100, 150, 20, () => {
            //
        });
        this.generatestructuresbtn.enabled = false;
        this.modebtn.renderE = !this.moreOptions;
        this.worldbtn.renderE = this.moreOptions;
        this.fieldSeed.renderE = this.moreOptions;
        this.fieldName.renderE = !this.moreOptions;
        this.generatestructuresbtn.renderE = this.moreOptions;

        this.moreoptionsbtn = new GuiButton("More World Options...", this.width / 2 - 75, 172, 150, 20, () => {
            this.moreOptions = !this.moreOptions;
            this.moreoptionsbtn.string = this.moreOptions ? "Done" : "More World Options...";
            this.modebtn.renderE = !this.moreOptions;
            this.worldbtn.renderE = this.moreOptions;
            this.fieldSeed.renderE = this.moreOptions;
            this.fieldName.renderE = !this.moreOptions;
            this.generatestructuresbtn.renderE = this.moreOptions;
        });

        this.buttonList.push(this.worldbtn);
        this.buttonList.push(this.modebtn);
        this.buttonList.push(this.moreoptionsbtn);
        this.buttonList.push(this.generatestructuresbtn);
        this.buttonList.push(new GuiButton("Create New World", this.width / 2 - 155, this.height - 28, 150, 20, () => {
            if (this.folderName === false) {return};
            let seed = this.fieldSeed.getText();
            if (seed.length === 0) {
                seed = new Random().nextLong();
            } else if (isNaN(seed)) {
                let h = 0;
                for (let i = 0; i < seed.length; i++) {
                    h = 31 * h + seed.charCodeAt(i);
                }
                seed = Long.fromNumber(h);
            }

            console.log(seed);

            const baseData = {
                name: this.fieldName.text,
                type: this.worldType,
                modeName: ["Survival", "Creative"][this.mode] ?? "Creative",
                mode: this.mode,
                seed: seed.toString(),
                time: 0,
                version: Minecraft.VERSION,
                changes: {},
                states: {},
                data: {},
                inv: new InventoryPlayer().toBase64(),
                playerPos: false
            }

            this.minecraft.fs.saveFile(JSON.stringify(baseData), `data/${this.fieldName.text.replaceAll(' ', '_').replaceAll('/', '_')}.json`).then(() => {
                //
            }).catch(error => {
                console.error(error);
            });

            // Load world
            let world = new World(this.minecraft);
            world.setChunkProvider(new ChunkProviderGenerate(world, seed, this.worldType));
            world.getChunkProvider().findSpawn();

            this.minecraft.playerController = new PlayerController(this.minecraft);
            this.minecraft.worldData = baseData;
            this.minecraft.worldName = this.fieldName.text.replaceAll(' ', '_').replaceAll('/', '_');
            this.minecraft.loadWorld(world, this.mode);
        }));
        
        this.buttonList.push(new GuiButton("Cancel", this.width / 2 + 5, this.height - 28, 150, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        // Background
        this.drawDefaultBackground(stack);

        // Title
        this.drawCenteredString(stack, "Create New World", this.width / 2, 20);

        if (this.fieldName.text.trim() === "") {
            this.folderName = false;
        } else {
            this.folderName = this.fieldName.text.replaceAll(' ', '_').replaceAll('/', '_');
        }

        let y = this.height / 2 - 50;

        if (this.moreOptions) {
            this.drawString(stack, "Seed for the World Generator", this.width / 2 - 100, 47, -6250336);
            this.drawString(stack, "Leave blank for a random seed", this.width / 2 - 100, 85, -6250336);
        } else {
            this.drawString(stack, "World Name", this.width / 2 - 100, 47, -6250336);
            if (this.folderName === false) {
                this.drawString(stack, "World name can't be empty", this.width / 2 - 100, 85, -6250336);
            } else {
                this.drawString(stack, "Will be saved in: " + this.folderName, this.width / 2 - 100, 85, -6250336);
            }
        }
        
        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }

    onClose() {

    }

}
