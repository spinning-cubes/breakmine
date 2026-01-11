import BlockModel from "../BlockModel.js";
import BlockRenderType from "../../../../../util/BlockRenderType.js";

export default class PedestalModel extends BlockModel {
    constructor(world) {
        super(world);
        this.json = `
{
	"format_version": "1.9.0",
	"credit": "Made with Blockbench",
	"textures": {
		"0": "planks_oak",
		"particle": "planks_oak"
	},
	"elements": [
		{
			"from": [0, 14, 0],
			"to": [16, 16, 16],
			"faces": {
				"north": {"uv": [0, 0, 16, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 16, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 16, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 16, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 16, 16], "texture": "#0"},
				"down": {"uv": [0, 0, 16, 16], "texture": "#0"}
			}
		},
		{
			"from": [0, 0, 0],
			"to": [16, 2, 16],
			"rotation": {"angle": 0, "axis": "y", "origin": [0, -14, 0]},
			"faces": {
				"north": {"uv": [0, 0, 16, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 16, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 16, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 16, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 16, 16], "texture": "#0"},
				"down": {"uv": [0, 0, 16, 16], "texture": "#0"}
			}
		},
		{
			"from": [1, 2, 1],
			"to": [15, 3, 15],
			"rotation": {"angle": 0, "axis": "y", "origin": [0, -14, 0]},
			"faces": {
				"north": {"uv": [0, 0, 14, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 14, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 14, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 14, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 14, 14], "texture": "#0"},
				"down": {"uv": [0, 0, 14, 14], "texture": "#0"}
			}
		},
		{
			"from": [13, 3, 1],
			"to": [15, 13, 15],
			"rotation": {"angle": 0, "axis": "y", "origin": [13, -14, 0]},
			"faces": {
				"north": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"east": {"uv": [0, 0, 14, 10], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"west": {"uv": [0, 0, 14, 10], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 14], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 14], "texture": "#0"}
			}
		},
		{
			"from": [1, 3, 1],
			"to": [3, 13, 15],
			"rotation": {"angle": 0, "axis": "y", "origin": [0, -14, 0]},
			"faces": {
				"north": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"east": {"uv": [0, 0, 14, 10], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"west": {"uv": [0, 0, 14, 10], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 14], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 14], "texture": "#0"}
			}
		},
		{
			"from": [1, 13, 1],
			"to": [15, 14, 15],
			"rotation": {"angle": 0, "axis": "y", "origin": [0, -3, 0]},
			"faces": {
				"north": {"uv": [0, 0, 14, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 14, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 14, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 14, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 14, 14], "texture": "#0"},
				"down": {"uv": [0, 0, 14, 14], "texture": "#0"}
			}
		},
		{
			"from": [2, 3, 3],
			"to": [14, 13, 13],
			"rotation": {"angle": 0, "axis": "y", "origin": [0, -12, 0]},
			"faces": {
				"north": {"uv": [0, 0, 12, 10], "texture": "#0"},
				"east": {"uv": [0, 0, 10, 10], "texture": "#0"},
				"south": {"uv": [0, 0, 12, 10], "texture": "#0"},
				"west": {"uv": [0, 0, 10, 10], "texture": "#0"},
				"up": {"uv": [0, 0, 12, 10], "texture": "#0"},
				"down": {"uv": [0, 0, 12, 10], "texture": "#0"}
			}
		},
		{
			"from": [11, 9, 2],
			"to": [13, 11, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [7, -17, -12]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [5, 3, 2],
			"to": [7, 13, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [-1, -14, -12]},
			"faces": {
				"north": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 10], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 10], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [11, 5, 2],
			"to": [13, 7, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [7, -20, -12]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [7, 9, 2],
			"to": [9, 11, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [3, -17, -12]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [3, 5, 2],
			"to": [5, 7, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [-1, -20, -12]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [3, 9, 2],
			"to": [5, 11, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [-1, -17, -12]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [7, 5, 2],
			"to": [9, 7, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [3, -20, -12]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [9, 3, 2],
			"to": [11, 13, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [3, -14, -12]},
			"faces": {
				"north": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 10], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 10], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [9, 3, 13],
			"to": [11, 13, 14],
			"rotation": {"angle": 0, "axis": "y", "origin": [3, -14, -1]},
			"faces": {
				"north": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 10], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 10], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [5, 3, 13],
			"to": [7, 13, 14],
			"rotation": {"angle": 0, "axis": "y", "origin": [-1, -14, -1]},
			"faces": {
				"north": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 10], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 10], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 10], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [11, 5, 13],
			"to": [13, 7, 14],
			"rotation": {"angle": 0, "axis": "y", "origin": [7, -20, -1]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [7, 9, 13],
			"to": [9, 11, 14],
			"rotation": {"angle": 0, "axis": "y", "origin": [3, -17, -1]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [3, 5, 13],
			"to": [5, 7, 14],
			"rotation": {"angle": 0, "axis": "y", "origin": [-1, -20, -1]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [3, 9, 13],
			"to": [5, 11, 14],
			"rotation": {"angle": 0, "axis": "y", "origin": [-1, -17, -1]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [7, 5, 13],
			"to": [9, 7, 14],
			"rotation": {"angle": 0, "axis": "y", "origin": [3, -20, -1]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		},
		{
			"from": [11, 9, 13],
			"to": [13, 11, 14],
			"rotation": {"angle": 0, "axis": "y", "origin": [7, -17, -1]},
			"faces": {
				"north": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"south": {"uv": [0, 0, 2, 2], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 2], "texture": "#0"},
				"up": {"uv": [0, 0, 2, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 2, 1], "texture": "#0"}
			}
		}
	]
}`;
    }
    
    getRenderType() {
        return BlockRenderType.MODEL;
    }
}