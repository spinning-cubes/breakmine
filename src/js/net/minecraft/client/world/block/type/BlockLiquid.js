import BoundingBox from "../../../../util/BoundingBox.js";
import Block from "../Block.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import BlockRenderType from "../../../../util/BlockRenderType.js";
import ItemEntity from "../../../entity/ItemEntity.js";

export default class BlockLiquid extends Block {

    constructor(id, textureSlotId) {
        super(id, textureSlotId);
        this.name = "Stairs";

        this.boundingBox = new BoundingBox(0, 0, 0, 1, 0.5, 1);

        // Sound
        this.sound = Block.sounds.wood;

        this.canTick = true;
        this.rotatable = true;
        this.multipart = true;
        this.stairs = true;
    }

    isHalf() {
        return true;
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
        const pole = new BoundingBox(0, 0, 0, 1, 0.5, 1);
        let base = [
            ["block", this.id, pole],
            ["bbox", this.id, this.boundingBox]
        ]


        if (world) {
            let bd = world.getBlockDataAt(x, y, z);
            
            // === STRAIGHT PIECES (1-4) ===
            // X- (West)
            if (bd === 1) {
                base.push(["block", this.id, new BoundingBox(0, 0.5, 0, 0.5, 1, 1)]);
            }

            //X+ (East)
            if (bd === 2) {
                base.push(["block", this.id, new BoundingBox(0.5, 0.5, 0, 1, 1, 1)]);
            }

            // Z- (North)
            if (bd === 3) {
                base.push(["block", this.id, new BoundingBox(0, 0.5, 0, 1, 1, 0.5)]);
            }

            //Z+ (South)
            if (bd === 4) {
                base.push(["block", this.id, new BoundingBox(0, 0.5, 0.5, 1, 1, 1)]);
            }

            // === INNER CORNERS (5-8) ===
            // Inner Corner: Z- (North) & X- (West) -> Cube in X+/Z+ corner
            if (bd === 5) {
                base.push(["block", this.id, new BoundingBox(0.5, 0.5, 0.5, 1, 1, 1)]);
            }
            // Inner Corner: Z- (North) & X+ (East) -> Cube in X-/Z+ corner
            if (bd === 6) {
                base.push(["block", this.id, new BoundingBox(0, 0.5, 0.5, 0.5, 1, 1)]);
            }
            // Inner Corner: Z+ (South) & X+ (East) -> Cube in X-/Z- corner
            if (bd === 7) {
                base.push(["block", this.id, new BoundingBox(0, 0.5, 0, 0.5, 1, 0.5)]);
            }
            // Inner Corner: Z+ (South) & X- (West) -> Cube in X+/Z- corner
            if (bd === 8) {
                base.push(["block", this.id, new BoundingBox(0.5, 0.5, 0, 1, 1, 0.5)]);
            }

            // === OUTER CORNERS (9-12) ===
            // Outer Corner: Z- (North) & X- (West)
            if (bd === 9) {
                base.push(["block", this.id, new BoundingBox(0, 0.5, 0, 0.5, 1, 1)]); // X- piece
                base.push(["block", this.id, new BoundingBox(0.5, 0.5, 0, 1, 1, 0.5)]); // Z- piece (remaining part)
            }
            // Outer Corner: Z- (North) & X+ (East)
            if (bd === 10) {
                base.push(["block", this.id, new BoundingBox(0.5, 0.5, 0, 1, 1, 1)]); // X+ piece
                base.push(["block", this.id, new BoundingBox(0, 0.5, 0, 0.5, 1, 0.5)]); // Z- piece (remaining part)
            }
            // Outer Corner: Z+ (South) & X+ (East)
            if (bd === 11) {
                base.push(["block", this.id, new BoundingBox(0.5, 0.5, 0, 1, 1, 1)]); // X+ piece
                base.push(["block", this.id, new BoundingBox(0, 0.5, 0.5, 0.5, 1, 1)]); // Z+ piece (remaining part)
            }
            // Outer Corner: Z+ (South) & X- (West)
            if (bd === 12) {
                base.push(["block", this.id, new BoundingBox(0, 0.5, 0, 0.5, 1, 1)]); // X- piece
                base.push(["block", this.id, new BoundingBox(0.5, 0.5, 0.5, 1, 1, 1)]); // Z+ piece (remaining part)
            }
            
        } else {
            base.push(["block", this.id, new BoundingBox(0, 0.5, 0, 0.5, 1, 1)]);
        }

        return base;
    }

    /**
     * Helper: Checks if the neighbor is a stair and returns its rotation data (1-4).
     * Returns 0 if not a straight stair.
     */
    _getNeighborStairData(world, x, y, z) {
        const block = world.getBlockAt(x, y, z);
        if (block && block.id === this.id) {
            const data = world.getBlockDataAt(x, y, z);
            // We only consider straight stairs (1-4) as valid neighbors for forming new corners
            // to prevents recursive complexity or forming corners off other corners.
            if (data >= 1 && data <= 4) {
                return data;
            }
        }
        return 0;
    }

