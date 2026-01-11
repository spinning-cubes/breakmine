import Block from "../Block.js";
import EnumBlockFace from "../../../../util/EnumBlockFace.js";
import BoundingBox from "../../../../util/BoundingBox.js";
import BlockModel from "../model/BlockModel.js";
import EnumCreativeInventoryTab from "../../../gui/EnumCreativeInventoryTab.js";

class ChairModel extends BlockModel {
    constructor(world) {
        super(world);
        this.json = `{
	"format_version": "1.9.0",
	"credit": "Made with Blockbench",
	"textures": {
		"1": "planks_oak",
		"particle": "log_big_oak_top"
	},
	"elements": [
		{
			"from": [0, 9, 14],
			"to": [16, 23, 16],
			"faces": {
				"north": {"uv": [0, 0, 16, 14], "texture": "#1"},
				"east": {"uv": [0, 0, 2, 14], "texture": "#1"},
				"south": {"uv": [0, 0, 16, 14], "texture": "#1"},
				"west": {"uv": [0, 0, 2, 14], "texture": "#1"},
				"up": {"uv": [0, 0, 16, 2], "texture": "#1"},
				"down": {"uv": [0, 0, 16, 2], "texture": "#1"}
			}
		},
		{
			"from": [0, 7, 0],
			"to": [16, 9, 16],
			"rotation": {"angle": 0, "axis": "y", "origin": [0, -7, 0]},
			"faces": {
				"north": {"uv": [0, 0, 16, 2], "texture": "#1"},
				"east": {"uv": [0, 0, 16, 2], "texture": "#1"},
				"south": {"uv": [0, 0, 16, 2], "texture": "#1"},
				"west": {"uv": [0, 0, 16, 2], "texture": "#1"},
				"up": {"uv": [0, 0, 16, 16], "texture": "#1"},
				"down": {"uv": [0, 0, 16, 16], "texture": "#1"}
			}
		},
		{
			"name": "nl",
			"from": [1, 0, 1],
			"to": [3, 7, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [1, 0, 1]},
			"faces": {
				"north": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"east": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"south": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"west": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"up": {"uv": [0, 0, 2, 2], "texture": "#1"},
				"down": {"uv": [0, 0, 2, 2], "texture": "#1"}
			}
		},
		{
			"name": "nr",
			"from": [13, 0, 1],
			"to": [15, 7, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [13, 0, 1]},
			"faces": {
				"north": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"east": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"south": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"west": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"up": {"uv": [0, 0, 2, 2], "texture": "#1"},
				"down": {"uv": [0, 0, 2, 2], "texture": "#1"}
			}
		},
		{
			"name": "sl",
			"from": [1, 0, 13],
			"to": [3, 7, 15],
			"rotation": {"angle": 0, "axis": "y", "origin": [1, 0, 13]},
			"faces": {
				"north": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"east": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"south": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"west": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"up": {"uv": [0, 0, 2, 2], "texture": "#1"},
				"down": {"uv": [0, 0, 2, 2], "texture": "#1"}
			}
		},
		{
			"name": "sr",
			"from": [13, 0, 13],
			"to": [15, 7, 15],
			"rotation": {"angle": 0, "axis": "y", "origin": [13, 0, 13]},
			"faces": {
				"north": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"east": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"south": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"west": {"uv": [0, 0, 2, 7], "texture": "#1"},
				"up": {"uv": [0, 0, 2, 2], "texture": "#1"},
				"down": {"uv": [0, 0, 2, 2], "texture": "#1"}
			}
		}
	]
}`;
    }
}

export default class BlockChair extends Block {

    constructor(id, textureSlotId, woodName, woodId, type = false) {
        super(id, textureSlotId);
		this.bt = type ? " Bench" : " Chair";
        this.name = woodName + this.bt;
        this.woodId = woodId;
		this.isChair = !type;
        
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
        let model = new ChairModel(world);
        model.convertJson();
        return model.getMultipart(this.id);
    }
    
    getMultipart(world, x, y, z) {
		if (this.isChair) {
			const base2 = this.getModel(world, x, y, z);
			base2.push(["bbox", this.woodId, new BoundingBox(0, 0, 0, 1, 1, 1)]);
			return base2;
		}
        const fac = 1/16;
        const pole = new BoundingBox(0, fac*9, fac*14, fac*16, fac*23, fac*16);
        const pole2 = new BoundingBox(0, fac*7, 0, fac*16, fac*9, fac*16);
        let base = [
            ["block", this.woodId, pole],
            ["block", this.woodId, pole2],
            ["bbox", this.woodId, new BoundingBox(0, 0, 0, 1, 1, 1)]
        ];

        if (world !== null) {
            //x-
            if (world.getBlockAt(x - 1, y, z) !== this.id) {
                base.push(["block", this.woodId, new BoundingBox(
                    fac*1, 0, fac*1, 
                    fac*3, fac*7, fac*3
                )]);
				base.push(["block", this.woodId, new BoundingBox(
                    fac*1, 0, fac*13, 
                    fac*3, fac*7, fac*15
                )]);
            }
            //x+
            if (world.getBlockAt(x + 1, y, z) !== this.id) {
                base.push(["block", this.woodId, new BoundingBox(
                    fac*13, 0, fac*1, 
                    fac*15, fac*7, fac*3
                )]);
				base.push(["block", this.woodId, new BoundingBox(
                    fac*13, 0, fac*13, 
                    fac*15, fac*7, fac*15
                )]);
            }
        } else {
            return this.getModel(world, x, y, z);
        }

        return base;
    }
    
}
