import GuiScreen from "../GuiScreen.js";
import GuiButton from "../widgets/GuiButton.js";
import GuiSwitchButtonGraphics from "../widgets/GuiSwitchButtonGraphics.js";
import * as ImportedJSZip from "../../JSZip.js";

export default class GuiExperiments extends GuiScreen {

    constructor(previousScreen) {
        super();

        this.previousScreen = previousScreen;
    }
    
    askForZipFile() {
        return new Promise(resolve => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.zip';
            input.onchange = e => {
                const file = e.target.files[0];
                if (file) {
                    resolve(file);
                }
            };
            input.click();
        });
    }

    async extractShadersFromZip(zipFile) {
        let JSZipConstructor = ImportedJSZip.default || ImportedJSZip;
                
        if (typeof JSZipConstructor.loadAsync !== 'function' && typeof window.JSZip === 'function') {
            JSZipConstructor = window.JSZip;
            console.info('Using JSZip from global window scope.');
        } else if (typeof JSZipConstructor.loadAsync === 'function') {
            console.info('Using JSZip from module scope.');
        } else {
            throw new Error("JSZip library not found on module export or global scope.");
        }
        
        let fragmentShader = null;
        let vertexShader = null;

        try {
            const content = await JSZipConstructor.loadAsync(zipFile);
            for (const filename in content.files) {
                if (content.files[filename].dir) continue;
                if (filename.endsWith('.frag') || filename.endsWith('.fs')) {
                    fragmentShader = await content.files[filename].async("string");
                } else if (filename.endsWith('.vert') || filename.endsWith('.vs')) {
                    vertexShader = await content.files[filename].async("string");
                }
                if (fragmentShader && vertexShader) break;
            }

            if (!fragmentShader || !vertexShader) {
                console.error("Missing fragment or vertex shader in ZIP.");
                return null;
            }

            return {
                vertexShader,
                fragmentShader
            };

        } catch (error) {
            console.error("Error loading or extracting ZIP file:", error);
            return null;
        }
    }

    async loadAndApplyShaderpack() {
        const zipFile = await this.askForZipFile();

        if (!zipFile) {
            console.log("File selection cancelled");
            return;
        }

        console.log(`Extracting shaders from ${zipFile.name}`);
        const shaderCode = await this.extractShadersFromZip(zipFile);

        if (shaderCode) {
            const { vertexShader, fragmentShader } = shaderCode;
            
            this.minecraft.worldRenderer.updateShader(vertexShader, fragmentShader);
            this.minecraft.vertShader = vertexShader;
            this.minecraft.fragShader = fragmentShader;
            
            console.log("Shaderpack loaded");
            return;
        } else {
            console.error("Failed to load shaders");
        }
    }

    init() {
        super.init();

        let settings = this.minecraft.settings;

        let y = this.height / 2 - 50;

        this.buttonList.push(new GuiButton("Load Shaderpack", this.width / 2 - 100, y, 200, 20, () => {
            this.loadAndApplyShaderpack();
        }));
        
        this.buttonList.push(new GuiSwitchButtonGraphics("Shaders", settings.shaders, this.width / 2 - 100, y + 24, 200, 20, value => {
            settings.shaders = value;
            //copy shader
            if (settings.shaders === true) {
                this.minecraft.worldRenderer.updateShader(this.minecraft.defaultVertShader, this.minecraft.defaultFragShader);
            } else {
                this.minecraft.worldRenderer.updateShader(this.minecraft.vertShader, this.minecraft.fragShader);
            }
            this.minecraft.worldRenderer.rebuildAll();
        }));
        
        this.buttonList.push(new GuiButton("", this.width / 2 - 100, y + 24 * 2, 98, 20, () => {
            //
        }).setEnabled(false));
        
        this.buttonList.push(new GuiButton("", this.width / 2 + 2, y + 24 * 2, 98, 20, () => {
            //
        }).setEnabled(false));

        this.buttonList.push(new GuiButton("", this.width / 2 - 100, y + 24 * 3, 200, 20, () => {
            //
        }).setEnabled(false));

        this.buttonList.push(new GuiButton("", this.width / 2 - 100, y + 24 * 4, 200, 20, () => {
            //
        }).setEnabled(false));

        this.buttonList.push(new GuiButton("Done", this.width / 2 - 100, y + 130, 200, 20, () => {
            this.minecraft.displayScreen(this.previousScreen);
        }));
    }

    drawScreen(stack, mouseX, mouseY, partialTicks) {
        // Background
        this.drawDefaultBackground(stack);

        // Title
        this.drawCenteredString(stack, "Experiments", this.width / 2, 40);

        super.drawScreen(stack, mouseX, mouseY, partialTicks);
    }

    onClose() {
        // Save settings
        this.minecraft.settings.save();
    }

}
