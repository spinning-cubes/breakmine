import Block from "../Block.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import RotatorEntity from "../../../entity/RotatorEntity.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockRotator extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Rotator";
        this.canTick = true;
        this.multipart = true;
        this.rotatable = true;
        this.inventoryTab = EnumCreativeInventoryTab.MACHINES;
    }

    isTranslucent() { return true; }
    isSolid() { return false; }

    onBlockPlaced(world, x, y, z, face) {
        let yaw = 0;
        try { yaw = world.minecraft.player.rotationYaw; } catch (e) {}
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
        const ticksOn = [5,10,15,20];
        if (!ticksOn.includes(ticks)) return;

        // Consume energy stored in block data (set by cables)
        let energy = world.getBlockDataAt(x, y, z) || 0;
        if (energy <= 0) return;

        // Determine target block in front of rotator
        const facing = world.getBlockDataAt(x, y, z) || 1;
        const faceMap = {1:[-1,0,0],2:[1,0,0],3:[0,0,-1],4:[0,0,1]};
        const f = faceMap[facing] || [0,0,1];
        const tx = x + f[0], ty = y + f[1], tz = z + f[2];

        // If there is a block to rotate (non-air), perform rotation animation via entity
        const targetId = world.getBlockAt(tx, ty, tz);
        if (targetId === 0) return;

        // Spawn a rotating entity which will perform animation and apply rotation when done
        const ent = new RotatorEntity(world.minecraft, world, tx, ty, tz);
        ent.initRenderer();
        world.addEntity(ent);

        // consume one energy unit
        world.setBlockDataAt(x, y, z, energy - 1);
    }

    getMultipart(world, x, y, z) {
        const fac = 1/16;
        this.boundingBox = new BoundingBox(0,0,0,1,0.5,1);
        let base = [ ["block", this.textureSlotId, this.boundingBox], ["bbox", this.textureSlotId, this.boundingBox] ];
        return base;
    }
}
