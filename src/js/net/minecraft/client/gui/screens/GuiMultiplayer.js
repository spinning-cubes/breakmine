import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiServerSlotContainer from "../widgets/GuiServerSlotContainer.js";
import GuiCreateWorld from "./GuiCreateWorld.js";
import GuiDirectConnect from "./GuiDirectConnect.js";
import GuiConnecting from "./GuiConnecting.js";
import GuiServerSlot from "../widgets/GuiServerSlot.js";
import GuiYesNo from "./GuiYesNo.js";
import GuiWorldSlot from "../widgets/GuiWorldSlot.js";
import Minecraft from "../../Minecraft.js";
import World from "../../world/World.js";
import PlayerControllerLAN from "../../network/controller/PlayerControllerLAN.js";
import ChunkProviderGenerate from "../../world/provider/ChunkProviderGenerate.js";

export default class GuiMultiplayer extends GuiScreen {

    constructor(previousScreen) {
        super();

        this.previousScreen = previousScreen;
        this.worldSlotContainer = null;
        this.saveList = []; 
        this.selectedWorld = -1;

        this.enableLAN = false;
    }
    
    setSelectedWorld(index) {
        this.selectedWorld = index;
        const bool = (index >= 0 && index < this.saveList.length);
        this.buttonSelect.enabled = bool;
        this.buttonRename.enabled = true; // TODO: Add rename function
        this.buttonDelete.enabled = bool;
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

        this.worldSlotContainer = new GuiServerSlotContainer(this, this.saveList);
        this.beenAdded = [];
        this.lanBeenAdded = [];

        this.minecraft.fs.listDir(`servers/`).then(fileList => {
            if (fileList !== null) {
                fileList.forEach(fileName => {
                    this.minecraft.fs.loadFile(fileName).then(file => {
                        if (file !== null) {
                            this.minecraft.fs.getFileSizeHumanReadable(fileName).then(fileSize => {
                                if (fileSize !== null) {
                                    console.log(`added ${fileName}`);
                                    let worldJson = JSON.parse(file);
                                    if (!this.beenAdded.includes(fileName)) {
                                        this.saveList.push({
                                            name: worldJson.name ?? "New Server",
                                            date: worldJson.address ?? "127.0.0.1",
                                            details: worldJson.details ?? "127.0.0.1",
                                        })
                                        this.beenAdded.push(fileName);
                                    }
                                    this.worldSlotContainer.slotList = this.saveList.map((data, index) => 
                                        new GuiServerSlot(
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
                                } else {
                                    console.log(`'${worldName}' not found`);
                                }
                            }).catch(error => {
                                console.error(error); 
                                this.minecraft.displayScreen(this.previousScreen);
                            });
                        } else {
                            console.log(`'${worldName}' not found`);
                        }
                    }).catch(error => {
                        console.error(error); 
                        this.minecraft.displayScreen(this.previousScreen);
                    });
                });
            }
        }).catch(error => {
            console.error(error); 
            this.minecraft.displayScreen(this.previousScreen);
        });

        this.minecraft.searchLANRooms((rooms) => {
            console.log("Available rooms:", rooms);
            // this.minecraft.joinWorldFromLAN(rooms[index]);
            rooms.forEach(roomName => {
                if (!this.lanBeenAdded.includes(roomName)) {
                    this.saveList.push({
                        name: `${roomName}`,
                        date: `${roomName}'s world`,
                        details: `§pLAN world§r`
                    })
                    this.lanBeenAdded.push(roomName);
                }
                this.worldSlotContainer.slotList = this.saveList.map((data, index) => 
                    new GuiServerSlot(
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
        });

        this.buttonSelect = new GuiButton("Join Server", this.width / 2 - 154, this.height - 52, 150, 20, () => {
            if (this.selectedWorld !== -1) {
                const world = this.worldSlotContainer.slotList[this.selectedWorld];
                const worldName = world.worldName.replaceAll(' ', '_').replaceAll('/', '_');
                const worldNameNonSafe = world.worldName;
                const worldDetails = world.worldDetails.replaceAll(' ', '_').replaceAll('/', '_');
                const worldDate = world.worldDate.replaceAll(' ', '_').replaceAll('/', '_');
                console.log(`loading server '${worldName}'...`);
                this.minecraft.displayScreen(new GuiConnecting(this, worldDate, worldDetails, worldNameNonSafe));
            }
        }, this.minecraft);
        this.buttonRename = new GuiButton("Direct", this.width / 2 - 74, this.height - 28, 70, 20, () => {
            this.minecraft.displayScreen(new GuiDirectConnect(this));
        }, this.minecraft);
        this.buttonDelete = new GuiButton("Delete", this.width / 2 - 154, this.height - 28, 70, 20, () => {
            this.minecraft.displayScreen(new GuiYesNo(this, "Are you sure you want to delete this server?", `'${this.worldSlotContainer.slotList[this.selectedWorld].worldName ?? "New Server"}' will be lost forever! (A long time!)`, "Yes", "No", () => {
                console.log('deleting server from GameFS...');
                this.minecraft.fs.deleteFile(`servers/${this.worldSlotContainer.slotList[this.selectedWorld].worldName.replaceAll(' ', '_').replaceAll('/', '_')}.json`).then(() => {
                    //
                }).catch(error => {
                    console.error(error);
                });
            }));
        }, this.minecraft);

        this.buttonList.push(new GuiButton("Add New Server", this.width / 2 + 4, this.height - 52, 150, 20, () => {
            this.minecraft.displayScreen(new GuiDirectConnect(this, true));
        }, this.minecraft));
        this.buttonList.push(new GuiButton("Cancel", this.width / 2 + 4, this.height - 28, 150, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }, this.minecraft));
        this.buttonList.push(this.buttonSelect);
        this.buttonList.push(this.buttonRename);
        this.buttonList.push(this.buttonDelete);
        
        this.buttonSelect.enabled = false;
        this.buttonRename.enabled = true;
        this.buttonDelete.enabled = false;
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.worldSlotContainer.drawScreen(stack, mouseX, mouseY, partialTicks);
        this.drawCenteredString(stack, "Select server", this.width / 2, 20);
        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }
    
    mouseClicked(mouseX, mouseY, mouseButton) {
        this.worldSlotContainer.mouseClicked(mouseX, mouseY, mouseButton);
        super.mouseClicked(mouseX, mouseY, mouseButton); 
    }

    onClose() {

    }
}