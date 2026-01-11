import BlockModel from "../BlockModel.js";
import BlockRenderType from "../../../../../util/BlockRenderType.js";

export default class TestModel extends BlockModel {
    constructor(world) {
        super(world);
        this.json = `
{
	"format_version": "1.9.0",
	"credit": "Made with Blockbench",
	"parent": "test",
	"elements": [
		{
			"from": [0, 0, 0],
			"to": [16, 2, 16],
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
			"from": [0, 14, 0],
			"to": [16, 16, 16],
			"rotation": {"angle": 0, "axis": "y", "origin": [0, 15, 0]},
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
			"from": [6, 2, 6],
			"to": [10, 14, 10],
			"rotation": {"angle": 0, "axis": "y", "origin": [7, 2, 7]},
			"color": 4,
			"faces": {
				"north": {"uv": [0, 0, 4, 13], "texture": "#missing"},
				"east": {"uv": [0, 0, 4, 13], "texture": "#missing"},
				"south": {"uv": [0, 0, 4, 13], "texture": "#missing"},
				"west": {"uv": [0, 0, 4, 13], "texture": "#missing"},
				"up": {"uv": [0, 0, 4, 4], "texture": "#missing"},
				"down": {"uv": [0, 0, 4, 4], "texture": "#missing"}
			}
		}
	]
}`;
    }
    
    getRenderType() {
        return BlockRenderType.MODEL;
    }
}