import Packet from "../../../Packet.js";
import ByteBuf from "../../../util/ByteBuf.js";

export default class ServerActionPacket extends Packet {

    constructor() {
        super();

        this.data = {};
    }

    write(buffer) {

    }

    read(buffer) {
        this.data = {};
        try {
            this.data = buffer.readTextComponent();
        } catch(e) {
            //
        }
    }

    handle(handler) {
        handler.handleServerAction(this);
    }
}
