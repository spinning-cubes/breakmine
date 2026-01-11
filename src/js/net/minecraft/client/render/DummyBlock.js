import EnumBlockFace from "../../util/EnumBlockFace.js";
import Block from "../world/block/Block.js";

export default class DummyBlock extends Block {
    constructor(id, textureSlotId, top, bottom, north, south, east, west, topAlign = false) {
        super(id, textureSlotId);
        this.topTexture = top;
        this.bottomTexture = bottom;
        this.northTexture = north;
        this.southTexture = south;
        this.eastTexture = east;
        this.westTexture = west;
        this.topAlign = topAlign;
    }

    getTextureForFace(face) {
        switch (face) {
            case EnumBlockFace.TOP:
                return this.topTexture;

            case EnumBlockFace.BOTTOM:
                return this.bottomTexture;
                
            case EnumBlockFace.NORTH:
                return this.northTexture;
                
            case EnumBlockFace.SOUTH:
                return this.southTexture;
                
            case EnumBlockFace.EAST:
                return this.eastTexture;
                
            case EnumBlockFace.WEST:
                return this.westTexture;
        
            default:
                return this.textureSlotId;
        }
    }
}