import Block from "../Block.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import BlockModel from "../model/BlockModel.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

class TableModel extends BlockModel {
    constructor(world) {
        super(world);
        this.json = `{
	"format_version": "1.9.0",
	"credit": "Made with Blockbench",
	"elements": [
		{
			"from": [0, 14, 0],
			"to": [16, 16, 16],
			"color": 6,
			"faces": {
				"north": {"uv": [0, 0, 16, 2], "texture": "#missing"},
				"east": {"uv": [0, 0, 16, 2], "texture": "#missing"},
				"south": {"uv": [0, 0, 16, 2], "texture": "#missing"},
				"west": {"uv": [0, 0, 16, 2], "texture": "#missing"},
				"up": {"uv": [0, 0, 16, 16], "texture": "#missing"},
				"down": {"uv": [0, 0, 16, 16], "texture": "#missing"}
			}
		},
		{
			"name": "x-,z-",
			"from": [1, 0, 1],
			"to": [3, 14, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [1, 0, 1]},
			"color": 9,
			"faces": {
				"north": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"east": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"south": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"west": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"up": {"uv": [0, 0, 2, 2], "texture": "#missing"},
				"down": {"uv": [0, 0, 2, 2], "texture": "#missing"}
			}
		},
		{
			"name": "x+,z-",
			"from": [13, 0, 1],
			"to": [15, 14, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [13, 0, 1]},
			"color": 9,
			"faces": {
				"north": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"east": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"south": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"west": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"up": {"uv": [0, 0, 2, 2], "texture": "#missing"},
				"down": {"uv": [0, 0, 2, 2], "texture": "#missing"}
			}
		},
		{
			"name": "z+,x-",
			"from": [1, 0, 13],
			"to": [3, 14, 15],
			"rotation": {"angle": 0, "axis": "y", "origin": [1, 0, 13]},
			"color": 9,
			"faces": {
				"north": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"east": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"south": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"west": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"up": {"uv": [0, 0, 2, 2], "texture": "#missing"},
				"down": {"uv": [0, 0, 2, 2], "texture": "#missing"}
			}
		},
		{
			"name": "z+,x+",
			"from": [13, 0, 13],
			"to": [15, 14, 15],
			"rotation": {"angle": 0, "axis": "y", "origin": [13, 0, 13]},
			"color": 9,
			"faces": {
				"north": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"east": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"south": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"west": {"uv": [0, 0, 2, 14], "texture": "#missing"},
				"up": {"uv": [0, 0, 2, 2], "texture": "#missing"},
				"down": {"uv": [0, 0, 2, 2], "texture": "#missing"}
			}
		}
	]
}`;
    }
}

export default class BlockTable extends Block {

    constructor(id, textureSlotId, woodName, woodId) {
        super(id, textureSlotId);
        this.name = woodName + " Table";
        this.woodId = woodId;
        
        const fac = 1/16;

        this.hardness = 8;
        this.multipart = true;
        this.renderFaces = true;
        this.inventoryTab = EnumCreativeInventoryTab.DECORATION;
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

    getModel(world, x, y, z) {
        let model = new TableModel(world);
        model.convertJson();
        return model.getMultipart(this.id);
    }
        
    
    getMultipart(world, x, y, z) {
        const fac = 1/16;
        const pole = new BoundingBox(0, fac*14, 0, 1, 1, 1);
        let base = [
            ["block", this.woodId, pole],
            ["bbox", this.woodId, new BoundingBox(0, 0, 0, 1, 1, 1)]
        ];

        if (world !== null) {
            //x-,z-
            if (world.getBlockAt(x - 1, y, z) !== this.id && world.getBlockAt(x, y, z - 1) !== this.id) {
                base.push(["block", this.woodId, new BoundingBox(
                    fac*1, 0, fac*1, 
                    fac*3, fac*14, fac*3
                )]);
            }
            //x+,z-
            if (world.getBlockAt(x + 1, y, z) !== this.id && world.getBlockAt(x, y, z - 1) !== this.id) {
                base.push(["block", this.woodId, new BoundingBox(
                    fac*13, 0, fac*1, 
                    fac*15, fac*14, fac*3
                )]);
            }
            //x-,z+
            if (world.getBlockAt(x - 1, y, z) !== this.id && world.getBlockAt(x, y, z + 1) !== this.id) {
                base.push(["block", this.woodId, new BoundingBox(
                    fac*1, 0, fac*13, 
                    fac*3, fac*14, fac*15
                )]);
            }
            //x+,z+
            if (world.getBlockAt(x + 1, y, z) !== this.id && world.getBlockAt(x, y, z + 1) !== this.id) {
                base.push(["block", this.woodId, new BoundingBox(
                    fac*13, 0, fac*13, 
                    fac*15, fac*14, fac*15
                )]);
            }
        } else {
            return this.getModel(world, x, y, z);
        }

        return base;
    }
    
}
