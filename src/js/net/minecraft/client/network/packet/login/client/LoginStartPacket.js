import Packet from "../../../Packet.js";

export default class LoginStartPacket extends Packet {

    constructor(username, authToken) {
        super();

        this.username = username;
        this.authToken = authToken;
    }

    write(buffer) {
        buffer.writeString(this.username);
        buffer.writeString(this.authToken);
    }

    read(buffer) {
        this.username = buffer.readString();
    }
}
