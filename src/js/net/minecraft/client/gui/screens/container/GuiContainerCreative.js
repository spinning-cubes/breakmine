import GuiContainer from "../GuiContainer.js";
import ContainerCreative from "../../../inventory/container/ContainerCreative.js";
import InventoryBasic from "../../../inventory/inventory/InventoryBasic.js";
import EnumCreativeInventoryTab from "../../EnumCreativeInventoryTab.js";
import GuiScreen from "../../GuiScreen.js";

export default class GuiContainerCreative extends GuiContainer {

    static inventory = new InventoryBasic();

    constructor(player) {
        super(new ContainerCreative(player));
        this.player = player;

        this.inventoryWidth = 195;
        this.inventoryHeight = 136;

        this.cantPauseGame = true;
        
        this.scrollOffset = 0;
        this.maxScroll = 0;

        this.isScrolling = false;
        this.currentScroll = 0;
        
        this.selectedTabIndex = 1;
    }

    init() {
        this.textureSearchInventory = this.getTexture("gui/container/creative_search.png");
        this.textureInventory = this.getTexture("gui/container/creative.png");
        this.textureScrollbar = this.getTexture("gui/scrollbar.png");
        this.textureTabs = this.getTexture("gui/tabs.png");

        super.init();
        
        // Calculate max scroll based on total items
        const itemCount = this.container.itemList.length;
        const visibleRows = 5; // 5 rows visible at once
        const totalRows = Math.ceil(itemCount / 9);
        this.maxScroll = Math.max(0, totalRows - visibleRows);
    }

    mouseClicked(mouseX, mouseY, button) {
        super.mouseClicked(mouseX, mouseY, button);
        if (true) {
            const barX = this.x + 176;
            const barY = this.y + 19;
            const barWidth = 12;
            const barHeight = 109;

            if (mouseX >= barX && mouseX < barX + barWidth && 
                mouseY >= barY && mouseY < barY + barHeight) {
                
                this.isScrolling = true;
                this.handleScrollInput(mouseY);
            }
        }
    }

    mouseReleased(mouseX, mouseY, button) {
        super.mouseReleased(mouseX, mouseY, button);
        this.isScrolling = false;
    }

    mouseDragged(mouseX, mouseY, button) {
        if (this.isScrolling) {
            this.handleScrollInput(mouseY);
        }
        super.mouseDragged(mouseX, mouseY, button);
    }

    handleScrollInput(mouseY) {
        const trackTop = this.y + 18;
        const trackBottom = this.y + 128;
        const thumbHeight = 15;
        
        const scrollRange = (trackBottom - trackTop) - thumbHeight;
        let relativeY = mouseY - trackTop - (thumbHeight / 2);
        
        let scrollPercent = relativeY / scrollRange;
        scrollPercent = Math.max(0, Math.min(1, scrollPercent));

        this.scrollOffset = Math.round(scrollPercent * this.maxScroll);
        
        this.container.scrollTo(scrollPercent);
    }