    /**
     * Determines if the current stair should morph into a corner based on neighbors.
     * @param {number} data The base facing of the current stair (1-4).
     */
    _getCornerState(world, x, y, z, data) {
        // Retrieve neighbor rotation data (1-4)
        // Note: Coordinates are relative to the stair's facing
        const n_west = this._getNeighborStairData(world, x - 1, y, z); // X-
        const n_east = this._getNeighborStairData(world, x + 1, y, z); // X+
        const n_north = this._getNeighborStairData(world, x, y, z - 1); // Z-
        const n_south = this._getNeighborStairData(world, x, y, z + 1); // Z+

        // --- Logic ---
        // INNER CORNER (Fill): Forms when the neighbor in FRONT faces sideways.
        // OUTER CORNER (Cut): Forms when the neighbor BEHIND faces sideways.

        // 1 = West (X-), 2 = East (X+), 3 = North (Z-), 4 = South (Z+)

        if (data === 1) { // Facing West (X-)
            // Front Neighbor is at X- (West). Check for Inner Corner.
            if (n_west === 3) return 5;  // Neighbor is North -> Inner Z- & X-
            if (n_west === 4) return 8;  // Neighbor is South -> Inner Z+ & X-

            // Back Neighbor is at X+ (East). Check for Outer Corner.
            if (n_east === 3) return 9;  // Neighbor is North -> Outer Z- & X-
            if (n_east === 4) return 12; // Neighbor is South -> Outer Z+ & X-
        }
        else if (data === 2) { // Facing East (X+)
            // Front Neighbor is at X+ (East). Check for Inner Corner.
            if (n_east === 3) return 6;  // Neighbor is North -> Inner Z- & X+
            if (n_east === 4) return 7;  // Neighbor is South -> Inner Z+ & X+

            // Back Neighbor is at X- (West). Check for Outer Corner.
            if (n_west === 3) return 10; // Neighbor is North -> Outer Z- & X+
            if (n_west === 4) return 11; // Neighbor is South -> Outer Z+ & X+
        }
        else if (data === 3) { // Facing North (Z-)
            // Front Neighbor is at Z- (North). Check for Inner Corner.
            if (n_north === 1) return 5; // Neighbor is West -> Inner Z- & X-
            if (n_north === 2) return 6; // Neighbor is East -> Inner Z- & X+

            // Back Neighbor is at Z+ (South). Check for Outer Corner.
            if (n_south === 1) return 9;  // Neighbor is West -> Outer Z- & X-
            if (n_south === 2) return 10; // Neighbor is East -> Outer Z- & X+
        }
        else if (data === 4) { // Facing South (Z+)
            // Front Neighbor is at Z+ (South). Check for Inner Corner.
            if (n_south === 1) return 8; // Neighbor is West -> Inner Z+ & X-
            if (n_south === 2) return 7; // Neighbor is East -> Inner Z+ & X+

            // Back Neighbor is at Z- (North). Check for Outer Corner.
            if (n_north === 1) return 12; // Neighbor is West -> Outer Z+ & X-
            if (n_north === 2) return 11; // Neighbor is East -> Outer Z+ & X+
        }

        return data; // No corner formed
    }
    
    onBlockAdded(world, x, y, z) {
        if (!this.rotatable) return;

        // If this block was just placed or updated, we might need to update OURSELVES
        // based on neighbors (if we are a straight piece).
        let currentData = world.getBlockDataAt(x, y, z);
        
        // Only run logic if we are currently a straight piece (1-4).
        // If we are already a corner (5-12), we don't recalculate (or we assume stable).
        if (currentData >= 1 && currentData <= 4) {
             let newData = this._getCornerState(world, x, y, z, currentData);
             if (newData !== currentData) {
                 world.setBlockDataAt(x, y, z, newData);
             }
        }
    }
    
    onBlockPlaced(world, x, y, z, face) {
        if (!this.rotatable) return;
        
        let yaw = 0;
        try {
            yaw = world.minecraft.player.rotationYaw; 
        } catch (e) { }
        
        // --- 1. Calculate Base Direction (1-4) from Yaw ---
        let rotation = (yaw % 360 + 360) % 360;
        rotation += 45;
        if (rotation > 360) rotation -= 360;
        
        let baseData = 0;
        if (rotation >= 0 && rotation < 90) baseData = 4;      // South
        else if (rotation >= 90 && rotation < 180) baseData = 1; // West
        else if (rotation >= 180 && rotation < 270) baseData = 3;// North
        else baseData = 2;                                       // East

        // --- 2. Determine Initial Corner State ---
        // Check if placing this block immediately forms a corner with existing neighbors
        let finalData = this._getCornerState(world, x, y, z, baseData);

        // --- 3. Set Data ---
        world.setBlockDataAt(x, y, z, finalData);

        // --- 4. Update Neighbors ---
        // Placing this stair might cause a neighbor to turn into a corner.
        const neighbors = [
            [x + 1, y, z], [x - 1, y, z],
            [x, y, z + 1], [x, y, z - 1]
        ];

        for (const [nx, ny, nz] of neighbors) {
            const neighborBlock = world.getBlockAt(nx, ny, nz);
            // Trigger update on neighbor if it is the same stair block
            if (neighborBlock && neighborBlock.id === this.id && neighborBlock.onBlockAdded) {
                neighborBlock.onBlockAdded(world, nx, ny, nz);
            }
        }
    }
}