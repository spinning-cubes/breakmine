import Packet from "../../../Packet.js";
import Long from "../../../../../../../../../libraries/long.js";
import BlockPosition from "../../../../../util/BlockPosition.js"; 

export default class ClientBlockUpdatePacket extends Packet {
    constructor(id, x, y, z) {
        super();

        this.id = id;
        this.x = x;
        this.y = y;
        this.z = z;

        this.direction = 1; 
        
        this.cursorX = 4;
        this.cursorY = 4;
        this.cursorZ = 4;
    }

    write(buffer) {
        const location = new BlockPosition(Math.floor(this.x), Math.floor(this.y), Math.floor(this.z));
        
        let heldItem = {
            id: this.id,
            count: 1,
            damage: 0
        };

        buffer.writeBlockPosition(location); 
        
        buffer.writeByte(this.direction);
        
        if (heldItem.id < 0) {
            buffer.writeShort(-1); 
        } else {
            buffer.writeShort(heldItem.id);
            buffer.writeByte(heldItem.count);
            buffer.writeShort(heldItem.damage);

            buffer.writeByte(0); 
        }

        buffer.writeByte(this.cursorX);
        buffer.writeByte(this.cursorY);
        buffer.writeByte(this.cursorZ);
    }
}