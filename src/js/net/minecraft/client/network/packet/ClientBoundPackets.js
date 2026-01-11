import ByteBuf from "../util/ByteBuf.js";

// Helper function to pack X, Y, and Z coordinates into a 64-bit long.
// Minecraft Protocol 47 uses a custom bit-packing format.
function createLocationLong(x, y, z) {
    // x: 26 bits, z: 26 bits, y: 12 bits
    const X_MASK = 0x3FFFFFF;
    const Z_MASK = 0x3FFFFFF;
    const Y_MASK = 0xFFF;
    return ((x & X_MASK) << 38) | ((z & Z_MASK) << 12) | (y & Y_MASK);
}

// Represents the ClientPlayerDiggingPacket (Packet ID: 0x07)
export class ClientPlayerDiggingPacket {
    constructor(status, x, y, z, face) {
        this.status = status;
        this.x = x;
        this.y = y;
        this.z = z;
        this.face = face;
    }

    write(buf) {
        buf.writeVarInt(this.status);
        buf.writeLong(createLocationLong(this.x, this.y, this.z));
        buf.writeUByte(this.face);
    }
}

// Represents the ClientPlayerBlockPlacementPacket (Packet ID: 0x08)
export class ClientPlayerBlockPlacementPacket {
    constructor(x, y, z, blockId) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.blockId = blockId; // The block to place, though the server usually ignores this
    }

    write(buf) {
        // This packet has a different structure than the digging packet.
        // It should contain the location, face, and held item data.
        // For simplicity and to match the old `gameSendPacket` structure,
        // we'll send the location and a simplified payload.
        // The server-side code handles block type based on the context.
        buf.writeLong(createLocationLong(this.x, this.y, this.z));
        
        // This is a simplified payload. A real Minecraft client would
        // send face, item in hand, and cursor position. We will use a
        // placeholder face and block ID for now to get it working.
        buf.writeUByte(0); // Face, placeholder for bottom
        buf.writeVarInt(this.blockId); // Block ID
        buf.writeFloat(0.0); // Cursor X
        buf.writeFloat(0.0); // Cursor Y
        buf.writeFloat(0.0); // Cursor Z
    }
}
