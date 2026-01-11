import Packet from "../../../Packet.js";

export default class ServerChatPacket extends Packet {

    constructor() {
        super();

        this.message = "";
        this.type = 0;
    }

    read(buffer) {
        try {
            this.message = buffer.readTextComponentRaw();
        } catch(e) {
            console.warn('server should switch to newer protocol');
            console.warn(e);
            this.message = buffer.readTextComponent();
        }
        this.type = buffer.readByte();
    }

    handle(handler) {
        handler.handleServerChat(this);
    }

    getMessage() {
        return this.message;
    }

    getType() {
        return this.type;
    }
}
