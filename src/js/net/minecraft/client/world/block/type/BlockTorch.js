import BoundingBox from "../../../../util/BoundingBox.js";
import Block from "../Block.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import BlockRenderType from "../../../../util/BlockRenderType.js";
import ItemEntity from "../../../entity/ItemEntity.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockTorch extends Block {

    constructor(id, textureSlotId, color, name) {
        super(id, textureSlotId);
        this.name = name + " Torch";
        this.color = color;

        this.boundingBox = new BoundingBox(0.4, 0.0, 0.4, 0.6, 0.6, 0.6);

        // Sound
        this.sound = Block.sounds.wood;

        // Create data faces
        this.dataFaces = [
            EnumBlockFace.WEST,
            EnumBlockFace.EAST,
            EnumBlockFace.NORTH,
            EnumBlockFace.SOUTH,
            EnumBlockFace.BOTTOM,
        ]

        this.hardness = 1;
        this.canTick = true;
        this.rotatable = true;
        this.inventoryTab = EnumCreativeInventoryTab.DECORATION;
    }

    getLightValue(world, x, y, z) {
        return 14;
    }

    getLightColorValue(world, x, y, z) {
        return this.color;
    }

    isSolid() {
        return false;
    }

    isTranslucent() {
        return true;
    }

    getRenderType() {
        return BlockRenderType.TORCH;
    }

    collisionRayTrace(world, x, y, z, start, end) {
        let data = world.getBlockDataAt(x, y, z) & 7;

        switch (data) {
            case 1:
                this.boundingBox = new BoundingBox(0.0, 0.2, 0.35, 0.3, 0.8, 0.65);
                break;
            case 2:
                this.boundingBox = new BoundingBox(0.7, 0.2, 0.35, 1.0, 0.8, 0.65);
                break;
            case 3:
                this.boundingBox = new BoundingBox(0.35, 0.2, 0.0, 0.65, 0.8, 0.3);
                break;
            case 4:
                this.boundingBox = new BoundingBox(0.35, 0.2, 0.7, 0.65, 0.8, 1.0);
                break;
            default:
                this.boundingBox = new BoundingBox(0.4, 0.0, 0.4, 0.6, 0.6, 0.6);
                break;
        }

        return super.collisionRayTrace(world, x, y, z, start, end);
    }
    
    onTick(world, x, y, z, ticks) {
        // 1. Check for support block (existing logic)
        const blockAt = world.getBlockAt(x, y - 1, z);
        let data = world.getBlockDataAt(x, y, z) & 7;
        switch (data) {
            case 1:
                break;
            case 2:
                break;
            case 3:
                break;
            case 4:
                break;
            default:
                if (blockAt === 0 || blockAt === null || !Block.getById(blockAt).isSolid()) {
                    world.setBlockAt(x, y, z, 0, true);
                    world.addEntity(new ItemEntity(world.minecraft, world, this.id, x, y, z));
                    return;
                }
                break;
        }
    }

    onBlockRemoved(world, x, y, z) {
        //
    }
}
