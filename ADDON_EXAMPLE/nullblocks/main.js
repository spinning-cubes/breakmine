(async function() {
    try {
        console.log('Initializing nullblocks...');

        const sideTextureIndex = await addonContext.registerBlockTextureFromAsset('assets/side.png', 'nullblock_side');

        class NullBlock extends Block {
            constructor(id, sideTex) {
                super(id, sideTex);
                this.name = "Null Block";
                this.registeredMod = "Nullblocks";
            }
        }

        const candycaneId = 998; 
        let block = new NullBlock(candycaneId, sideTextureIndex);
        block.inventoryTab = {name: "Decoration Blocks", id: 2, icon: null};
        BlockRegistry.register(`nullblocks:nullblock`, `NULLBLOCKS_NULLBLOCK`, block);

        addonContext.rebuildTextureAtlas();

        addonContext.MixinSystem.registerEvent('renderBlock', (data) => {            
            return {
                preventOthers: false,
                data: { id: data.id ?? BlockRegistry.getById(998) }
            };
        });

        console.log('nullblocks registered.');
    } catch (err) {
        console.error('Failed to load:', err);
    }
})();