import PlayerController from "./PlayerController.js";
import PlayerEntityLAN from "../../entity/PlayerEntityLAN.js";

export default class PlayerControllerLAN extends PlayerController {

    constructor(minecraft, networkHandler, entityId) {
        super(minecraft);

        this.entityId = entityId;
        this.networkHandler = networkHandler;
    }

    createPlayer(world) {
        return new PlayerEntityLAN(this.minecraft, world, this.networkHandler, this.entityId);
    }

    sendChatMessage(message) {
        this.minecraft.sendOverLAN({r: true, type: 5, message: message, username: this.minecraft.player.username});
    }

    getNetworkHandler() {
        return this.networkHandler;
    }
}