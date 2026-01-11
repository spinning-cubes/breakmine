import Block from "../Block.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

export default class BlockPressurePlate extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Pressure Plate";
        
        this.canTick = true;

        this.hardness = 3;
        this.multipart = true;
        this.renderFaces = true;
        //this.applyAO = false;
        

        this.redstoneConnects = true;
        this.inventoryTab = EnumCreativeInventoryTab.MACHINES;
    }

    isSolid() {
        return false;
    }

    isTranslucent() {
        return true;
    }

    getOpacity() {
        return 0;
    }

    getTransparency() {
        return 0.3;
    }

    getMultipart(world, x, y, z) {
        const fac = 1/16;

        const blockstate = world?.getBlockstateAt(x, y, z) ?? 0;
        
        if (blockstate >= 1) {
            //this.renderFakeBlock(world, 4, true, x, y, z, fac*6, fac*13, fac*6, fac*10, 2-fac*3, fac*10);
            //this.renderFakeBlock(world, 5, true, x, y, z, 0, 2-fac*3, 0, 1, 2, 1);
            return [
                // fake blocks
                ["block", 1, new BoundingBox(fac*2, 0, fac*2, fac*15, fac*1, fac*15)],
    
                // bbox
                ["bbox", 1, new BoundingBox(fac*2, 0, fac*2, fac*15, fac*1, fac*15)]
            ];
        } else {
            //this.renderFakeBlock(world, 5, true, x, y, z, 0, fac*13, 0, 1, 1, 1);
            return [
                // fake blocks
                ["block", 1, new BoundingBox(fac*2, 0, fac*2, fac*15, fac*2, fac*15)],
    
                // bbox
                ["bbox", 1, new BoundingBox(fac*2, 0, fac*2, fac*15, fac*2, fac*15)]
            ];
        }
    }
    
    onTick(world, x, y, z, ticks) {
        if (Math.trunc(world.minecraft.player.getBlockPosX()) === x && Math.trunc(world.minecraft.player.getBlockPosY()) === y && Math.trunc(world.minecraft.player.getBlockPosZ()) === z) {
            world.setBlockstateAt(x, y, z, 1);
        } else {
            world.setBlockstateAt(x, y, z, 0);
        }
    }
    
}
