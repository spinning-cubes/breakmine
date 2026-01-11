import Packet from "../../../Packet.js";

export default class ClientJsonPacket extends Packet {

    constructor(json) {
        super();

        this.json = json;
    }

    write(buffer) {
        buffer.writeString(this.json);
    }
}
