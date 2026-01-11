import Random from "../../../../util/Random.js";
import {BlockRegistry} from "../../block/BlockRegistry.js";
import Generator from "../Generator.js";

export default class OreVeinGenerator extends Generator {
    constructor(world, seed, oreBlock, veinSize, rarity, perChunk) {
        super(world, seed);
        this.oreBlock = oreBlock;
        this.veinSize = veinSize;
        this.rarity = rarity;
        this.perChunk = perChunk;
    }

    generateInChunk(chunkX, chunkZ, primer) {
        this.setChunkSeed(chunkX, chunkZ);
        
        for (let i = 0; i < this.perChunk; i++) {
            if (this.random.nextInt(100) < this.rarity) {
                let x = chunkX * 16 + this.random.nextInt(16);
                let z = chunkZ * 16 + this.random.nextInt(16);
                let y = this.random.nextInt(128); 

                this.generateAt(x, y, z);
            }
        }
    }

    generateAt(x, y, z) {
        let blocksPlaced = 0;
        let attempts = 0;

        while (blocksPlaced < this.veinSize && attempts < 2 * this.veinSize) {
            attempts++;

            // Use a random walk pattern to spread the vein
            // 1. Randomly decide to move in X, Y, or Z direction
            let direction = this.random.nextInt(6); 
            
            if (direction === 0) x++;
            else if (direction === 1) x--;
            else if (direction === 2) y++;
            else if (direction === 3) y--;
            else if (direction === 4) z++;
            else if (direction === 5) z--;

            // 2. Check boundaries (optional, but good practice)
            if (y < 1 || y > 126) continue;

            // 3. Check if the block at the new position is stone (BlockRegistry.STONE)
            // Note: Since this is called in populateChunk, it uses world.getBlockAt, not primer.get
            let existingBlockId = this.world.getBlockAt(x, y, z);
            
            if (existingBlockId === BlockRegistry.STONE.getId()) {
                // Replace the stone with the ore block
                this.world.setBlockAt(x, y, z, this.oreBlock.getId());
                blocksPlaced++;
            }
        }
    }
}