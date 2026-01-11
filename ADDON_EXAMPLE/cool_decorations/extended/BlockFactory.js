class BlockFactory {
    constructor(addonContext, textureFactory) {
        this.addonContext = addonContext;
        this.textureFactory = textureFactory;
        this.nextBlockId = 210;
    }

    /**
     * Register all blocks using registered textures
     */
    async registerAllBlocks() {
        const textureIndices = this.textureFactory.textureIndices;

        // FLOORING BLOCKS
        this.createBlock(this.nextBlockId++, textureIndices.woodFloor, 'Wood Floor');
        this.createBlock(this.nextBlockId++, textureIndices.stoneFloor, 'Stone Floor');
        this.createBlock(this.nextBlockId++, textureIndices.tilesFloor, 'Tile Floor');
        this.createBlock(this.nextBlockId++, textureIndices.marbleFloor, 'Marble Floor');

        // DRYWALL BLOCKS
        this.createBlock(this.nextBlockId++, textureIndices.whiteDrywall, 'White Drywall');
        this.createBlock(this.nextBlockId++, textureIndices.grayDrywall, 'Gray Drywall');
        this.createBlock(this.nextBlockId++, textureIndices.beigeDrywall, 'Beige Drywall');
        this.createBlock(this.nextBlockId++, textureIndices.texturedDrywall, 'Textured Drywall');

        // PAINT BLOCKS
        this.createBlock(this.nextBlockId++, textureIndices.whitePaint, 'White Paint');
        this.createBlock(this.nextBlockId++, textureIndices.blackPaint, 'Black Paint');
        this.createBlock(this.nextBlockId++, textureIndices.redPaint, 'Red Paint');
        this.createBlock(this.nextBlockId++, textureIndices.bluePaint, 'Blue Paint');
        this.createBlock(this.nextBlockId++, textureIndices.greenPaint, 'Green Paint');
        this.createBlock(this.nextBlockId++, textureIndices.yellowPaint, 'Yellow Paint');
        this.createBlock(this.nextBlockId++, textureIndices.orangePaint, 'Orange Paint');
        this.createBlock(this.nextBlockId++, textureIndices.purplePaint, 'Purple Paint');

        // PATTERN BLOCKS
        this.createBlock(this.nextBlockId++, textureIndices.checkerboard, 'Checkerboard Pattern');
        this.createBlock(this.nextBlockId++, textureIndices.stripes, 'Red & White Stripes');
        this.createBlock(this.nextBlockId++, textureIndices.polkaDots, 'Pink Polka Dots');
        this.createBlock(this.nextBlockId++, textureIndices.diamonds, 'Gold Diamonds');

        //
        this.createBlock(this.nextBlockId++, textureIndices.steelPlate, 'Steel Plate');
        this.createBlock(this.nextBlockId++, textureIndices.rustyIron, 'Rusty Iron Block');
        this.createBlock(this.nextBlockId++, textureIndices.asphalt, 'Road Asphalt');

        // NEW: LUXURY COLLECTION
        this.createBlock(this.nextBlockId++, textureIndices.goldTile, 'Golden Hex Tiles');
        this.createBlock(this.nextBlockId++, textureIndices.darkMarble, 'Obsidian Marble');

        // NEW: ADDITIONAL PAINT NEUTRALS
        const neutrals = [
            { name: 'Charcoal', color: '#36454F' },
            { name: 'Sage', color: '#87A96B' },
            { name: 'Navy', color: '#000080' },
            { name: 'Terracotta', color: '#E2725B' }
        ];

        for (const p of neutrals) {
            const tex = this.addonContext.minecraft.registerCustomBlockTexture(
                this.textureFactory.createSolidColorTexture(p.color), `${p.name}Paint`
            );
            this.createBlock(this.nextBlockId++, tex, `${p.name} Paint`);
        }

        console.log('BlockFactory: Registered ' + (this.nextBlockId - 210) + ' blocks (IDs 210-' + (this.nextBlockId - 1) + ')');
    }

    /**
     * Helper to create and register a block
     */
    createBlock(id, textureIndex, name) {
        if (textureIndex === undefined || textureIndex < 0) {
            console.warn(`BlockFactory: Invalid texture index for ${name}`);
            return;
        }
        
        const block = new Block(id, textureIndex);
        block.name = name;
        block.registeredMod = 'Cool Decorations';
        block.inventoryTab = {name: "Decoration Blocks", id: 2, icon: null};
        BlockRegistry.register(`cool_deco:${name.toLowerCase().replace(/\s+/g, '_')}`, `COOLDECO_${name.toUpperCase().replace(/\s+/g, '_')}`, block);
        console.log(`  Registered ${name} (ID: ${id})`);
    }
}

exports.BlockFactory = BlockFactory;
