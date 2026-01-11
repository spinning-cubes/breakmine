import PlayerController from "./PlayerController.js";
import PlayerEntityMultiplayer from "../../entity/PlayerEntityMultiplayer.js";
import ClientChatPacket from "../packet/play/client/ClientChatPacket.js";

export default class PlayerControllerMultiplayer extends PlayerController {

    constructor(minecraft, networkHandler, entityId) {
        super(minecraft);

        this.entityId = entityId;
        this.networkHandler = networkHandler;
    }

    createPlayer(world) {
        return new PlayerEntityMultiplayer(this.minecraft, world, this.networkHandler, this.entityId);
    }

    sendChatMessage(message) {
        this.networkHandler.sendPacket(new ClientChatPacket(JSON.stringify({type: 0, text: message})));
        // type 0 = standard (text: string)
        // type 1 = mod list (mods: array)
    }

    attackEntity(player, target) {
        this.networkHandler.sendPacket(new ClientChatPacket(JSON.stringify({
            type: "attack",
            targetId: target.id,
            attacker: this.minecraft.player.username ?? ""
        })));
        target.flashRed();
    }

    sendModListMessage() {
        this.networkHandler.sendPacket(new ClientChatPacket(JSON.stringify({type: 1, mods: this.minecraft.modList ?? []})));
    }

    getNetworkHandler() {
        return this.networkHandler;
    }
}