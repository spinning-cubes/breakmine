import BlockRenderType from "../../../util/BlockRenderType.js";
import EnumBlockFace from "../../../util/EnumBlockFace.js";
import MovingObjectPosition from "../../../util/MovingObjectPosition.js";
import BoundingBox from "../../../util/BoundingBox.js";
import BlockModel from "./model/BlockModel.js";
import EnumCreativeInventoryTab from "../../gui/EnumCreativeInventoryTab.js";

export default class Block {

    static blocks = new Map();

    static sounds = {};

    constructor(id, textureSlotId = id, tool, ghost = false) {
        this.id = id;
        this.textureSlotId = textureSlotId;

        this.ghost = ghost;

        this.drops = id;
        this.registryName = "breakmine";
        this.registeredMod = "Breakmine";

        // Bounding box
        this.boundingBox = new BoundingBox(0.0, 0.0, 0.0, 1.0, 1.0, 1.0);

        // Default sound
        this.sound = Block.sounds.stone;

        // Register block
        Block.blocks.set(id, this);

        this.canTick = false;
        this.hasContainer = false;

        this.hardness = 10;

        this.isTool = false;

        this.renderFaces = false;
        
        this.applyAO = true;

        this.name = "Unknown Block";

        if (tool) {
            this.isTool = true;
            this.name = "Pickaxe"; // TODO: fix this to use passed tool as name
            this.tool = tool;
            this.durability = tool.durability;
            this.efficiency = tool.efficiency || null;
        }

        this.unbreakable = false;
        this.unmoveable = false;

        this.multipart = false;
        this.isExplosive = false;

        this.visible = true;

        this.rotatable = false;

        this.redstoneConnects = false;

        // Create data faces
        this.dataFaces = [
            EnumBlockFace.WEST,
            EnumBlockFace.EAST,
            EnumBlockFace.NORTH,
            EnumBlockFace.SOUTH,
            EnumBlockFace.BOTTOM,
        ]

        this.stairs = false;

        this.inventoryTab = EnumCreativeInventoryTab.BUILDING_BLOCKS;
    }

    getMultipart(world, x, y, z) {
        return [];
    }

    getId() {
        return this.id;
    }

    getRenderType() {
        return BlockRenderType.BLOCK;
    }

    getParticleTextureFace() {
        return EnumBlockFace.TOP;
    }

    getTextureForFace(face) {
        return this.textureSlotId;
    }

    getTransparency() {
        return this.ghost ? 0.3 : 0.0;
    }

    getModel(world, x, y, z) {
        return null;
    }

    isTranslucent() {
        return this.getTransparency() > 0.0;
    }

    isDecoration() {
        return false;
    }

    shouldRenderFace(world, x, y, z, face) {
        let typeId = world.getBlockAtFace(x, y, z, face);

        if (this.ghost) {
            return typeId === 0 || typeId !== this.id;
        }

        if (typeId === 0 || typeId === 9) {
            return true;
        }

        let block = Block.getById(typeId);
        return block === null || block.isTranslucent() || block.renderFaces === true;
    }

    getColor(world, x, y, z, face) {
        return 0xffffff;
    }

    getParticleColor(world, x, y, z) {
        return this.getColor(world, x, y, z, this.getParticleTextureFace());
    }

    getLightValue(world, x, y, z) {
        return 0;
    }

    getLightColorValue(world, x, y, z) {
        return [255, 255, 255];
    }
	
    getGuiLeftMouseCliked() {
        
    }

    isSolid() {
        return this.ghost === false;
    }

    isHalf(world, x, y, z) {
        return false;
    }

    cullFaces() {
        return true;
    }

    getOpacity() {
        return this.ghost ? 0.3 : 1.0;
    }

    canInteract() {
        return true;
    }

    isLiquid() {
        return false;
    }

    getSound() {
        return this.sound;
    }

    getBoundingBox(world, x, y, z) {
        return this.boundingBox;
    }

    onBlockRendered(world, x, y, z) {

    }

    onBlockRemoved(world, x, y, z) {

    }

