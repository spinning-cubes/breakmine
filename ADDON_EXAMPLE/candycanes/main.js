(async function() {
    try {
        console.log('initializing candycane mod...');
        const topTextureIndex = await addonContext.registerBlockTextureFromAsset('assets/top.png', 'candycane_top');
        const sideTextureIndex = await addonContext.registerBlockTextureFromAsset('assets/side.png', 'candycane_side');

        class CandyCaneBlock extends Block {
            constructor(id, topTex, sideTex) {
                super(id, sideTex);
                this.topTex = topTex;
                this.sideTex = sideTex;
                this.name = "Candy Cane";
                this.registeredMod = "Candycanes";
            }

            getTextureForFace(face) {
                if (face === addonContext.enumBlockFace().TOP || face === addonContext.enumBlockFace().BOTTOM) {
                    return this.topTex;
                }
                return this.sideTex;
            }
        }

        const candycaneId = 300; // set to something high, maybe you might use 400?
        let block = new CandyCaneBlock(candycaneId, topTextureIndex, sideTextureIndex);
        block.inventoryTab = {id: 2};

        // 1 (building blocks), 2 (decoration), etc.
        /* Here's the whole creative inventory enum because im too lazy

        export default class EnumCreativeInventoryTab {

            static BUILDING_BLOCKS = new EnumCreativeInventoryTab("Building Blocks", 1);
            static DECORATION = new EnumCreativeInventoryTab("Decoration Blocks", 2);
            static MACHINES = new EnumCreativeInventoryTab("Machines", 3);
            static TRANSPORTATION = new EnumCreativeInventoryTab("Transportation", 4);
            static MISC = new EnumCreativeInventoryTab("Miscellaneous", 5);
            static FOODSTUFFS = new EnumCreativeInventoryTab("Foodstuffs", 8);
            static TOOLS = new EnumCreativeInventoryTab("Tools", 9);
            static COMBAT = new EnumCreativeInventoryTab("Combat", 10);
            static COMBAT = new EnumCreativeInventoryTab("Materials", 10);

            constructor(name, id, icon = 1) {
                this.name = name;
                this.id = id;
                this.icon = icon;
            }

        }
        
        */

        BlockRegistry.register(`candycanes:candycane`, `CANDYCANES_CANDYCANE`, block);
        //                      ^^^^^^^^^^ ^^^^^^^^^    ^^^^^^^^^^ ^^^^^^^^^   ^^^^^
        //                      mod id     block id     mod id     block id    block class

        addonContext.rebuildTextureAtlas();

        console.log('Candy Cane block registered successfully!');
    } catch (err) {
        console.error(`Failed to load candycanes mod`);
        console.error(err?.stack);
    }
})();