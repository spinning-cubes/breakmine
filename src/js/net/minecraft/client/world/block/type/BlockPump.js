import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";
import Block from "../Block.js";
import BlockLiquid from "./BlockLiquid.js";

export default class BlockPump extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Pump";
        this.canTick = true;
        this.rotatable = true;
        this.inventoryTab = EnumCreativeInventoryTab.MACHINES;
    }

    isSolid() { return false; }
    isTranslucent() { return true; }

    onBlockPlaced(world, x, y, z, face) {
        // Determine facing based on player yaw (1-4)
        let yaw = 0;
        try { yaw = world.minecraft.player.rotationYaw; } catch (e) { }
        let rotation = (yaw % 360 + 360) % 360;
        rotation += 45; if (rotation > 360) rotation -= 360;
        let baseData = 0;
        if (rotation >= 0 && rotation < 90) baseData = 4;
        else if (rotation >= 90 && rotation < 180) baseData = 1;
        else if (rotation >= 180 && rotation < 270) baseData = 3;
        else baseData = 2;
        world.setBlockDataAt(x, y, z, baseData);
    }

    onTick(world, x, y, z, ticks) {
        const ticksOn = [5, 10, 15, 20];
        if (!ticksOn.includes(ticks)) return;

        const AIR = 0;
        const WATER_ID = world.minecraft.blockRegistry?.WATER?.id ?? 9;
        const pipeClassName = 'BlockPipe';

        let facing = world.getBlockDataAt(x, y, z) || 1;
        // Map facing (1..4) to vector
        const faceMap = {
            1: [-1,0,0], // west
            2: [1,0,0],  // east
            3: [0,0,-1], // north
            4: [0,0,1]   // south
        };

        const f = faceMap[facing] || [0,0,1];
        // pump pulls from behind (opposite) and pushes into front (f)
        const front = [x + f[0], y + f[1], z + f[2]];
        const back = [x - f[0], y - f[1], z - f[2]];

        // Try to pull one unit from back (prefer pipe, then liquid)
        const backId = world.getBlockAt(back[0], back[1], back[2]);
        const backBlock = backId === 0 ? null : Block.getById(backId);
        let pulled = 0;

        if (backBlock && backBlock.constructor && backBlock.constructor.name === pipeClassName) {
            let bd = world.getBlockDataAt(back[0], back[1], back[2]) || 0;
            if (bd > 0) {
                world.setBlockDataAt(back[0], back[1], back[2], bd - 1);
                pulled = 1;
            }
        }

        if (pulled === 0 && backBlock && backBlock.isLiquid && backBlock.isLiquid()) {
            let bd = world.getBlockDataAt(back[0], back[1], back[2]) || 0;
            if (bd > 0) {
                const newBd = bd - 1;
                if (newBd <= 0) {
                    world.setBlockAt(back[0], back[1], back[2], AIR, true);
                    world.setBlockDataAt(back[0], back[1], back[2], 0);
                } else {
                    world.setBlockDataAt(back[0], back[1], back[2], newBd);
                }
                pulled = 1;
            }
        }

        if (pulled === 0) return;

        // Push into front: if pipe -> increment its data, if water -> increment depth, if air -> create water
        const frontId = world.getBlockAt(front[0], front[1], front[2]);
        const frontBlock = frontId === 0 ? null : Block.getById(frontId);

        if (frontBlock && frontBlock.constructor && frontBlock.constructor.name === pipeClassName) {
            let fd = world.getBlockDataAt(front[0], front[1], front[2]) || 0;
            fd = Math.min(7, fd + 1);
            world.setBlockDataAt(front[0], front[1], front[2], fd);
            return;
        }

        if (frontBlock && frontBlock.isLiquid && frontBlock.isLiquid()) {
            let fd = world.getBlockDataAt(front[0], front[1], front[2]) || 0;
            fd = Math.min(7, fd + 1);
            world.setBlockDataAt(front[0], front[1], front[2], fd);
            return;
        }

        if (frontId === AIR) {
            world.setBlockAt(front[0], front[1], front[2], WATER_ID, true);
            world.setBlockDataAt(front[0], front[1], front[2], 1);
            return;
        }
    }
}