    drawInventoryBackground(stack) {
        // Draw inactive bottom tabs (left-side)
        if (true) {
            // Seperated the scope with IFs because too I'm lazy
            const sourceX = 0;
            const sourceY = 65;
            const tabRowWidth = 130;
            const tabRowHeight = 31;

            const destX = this.x;
            const destY = this.y + this.inventoryHeight - 4;

            this.drawSprite(
                stack,
                this.textureTabs,
                sourceX, sourceY,
                tabRowWidth, tabRowHeight,
                destX, destY,
                tabRowWidth, tabRowHeight
            );
        }

        // Draw inactive bottom tabs (right-side)
        if (true) {
            const sourceX = 0;
            const sourceY = 65;
            const tabRowWidth = 52;
            const tabRowHeight = 31;

            const destX = this.x + 143;
            const destY = this.y + this.inventoryHeight - 4;

            this.drawSprite(
                stack,
                this.textureTabs,
                sourceX, sourceY,
                tabRowWidth, tabRowHeight,
                destX, destY,
                tabRowWidth, tabRowHeight
            );
        }

        // Draw inactive top tabs (left-side)
        if (true) {
            const sourceX = 0;
            const sourceY = 0;
            const tabRowWidth = 130;
            const tabRowHeight = 32;

            const destX = this.x;
            const destY = (this.y - tabRowHeight) + 4;

            this.drawSprite(
                stack,
                this.textureTabs,
                sourceX, sourceY,
                tabRowWidth, tabRowHeight,
                destX, destY,
                tabRowWidth, tabRowHeight
            );
        }

        // Draw inactive top tabs (right-side)
        if (true) {
            const sourceX = 0;
            const sourceY = 0;
            const tabRowWidth = 52;
            const tabRowHeight = 32;

            const destX = this.x + 143;
            const destY = (this.y - tabRowHeight) + 4;

            this.drawSprite(
                stack,
                this.textureTabs,
                sourceX, sourceY,
                tabRowWidth, tabRowHeight,
                destX, destY,
                tabRowWidth, tabRowHeight
            );
        }

        // Draw the main background texture
        this.drawSprite(
            stack,
            this.selectedTabIndex === 999 ? this.textureSearchInventory : this.textureInventory,
            0,
            0,
            this.inventoryWidth,
            this.inventoryHeight,
            this.x,
            this.y,
            this.inventoryWidth,
            this.inventoryHeight
        );

        // Draw active bottom tab (if any), elsewhere draw active top tab
        if (this.selectedTabIndex > 7) {
            const relitaveIndex = this.selectedTabIndex - 7;
            let sourceX = 0;
            const sourceY = 96;
            const tabRowWidth = 26;
            const tabRowHeight = 32;

            let destX = this.x;

            if (relitaveIndex === 2) {
                destX += 26;
                sourceX = 26;
            } else if (relitaveIndex === 3) {
                destX += 26 * 2;
                sourceX = 26;
            } else if (relitaveIndex === 4) {
                destX += 26 * 3;
                sourceX = 26;
            } else if (relitaveIndex === 5) {
                destX += 26 * 4;
                sourceX = 26;
            } else if (relitaveIndex === 6) {
                destX += 143;
                sourceX = 26;
            } else if (relitaveIndex === 7) {
                destX += 143 + 26;
                sourceX = 156;
            }

            const destY = this.y + this.inventoryHeight - 4;

            this.drawSprite(
                stack,
                this.textureTabs,
                sourceX, sourceY,
                tabRowWidth, tabRowHeight,
                destX, destY,
                tabRowWidth, tabRowHeight
            );
        } else {
            const relitaveIndex = this.selectedTabIndex;
            let sourceX = 0;
            const sourceY = 32;
            const tabRowWidth = 26;
            const tabRowHeight = 32;

            let destX = this.x;

            if (relitaveIndex === 2) {
                destX += 26;
                sourceX = 26;
            } else if (relitaveIndex === 3) {
                destX += 26 * 2;
                sourceX = 26;
            } else if (relitaveIndex === 4) {
                destX += 26 * 3;
                sourceX = 26;
            } else if (relitaveIndex === 5) {
                destX += 26 * 4;
                sourceX = 26;
            } else if (relitaveIndex === 6) {
                destX += 143;
                sourceX = 26;
            } else if (relitaveIndex === 7) {
                destX += 143 + 26;
                sourceX = 156;
            }

            const destY = (this.y - tabRowHeight) + 4;

            this.drawSprite(
                stack,
                this.textureTabs,
                sourceX, sourceY,
                tabRowWidth, tabRowHeight,
                destX, destY,
                tabRowWidth, tabRowHeight
            );
        }
        
        if (this.maxScroll > 0) {
            const barX = this.x + 175;
            const trackTop = 18;
            const trackBottom = 128;
            const thumbHeight = 15;
            
            const scrollRange = (trackBottom - trackTop) - thumbHeight;
            
            const scrollPercent = this.scrollOffset / this.maxScroll;
            const thumbY = this.y + trackTop + (scrollPercent * scrollRange);

            this.drawSprite(stack, this.textureScrollbar, 0, 0, 12, 15, barX, thumbY, 12, 15);
        } else {
            const barX = this.x + 175;
            const trackTop = 18;
            
            const thumbY = this.y + trackTop;

            this.drawSprite(stack, this.textureScrollbar, 0, 15, 12, 15, barX, thumbY, 12, 15);
        }
    }

    drawTitle(stack) {
        let gotName = undefined;
        Object.keys(EnumCreativeInventoryTab).forEach(propertyName => {
            let property = EnumCreativeInventoryTab[propertyName];
            if (property.id && property.id === this.selectedTabIndex) {
                gotName = property.name;
            }
        });
        if (this.selectedTabIndex === 7) {
            gotName = "Search Items";
        }
        this.drawString(stack, gotName ?? `Unnamed tab #${this.selectedTabIndex}`, this.x + 8, this.y + 6, 0x404040, false);
    }

    updateTabItems() {
        this.container.updateFilter(this.selectedTabIndex);
        
        const itemCount = this.container.itemList.length;
        const visibleRows = 5;
        const totalRows = Math.ceil(itemCount / 9);
        this.maxScroll = Math.max(0, totalRows - visibleRows);
        
        this.scrollOffset = 0;
    }

    keyTyped(key, character) {
        if (key === this.minecraft.settings.keyOpenInventory) {
            this.minecraft.displayScreen(null);
            return true;
        }

        // Scroll up
        if (key === "ArrowUp") {
            this.scrollToRow(this.scrollOffset - 1);
            return true;
        }

        // Scroll down
        if (key === "ArrowDown") {
            this.scrollToRow(this.scrollOffset + 1);
            return true;
        }

        let tabChanged = false;

        if (key === "ArrowRight") {
            if (this.selectedTabIndex < 14) {
                this.selectedTabIndex++;
                tabChanged = true;
            }
        }

        if (key === "ArrowLeft") {
            if (this.selectedTabIndex > 1) {
                this.selectedTabIndex--;
                tabChanged = true;
            }
        }

        if (tabChanged) {
            this.updateTabItems();
            return true;
        }

        return super.keyTyped(key, character);
    }

    scrollToRow(row) {
        this.scrollOffset = Math.max(0, Math.min(this.maxScroll, row));
        const scrollPercent = this.maxScroll > 0 ? this.scrollOffset / this.maxScroll : 0;
        
        this.container.scrollTo(scrollPercent);
    }

    mouseScroll(mouseX, mouseY, direction) {
        // direction: 1 for up, -1 for down
        const scrollAmount = 3;
        if (direction > 0) {
            this.scrollOffset = Math.max(0, this.scrollOffset - scrollAmount);
        } else {
            this.scrollOffset = Math.min(this.maxScroll, this.scrollOffset + scrollAmount);
        }
        
        this.container.scrollTo(this.scrollOffset / Math.max(1, this.maxScroll));
        return true;
    }

}
