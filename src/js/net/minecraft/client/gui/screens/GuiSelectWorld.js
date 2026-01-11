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

export default class GuiSelectWorld extends GuiScreen {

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
        this.buttonRename.enabled = this.enableLAN; // TODO: Add rename function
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

        this.worldSlotContainer = new GuiWorldSlotContainer(this, this.saveList);
        this.beenAdded = [];
        this.lanBeenAdded = [];

        this.minecraft.fs.listDir(`data/`).then(fileList => {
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
                                            name: worldJson.name ?? "New World",
                                            date: `${(worldJson.name ?? "New World").replaceAll(' ', '_').replaceAll('/', '_')} (${fileSize})`,
                                            details: `${worldJson.modeName ?? "Creative"} Mode, §${['a', '9', '4'][this.compareVersions(Minecraft.VERSION, worldJson.version ?? '1.7.3')]}${worldJson.version ?? '1.7.3'}§r`
                                        })
                                        this.beenAdded.push(fileName);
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
                        details: `§pShared world§r`
                    })
                    this.lanBeenAdded.push(roomName);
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
        });

        this.buttonSelect = new GuiButton("Play Selected World", this.width / 2 - 154, this.height - 52, 150, 20, () => {
            if (this.selectedWorld !== -1) {
                const world = this.worldSlotContainer.slotList[this.selectedWorld];
                const worldName = world.worldName.replaceAll(' ', '_').replaceAll('/', '_');
                console.log(`loading world '${worldName}'...`);
                if (world.worldDetails === `§pShared world§r`) {
                    this.minecraft.disconnectLAN();
                    let world = new World(this.minecraft);
                    world.lan = true;
                    world.setChunkProvider(new ChunkProviderGenerate(world, 1234, 1)); //seed is 1234 as a placeholder
                    world.getChunkProvider().findSpawn();
                    this.minecraft.world = world;
                    this.minecraft.joinWorldFromLAN(worldName);
                    this.minecraft.playerController = new PlayerControllerLAN(this.minecraft);
                    this.minecraft.loadWorld(world, 1);
                } else {
                    this.minecraft.fs.loadFile(`data/${worldName}.json`).then(file => {
                        if (file !== null) {
                            console.log(`${file}`);
                            this.minecraft.worldData = JSON.parse(file);
                            this.minecraft.worldName = worldName;
                            if (false) {
                                this.minecraft.displayScreen(new GuiYesNo(this, "This world uses outdated terrain generation (pre 1.7.9)", `Loading '${this.worldSlotContainer.slotList[this.selectedWorld].worldName ?? "New World"}' could corrupt your old builds!`, "Play Old World", "Cancel", () => {
                                    this.minecraft.loadFromJson(`data/${worldName}.json`, worldName, JSON.parse(file));
                                }));
                            } else {
                                this.minecraft.loadFromJson(`data/${worldName}.json`, worldName, JSON.parse(file));
                            }
                        } else {
                            console.log(`'${worldName}' not found`);
                        }
                    }).catch(error => {
                        console.error(error); 
                        this.minecraft.displayScreen(this.previousScreen);
                    });
                }
            }
        }, this.minecraft);
        this.buttonRename = new GuiButton("Open to LAN", this.width / 2 - 74, this.height - 28, 70, 20, () => {
            const world = this.worldSlotContainer.slotList[this.selectedWorld];
            const worldName = world.worldName.replaceAll(' ', '_').replaceAll('/', '_');
            console.log(`starting LAN world '${worldName}'...`);
            if (world.worldDetails !== `§pShared world§r`) {
                this.minecraft.disconnectLAN();
                let world = new World(this.minecraft);
                world.lan = true;
                world.setChunkProvider(new ChunkProviderGenerate(world, 1234, 1)); //seed is 1234 as a placeholder
                world.getChunkProvider().findSpawn();
                this.minecraft.world = world;
                this.minecraft.playerController = new PlayerControllerLAN(this.minecraft);
                this.minecraft.loadWorld(world, 1);
                this.minecraft.openWorldToLAN();
            }
        }, this.minecraft);
        this.buttonDelete = new GuiButton("Delete", this.width / 2 - 154, this.height - 28, 70, 20, () => {
            this.minecraft.displayScreen(new GuiYesNo(this, "Are you sure you want to delete this world?", `'${this.worldSlotContainer.slotList[this.selectedWorld].worldName ?? "New World"}' will be lost forever! (A long time!)`, "Yes", "No", () => {
                console.log('deleting world from GameFS...');
                this.minecraft.fs.deleteFile(`data/${this.worldSlotContainer.slotList[this.selectedWorld].worldName.replaceAll(' ', '_').replaceAll('/', '_')}.json`).then(() => {
                    //
                }).catch(error => {
                    console.error(error);
                });
            }));
        }, this.minecraft);

        this.buttonList.push(new GuiButton("Create", this.width / 2 + 4, this.height - 52, 150, 20, () => {
            this.minecraft.displayScreen(new GuiCreateWorld(this));
        }, this.minecraft));
        this.buttonList.push(new GuiButton("Cancel", this.width / 2 + 4, this.height - 28, 150, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }, this.minecraft));
        this.buttonList.push(this.buttonSelect);
        this.buttonList.push(this.buttonRename);
        this.buttonList.push(this.buttonDelete);
        
        this.buttonSelect.enabled = false;
        this.buttonRename.enabled = false;
        this.buttonDelete.enabled = false;
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        this.worldSlotContainer.drawScreen(stack, mouseX, mouseY, partialTicks);
        this.drawCenteredString(stack, "Select world", this.width / 2, 20);
        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }
    
    mouseClicked(mouseX, mouseY, mouseButton) {
        this.worldSlotContainer.mouseClicked(mouseX, mouseY, mouseButton);
        super.mouseClicked(mouseX, mouseY, mouseButton); 
    }

    mouseScroll(mouseX, mouseY, direction) {
        return this.worldSlotContainer.mouseScroll(mouseX, mouseY, direction);
    }

    mouseDragged(mouseX, mouseY, mouseButton) {
        this.worldSlotContainer.mouseDragged(mouseX, mouseY, mouseButton);
    }

    mouseReleased(mouseX, mouseY, mouseButton) {
        this.worldSlotContainer.mouseReleased(mouseX, mouseY, mouseButton);
    }

    onClose() {

    }
}