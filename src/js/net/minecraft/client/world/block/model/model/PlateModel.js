import BlockModel from "../BlockModel.js";
import BlockRenderType from "../../../../../util/BlockRenderType.js";

export default class PlateModel extends BlockModel {
    constructor(world) {
        super(world);
        this.json = `{
	"format_version": "1.9.0",
	"credit": "Made with Blockbench",
	"parent": "plate",
	"textures": {
		"0": "snow",
		"particle": "snow"
	},
	"elements": [
		{
			"from": [2, 1, 5],
			"to": [3, 2, 11],
			"rotation": {"angle": 0, "axis": "y", "origin": [2, 1, 2]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 6], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 6], "texture": "#0"}
			}
		},
		{
			"from": [13, 1, 5],
			"to": [14, 2, 11],
			"rotation": {"angle": 0, "axis": "y", "origin": [13, 1, 2]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 6], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 6], "texture": "#0"}
			}
		},
		{
			"from": [5, 1, 13],
			"to": [11, 2, 14],
			"rotation": {"angle": 0, "axis": "y", "origin": [7, 1, 2]},
			"faces": {
				"north": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 6, 1], "texture": "#0"}
			}
		},
		{
			"from": [5, 1, 2],
			"to": [11, 2, 3],
			"rotation": {"angle": 0, "axis": "y", "origin": [7, 1, -9]},
			"faces": {
				"north": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 6, 1], "texture": "#0"}
			}
		},
		{
			"from": [3, 1, 11],
			"to": [4, 2, 12],
			"rotation": {"angle": 0, "axis": "y", "origin": [3, 1, 1]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 1], "texture": "#0"}
			}
		},
		{
			"from": [12, 1, 11],
			"to": [13, 2, 12],
			"rotation": {"angle": 0, "axis": "y", "origin": [12, 1, 1]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 1], "texture": "#0"}
			}
		},
		{
			"from": [4, 1, 12],
			"to": [5, 2, 13],
			"rotation": {"angle": 0, "axis": "y", "origin": [4, 1, 2]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 1], "texture": "#0"}
			}
		},
		{
			"from": [11, 1, 12],
			"to": [12, 2, 13],
			"rotation": {"angle": 0, "axis": "y", "origin": [11, 1, 2]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 1], "texture": "#0"}
			}
		},
		{
			"from": [11, 1, 3],
			"to": [12, 2, 4],
			"rotation": {"angle": 0, "axis": "y", "origin": [11, 1, -7]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 1], "texture": "#0"}
			}
		},
		{
			"from": [3, 1, 4],
			"to": [4, 2, 5],
			"rotation": {"angle": 0, "axis": "y", "origin": [3, 1, -6]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 1], "texture": "#0"}
			}
		},
		{
			"from": [4, 1, 3],
			"to": [5, 2, 4],
			"rotation": {"angle": 0, "axis": "y", "origin": [4, 1, -7]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 1], "texture": "#0"}
			}
		},
		{
			"from": [12, 1, 4],
			"to": [13, 2, 5],
			"rotation": {"angle": 0, "axis": "y", "origin": [12, 1, -6]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 1], "texture": "#0"}
			}
		},
		{
			"from": [12, 0, 5],
			"to": [13, 1, 11],
			"rotation": {"angle": 0, "axis": "y", "origin": [12, 0, -5]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 6], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 6], "texture": "#0"}
			}
		},
		{
			"from": [3, 0, 5],
			"to": [4, 1, 11],
			"rotation": {"angle": 0, "axis": "y", "origin": [3, 0, -5]},
			"faces": {
				"north": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 1, 6], "texture": "#0"},
				"down": {"uv": [0, 0, 1, 6], "texture": "#0"}
			}
		},
		{
			"from": [5, 0, 12],
			"to": [11, 1, 13],
			"rotation": {"angle": 0, "axis": "y", "origin": [7, 0, -5]},
			"faces": {
				"north": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 6, 1], "texture": "#0"}
			}
		},
		{
			"from": [5, 0, 3],
			"to": [11, 1, 4],
			"rotation": {"angle": 0, "axis": "y", "origin": [7, 0, -14]},
			"faces": {
				"north": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 1, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 6, 1], "texture": "#0"},
				"down": {"uv": [0, 0, 6, 1], "texture": "#0"}
			}
		},
		{
			"from": [4, 0, 4],
			"to": [12, 1, 12],
			"rotation": {"angle": 0, "axis": "y", "origin": [7, 0, -5]},
			"faces": {
				"north": {"uv": [0, 0, 8, 1], "texture": "#0"},
				"east": {"uv": [0, 0, 8, 1], "texture": "#0"},
				"south": {"uv": [0, 0, 8, 1], "texture": "#0"},
				"west": {"uv": [0, 0, 8, 1], "texture": "#0"},
				"up": {"uv": [0, 0, 8, 8], "texture": "#0"},
				"down": {"uv": [0, 0, 8, 8], "texture": "#0"}
			}
		}
	],
	"display": {}
}`;
    }
    
    getRenderType() {
        return BlockRenderType.MODEL;
    }
}