    collisionRayTrace(world, x, y, z, start, end) {
        start = start.addVector(-x, -y, -z);
        end = end.addVector(-x, -y, -z);

        let vec3 = start.getIntermediateWithXValue(end, this.boundingBox.minX);
        let vec31 = start.getIntermediateWithXValue(end, this.boundingBox.maxX);
        let vec32 = start.getIntermediateWithYValue(end, this.boundingBox.minY);
        let vec33 = start.getIntermediateWithYValue(end, this.boundingBox.maxY);
        let vec34 = start.getIntermediateWithZValue(end, this.boundingBox.minZ);
        let vec35 = start.getIntermediateWithZValue(end, this.boundingBox.maxZ);

        if (!this.isVecInsideYZBounds(vec3)) {
            vec3 = null;
        }

        if (!this.isVecInsideYZBounds(vec31)) {
            vec31 = null;
        }

        if (!this.isVecInsideXZBounds(vec32)) {
            vec32 = null;
        }

        if (!this.isVecInsideXZBounds(vec33)) {
            vec33 = null;
        }

        if (!this.isVecInsideXYBounds(vec34)) {
            vec34 = null;
        }

        if (!this.isVecInsideXYBounds(vec35)) {
            vec35 = null;
        }

        let vec36 = null;
        if (vec3 != null && (vec36 == null || start.squareDistanceTo(vec3) < start.squareDistanceTo(vec36))) {
            vec36 = vec3;
        }
        if (vec31 != null && (vec36 == null || start.squareDistanceTo(vec31) < start.squareDistanceTo(vec36))) {
            vec36 = vec31;
        }
        if (vec32 != null && (vec36 == null || start.squareDistanceTo(vec32) < start.squareDistanceTo(vec36))) {
            vec36 = vec32;
        }
        if (vec33 != null && (vec36 == null || start.squareDistanceTo(vec33) < start.squareDistanceTo(vec36))) {
            vec36 = vec33;
        }
        if (vec34 != null && (vec36 == null || start.squareDistanceTo(vec34) < start.squareDistanceTo(vec36))) {
            vec36 = vec34;
        }
        if (vec35 != null && (vec36 == null || start.squareDistanceTo(vec35) < start.squareDistanceTo(vec36))) {
            vec36 = vec35;
        }

        if (vec36 == null) {
            return null;
        }

        let face = null;
        if (vec36 === vec3) {
            face = EnumBlockFace.WEST;
        }
        if (vec36 === vec31) {
            face = EnumBlockFace.EAST;
        }
        if (vec36 === vec32) {
            face = EnumBlockFace.BOTTOM;
        }
        if (vec36 === vec33) {
            face = EnumBlockFace.TOP;
        }
        if (vec36 === vec34) {
            face = EnumBlockFace.NORTH;
        }
        if (vec36 === vec35) {
            face = EnumBlockFace.SOUTH;
        }
        return new MovingObjectPosition(vec36.addVector(x, y, z), face, x, y, z);
    }

    /**
     * Checks if a vector is within the Y and Z bounds of the block.
     */
    isVecInsideYZBounds(point) {
        return point == null ? false : point.y >= this.boundingBox.minY
            && point.y <= this.boundingBox.maxY
            && point.z >= this.boundingBox.minZ
            && point.z <= this.boundingBox.maxZ;
    }

    /**
     * Checks if a vector is within the X and Z bounds of the block.
     */
    isVecInsideXZBounds(point) {
        return point == null ? false : point.x >= this.boundingBox.minX
            && point.x <= this.boundingBox.maxX
            && point.z >= this.boundingBox.minZ
            && point.z <= this.boundingBox.maxZ;
    }

    /**
     * Checks if a vector is within the X and Y bounds of the block.
     */
    isVecInsideXYBounds(point) {
        return point == null ? false : point.x >= this.boundingBox.minX
            && point.x <= this.boundingBox.maxX
            && point.y >= this.boundingBox.minY
            && point.y <= this.boundingBox.maxY;
    }

    static getById(typeId) {
        let block = Block.blocks.get(typeId);
        return typeof block === "undefined" ? null : block;
    }

    onTick(world, x, y, z, ticks) {
        //
    }

    onRedstoneTick(world, x, y, z, ticks) {
        //
    }

    onRightClick(minecraft, world, x, y, z) {
        //
    }

    onLeftClick(minecraft, world, x, y, z) {
        //
    }

    onUse(minecraft, world, x, y, z, item, data) {
        //
    }

    onBlockstateChanged(minecraft, world, x, y, z, state) {
        //
    }
    
    onBlockRotationChanged(minecraft, world, x, y, z, state) {
        //
    }

    onBlockAdded(world, x, y, z) {
        if (!this.rotatable) {return};
        for (let i = this.dataFaces.length - 1; i >= 0; i--) {
            let dataFace = this.dataFaces[i];

            if (world.isSolidBlockAt(x + dataFace.x, y + dataFace.y, z + dataFace.z)) {
                let data = i + 1;

                console.log("added:"+data);
                // Update block data in world
                world.setBlockDataAt(x, y, z, data);
                break;
            }
        }
    }

    onBlockPlaced(world, x, y, z, face) {
        if (!this.rotatable) {return};
        let data = world.getBlockDataAt(x, y, z);

        for (let i in this.dataFaces) {
            let dataFace = this.dataFaces[i];

            if (face === dataFace.opposite() && world.isSolidBlockAt(x + dataFace.x, y + dataFace.y, z + dataFace.z)) {
                data = parseInt(i) + 1;
                break;
            }
        }
        console.log("placed:"+data);
        // Update block data in chunk section directly to avoid notify
        world.getChunkSectionAt(x >> 4, y >> 4, z >> 4).setBlockDataAt(x & 15, y & 15, z & 15, data);
    }

    canBreak() {
        return true;
    }

    canPlaceOn() {
        return true;
    }

    canBePlaced() {
        return !this.isTool;
    }
    
}
