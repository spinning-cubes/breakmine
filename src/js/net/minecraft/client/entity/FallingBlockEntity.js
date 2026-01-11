import Entity from "./Entity.js";
import Block from "../world/block/Block.js";
import MathHelper from "../../util/MathHelper.js";

export default class FallingBlockEntity extends Entity {

    static GRAVITY = 0.04;
    static DRAG = 0.98;

    constructor(minecraft, world, blockId, x, y, z) {
        // Use a unique ID (e.g., -1 for internal entities)
        super(minecraft, world, -1); 

        // 1x1x1 bounding box for a block
        this.width = 1.0;
        this.height = 1.0;
        
        this.blockId = blockId;
        this.block = Block.getById(blockId);

        this.x = x;
        this.y = y;
        this.z = z;
        
        // Center position for a 1.0 wide entity
        this.setPositionAndRotation(x + 0.5, y, z + 0.5, 0, 0); 
        this.setPosition(this.x, this.y, this.z); // Update bounding box
        
        this.motionY = 0.0;
        this.fallTime = 0;

        // Initialize the renderer (uses EntityRenderManager)
        this.initRenderer(); 
    }

    onEntityUpdate() {
        super.onEntityUpdate(); 

        if (this.isDead) return;

        // Apply gravity
        this.motionY -= FallingBlockEntity.GRAVITY;
        
        // Apply friction
        this.motionX *= FallingBlockEntity.DRAG;
        this.motionZ *= FallingBlockEntity.DRAG;

        this.y -= 0.01;

        // Move and resolve collisions
        this.moveCollide(this.motionX, this.motionY, this.motionZ);

        if (this.onGround) {
            this.fallTime++;
            
            this.motionX = 0;
            this.motionY = 0;
            this.motionZ = 0;
            
            let blockX = MathHelper.floor(this.x);
            let blockY = MathHelper.floor(this.y);
            let blockZ = MathHelper.floor(this.z);
            
            if (this.world.getBlockAt(blockX, blockY, blockZ) === 0 || this.world.getBlockAt(blockX, blockY, blockZ) === 9) {
                this.world.setBlockAt(blockX, blockY, blockZ, this.blockId);
            }
            
            this.renderer.disposeMesh();
            this.kill();
        } else {
            this.fallTime++;
        }
    }
    
    getBlockId() {
        return this.blockId;
    }
    
    getBlock() {
        return this.block;
    }
}
