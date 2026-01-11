import Block from "../Block.js";
import explodeCraterAt from "../functions/Explosion.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockTNT extends Block {

    constructor(id, textureSlotId, type = "TNT") {
        super(id, textureSlotId);
        this.name = type;

        // Sound
        this.sound = Block.sounds.dirt;

        this.hardness = 8;
        this.isExplosive = true;
        
        this.canTick = true;
        this.redstoneConnects = true;
        this.inventoryTab = EnumCreativeInventoryTab.EXPLOSIVES;
    }

    getParticleTextureFace() {
        return EnumBlockFace.NORTH;
    }

    getTextureForFace(face) {
        switch (face) {
            case EnumBlockFace.TOP:
                return 22;
            case EnumBlockFace.BOTTOM:
                return 20;
            default:
                return this.textureSlotId;
        }
    }
    
    calculateInputPower(world, x, y, z) {
        let maxPower = 0;
        
        const neighbors = [
            {dx: 0, dy: 0, dz: -1}, {dx: 0, dy: 0, dz: 1},
            {dx: -1, dy: 0, dz: 0}, {dx: 1, dy: 0, dz: 0},
            {dx: 0, dy: 1, dz: 0}, {dx: 0, dy: -1, dz: 0}
        ];

        for (const {dx, dy, dz} of neighbors) {
            const nx = x + dx;
            const ny = y + dy;
            const nz = z + dz;

            const neighborId = world.getBlockAt(nx, ny, nz);
            const neighborState = world.getBlockstateAt(nx, ny, nz);

            if (neighborId === 53 || neighborId === 69) {
                if (neighborState > 0) {
                    maxPower = Math.max(maxPower, neighborState - 1);
                }
            } else if (neighborId === 54) {
                if (neighborState === 1) {
                    maxPower = Math.max(maxPower, 15);
                }
            } else if (neighborId === 57) {
                maxPower = Math.max(maxPower, 15);
            } else if (neighborId === 67) {
                if (neighborState === 1) {
                    maxPower = Math.max(maxPower, 15);
                }
            }
        }
        
        return maxPower > 0;
    }
    
    onTick(world, x, y, z, ticks) {
        if (this.calculateInputPower(world, x, y, z)) {
            if (world.minecraft.player.sneaking === false) {
                let size = 5;
                let radius = 3;
                if (this.name === "Nuke") {
                    size = 120;
                    radius = 120/2;
                } else if (this.name === "Super Nuke") {
                    size = 500;
                    radius = 500/2;
                }
                explodeCraterAt(world, x, y, z, size, radius);
                world.minecraft.soundManager.playSound(
                    "explode",
                    x,
                    y,
                    z,
                    1.0,
                    1.0
                );
            }
        }
    }
}
