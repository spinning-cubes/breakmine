import PacketHandler from "./PacketHandler.js";
import GuiDisconnected from "../../gui/screens/GuiDisconnected.js";
import WorldClient from "../../world/WorldClient.js";
import ClientKeepAlivePacket from "../packet/play/client/ClientKeepAlivePacket.js";
import PlayerControllerMultiplayer from "../controller/PlayerControllerMultiplayer.js";
import ClientPlayerPositionRotationPacket from "../packet/play/client/ClientPlayerPositionRotationPacket.js";
import PlayerEntity from "../../entity/PlayerEntity.js";
import ServerAnimationPacket from "../packet/play/server/ServerAnimationPacket.js";
import ClientConfirmTransactionPacket from "../packet/play/client/ClientConfirmTransactionPacket.js";
import GameProfile from "../../../util/GameProfile.js";
import Block from "../../world/block/Block.js";
import GuiYesNo from "../../gui/screens/GuiYesNo.js";
import GuiSelectMultiplayerWorld from "../../gui/screens/GuiSelectMultiplayerWorld.js";
import ClientChatPacket from "../packet/play/client/ClientChatPacket.js";
import AddonContext from "../../addon/AddonContext.js";
import GuiDeath from "../../gui/screens/GuiDeath.js";
import Sound from "../../world/block/sound/Sound.js";
import SoundHurt from "../../world/block/sound/SoundHurt.js";

class DummyBlockJson extends Block {
    constructor(json) {
        super(json.id, json.tid ?? 0, null, false);
        this.name = json.name ?? "Unknown Block";
        this.hardness = json.hardness ?? 8;
    }
}

export default class NetworkPlayHandler extends PacketHandler {

    constructor(networkManager, profile) {
        super();

        this.minecraft = networkManager.minecraft;
        this.networkManager = networkManager;
        this.profile = profile;

        this.playerInfoMap = new Map();

        this.dontDisplayDisconnectScreen = false;
    }

    handleKeepAlive(packet) {
        this.networkManager.sendPacket(new ClientKeepAlivePacket(packet.getId()));
    }

    handleJoinGame(packet) {
        this.minecraft.playerController = new PlayerControllerMultiplayer(this.minecraft, this, packet.entityId);
        let world = new WorldClient(this.minecraft);
        this.minecraft.loadWorld(world, 1);
        this.dontDisplayDisconnectScreen = false;
    }

    handleServerAction(packet) {
        //
    }

    stringToIntOrZero(str) {
        const num = Number(str);
        if (isNaN(num)) {
            return 0;
        }
        return Math.floor(num); 
    }

    handleServerChat(packet) {
        if (packet.getType() !== 2 && packet.getType() !== 3) {
            this.minecraft.ingameOverlay.chatOverlay.addMessageJson(packet.getMessage());
        }

        if (packet.getType() === 3) {
            const jsonGot = JSON.parse(packet.message.text);
            if (jsonGot.type === 'motd-name') {
                this.minecraft.serverName = jsonGot.name ?? 'Breakmine Server';
                this.minecraft.serverMOTD = jsonGot.motd ?? '';
            } else if (jsonGot.type === 'playerlist') {
                jsonGot.players.forEach(player => {
                    this.playerInfoMap.set(
                        player.uuid,
                        new GameProfile(
                            player.uuid,
                            player.username
                        )
                    );
                    let playerInfo = this.playerInfoMap.get(player.uuid);
                    playerInfo.ping = 1000;
                    playerInfo.gameType = 0;
                    playerInfo.displayName = player.username;
                });
                this.minecraft.ingameOverlay.playerListOverlay.setDirty();
            } else if (jsonGot.type === 'playerdel') {
                this.playerInfoMap.delete(jsonGot.uuid);
                this.minecraft.world.removeEntityById(jsonGot.id);
                this.minecraft.ingameOverlay.playerListOverlay.setDirty();
            } else if (jsonGot.type === 'spawn') {
                let world = this.minecraft.world;
                let entity = new PlayerEntity(this.minecraft, world, jsonGot.id, jsonGot.username ?? 'UnknownPlayerUsername200058');

                entity.serverPositionX = jsonGot.x;
                entity.serverPositionY = jsonGot.y;
                entity.serverPositionZ = jsonGot.z;

                let x = entity.serverPositionX / 32;
                let y = entity.serverPositionY / 32;
                let z = entity.serverPositionZ / 32;

                let yaw = jsonGot.rotation ? jsonGot.yaw * 360 / 256 : entity.rotationYaw;
                let pitch = jsonGot.rotation ? jsonGot.pitch * 360 / 256 : entity.rotationPitch;

                entity.setPosition(x, y, z);
                entity.setRotation(yaw, pitch);

                world.addEntity(entity);
            } else if (jsonGot.type === 'pos_rot') {
                let player = this.minecraft.player;

                let x = jsonGot.x;
                let y = jsonGot.y;
                let z = jsonGot.z;
                let yaw = jsonGot.yaw;
                let pitch = jsonGot.pitch;

                if (jsonGot.fx) {
                    x += player.x;
                } else {
                    player.motionX = 0;
                }

                if (jsonGot.fy) {
                    y += player.y;
                } else {
                    player.motionY = 0;
                }

                if (jsonGot.fz) {
                    z += player.z;
                } else {
                    player.motionZ = 0;
                }

                if (jsonGot.fry) {
                    yaw += player.rotationYaw;
                }

                if (jsonGot.frp) {
                    pitch += player.rotationPitch;
                }

                player.setPositionAndRotation(x, y, z, yaw, pitch);
            } else if (jsonGot.type === 'message') {
                this.minecraft.displayScreen(new GuiYesNo(this.minecraft.currentScreen, jsonGot.row1 ?? "", jsonGot.row2 ?? "", "OK", "Cancel", () => {}));
            } else if (jsonGot.type === 'register-block') {
                this.minecraft.world.registerNewBlock(new DummyBlockJson(jsonGot), true);
            } else if (jsonGot.type === 'world_menu') {
                this.minecraft.displayScreen(new GuiSelectMultiplayerWorld(this.minecraft.currentScreen, jsonGot.worldList ?? [], () => {}));
            } else if (jsonGot.type === 'modlist') {
                this.sendPacket(new ClientChatPacket(JSON.stringify({type: 1, mods: this.minecraft.modList ?? []})));
            } else if (jsonGot.type === 'modjson') {
                AddonContext.NotificationSystem.callNotification('modjson', jsonGot.json);
            } else if (jsonGot.type === "health_sync") {
                const entity = this.minecraft.world.getEntityById(this.stringToIntOrZero(jsonGot.entityId));
                if (entity) {
                    entity.health = jsonGot.health;
                }
            } else if (jsonGot.type === "kill") {
                this.minecraft.player.typeOfDeath = jsonGot.message ?? 'died';
                this.minecraft.displayScreen(new GuiDeath(this.minecraft.player));
            } else if (jsonGot.type === "hurtsfx") {
                this.minecraft.soundManager.playSound(
                    'random.hurt',
                    jsonGot.x + 0.5,
                    jsonGot.y + 0.5,
                    jsonGot.z + 0.5,
                    1.0,
                    1.0
                );
            } else if (jsonGot.type === "redoverlay") {
                const entity = this.minecraft.world.getEntityById(this.stringToIntOrZero(jsonGot.entityId));
                if (entity) {
                    console.log(`Flashing red on player ${entity.username ?? '<unknown player>'}`)
                    entity.flashRed();
                }
            }
        }
    }

    handleServerPlayerListEntry(packet) {
        for (let entry of packet.getPlayers()) {
            let uuid = entry.profile.getId().toString();

            if (packet.getAction() === 4) { // REMOVE_PLAYER
                this.playerInfoMap.delete(uuid);
            } else {
                if (packet.getAction() === 0) { // ADD_PLAYER
                    this.playerInfoMap.set(uuid, entry);
                }

                let playerInfo = this.playerInfoMap.get(uuid);
                if (playerInfo !== null && typeof playerInfo !== "undefined") {
                    switch (packet.getAction()) {
                        case 0: // ADD_PLAYER
                            playerInfo.gameType = entry.gameType;
                            playerInfo.ping = entry.ping;
                            break;
                        case 1: // UPDATE_GAMEMODE
                            playerInfo.gameType = entry.gameType;
                            break;
                        case 2: // UPDATE_LATENCY
                            playerInfo.ping = entry.ping;
                            break;
                        case 3: // UPDATE_DISPLAY_NAME
                            playerInfo.displayName = entry.displayName;
                            break;
                    }
                }
            }
        }

        this.minecraft.ingameOverlay.playerListOverlay.setDirty();
    }

    handleServerPlayerListData(packet) {
        this.minecraft.ingameOverlay.playerListOverlay.setHeader(packet.getHeader());
        this.minecraft.ingameOverlay.playerListOverlay.setFooter(packet.getFooter());
    }

    handleServerPlayerPositionRotation(packet) {
        let player = this.minecraft.player;

        let x = packet.getX();
        let y = packet.getY();
        let z = packet.getZ();
        let yaw = packet.getYaw();
        let pitch = packet.getPitch();

        if (packet.hasFlag(0x01)) {
            x += player.x;
        } else {
            player.motionX = 0;
        }

        if (packet.hasFlag(0x02)) {
            y += player.y;
        } else {
            player.motionY = 0;
        }

        if (packet.hasFlag(0x04)) {
            z += player.z;
        } else {
            player.motionZ = 0;
        }

        if (packet.hasFlag(0x08)) {
            yaw += player.rotationYaw;
        }

        if (packet.hasFlag(0x10)) {
            pitch += player.rotationPitch;
        }

        player.setPositionAndRotation(x, y, z, yaw, pitch);
        this.networkManager.sendPacket(new ClientPlayerPositionRotationPacket(true, player.x, player.boundingBox.minY, player.z, player.rotationYaw, player.rotationPitch));
    }

    handleServerSpawnPlayer(packet) {
        let world = this.minecraft.world;
        let entity = new PlayerEntity(this.minecraft, world, packet.getEntityId());

        entity.serverPositionX = packet.getX();
        entity.serverPositionY = packet.getY();
        entity.serverPositionZ = packet.getZ();

        let x = entity.serverPositionX / 32;
        let y = entity.serverPositionY / 32;
        let z = entity.serverPositionZ / 32;

        let yaw = packet.rotation ? packet.getYaw() * 360 / 256 : entity.rotationYaw;
        let pitch = packet.rotation ? packet.getPitch() * 360 / 256 : entity.rotationPitch;

        entity.setPosition(x, y, z);
        entity.setRotation(yaw, pitch);

        console.log('spawn player', packet.getEntityId(), packet.getX(), packet.getY(), packet.getZ());

        world.addEntity(entity);
    }

    handleEntityMovement(packet) {
        let entity = this.minecraft.world.getEntityById(packet.getEntityId());
        if (entity !== null) {
            entity.serverPositionX += packet.getX();
            entity.serverPositionY += packet.getY();
            entity.serverPositionZ += packet.getZ();

            let x = entity.serverPositionX / 32;
            let y = entity.serverPositionY / 32;
            let z = entity.serverPositionZ / 32;

            let yaw = packet.rotation ? packet.getYaw() * 360 / 256 : entity.rotationYaw;
            let pitch = packet.rotation ? packet.getPitch() * 360 / 256 : entity.rotationPitch;

            entity.setTargetPositionAndRotation(x, y, z, yaw, pitch, 3);

            entity.onGround = packet.isOnGround();
        }
    }

    handleEntityTeleport(packet) {
        let entity = this.minecraft.world.getEntityById(packet.getEntityId());
        if (entity !== null) {
            entity.serverPositionX = packet.getX();
            entity.serverPositionY = packet.getY();
            entity.serverPositionZ = packet.getZ();

            let x = entity.serverPositionX / 32;
            let y = entity.serverPositionY / 32;
            let z = entity.serverPositionZ / 32;

            let yaw = packet.getYaw() * 360 / 256;
            let pitch = packet.getPitch() * 360 / 256;

            if (Math.abs(entity.x - x) < 0.03125 && Math.abs(entity.y - y) < 0.015625 && Math.abs(entity.z - z) < 0.03125) {
                entity.setTargetPositionAndRotation(entity.x, entity.y, entity.z, yaw, pitch, 3);
            } else {
                entity.setTargetPositionAndRotation(x, y, z, yaw, pitch, 3);
            }

            entity.onGround = packet.isOnGround();
        }
    }

    handleEntityMetadata(packet) {
        let entity = this.minecraft.world.getEntityById(packet.getEntityId());
        if (entity !== null) {
            entity.updateMetaData(packet.getMetaData());
        }
    }

    handleEntityHeadLook(packet) {
        let entity = this.minecraft.world.getEntityById(packet.getEntityId());
        if (entity !== null) {
            entity.setRotationYawHead(packet.getHeadYaw() * 360 / 256);
        }
    }

    handleAnimation(packet) {
        let entity = this.minecraft.world.getEntityById(packet.getEntityId());
        if (entity !== null) {
            switch (packet.getAnimation()) {
                case ServerAnimationPacket.SWING_ARM:
                    entity.swingArm();
                    break;
            }
        }
    }

    handleDestroyEntities(packet) {
        for (let entityId of packet.getEntityIds()) {
            this.minecraft.world.removeEntityById(entityId);
        }
    }

    handleConfirmTransaction(packet) {
        if (!packet.isAccepted()) {
            this.networkManager.sendPacket(new ClientConfirmTransactionPacket(packet.getWindowId(), packet.getActionId(), true));
        }
    }

    handleChunkData(packet) {
        let provider = this.minecraft.world.getChunkProvider();

        if (packet.isFullChunk()) {
            if (packet.getMask() === 0) {
                provider.unloadChunk(packet.getX(), packet.getZ());
                return;
            }

            provider.loadChunk(packet.getX(), packet.getZ());
        }

        let chunk = this.minecraft.world.getChunkAt(packet.getX(), packet.getZ());
        chunk.fillChunk(packet.getData(), packet.getMask(), packet.isFullChunk());
    }

    handleMultiChunkData(packet) {
        for (let chunkData of packet.getChunkData()) {
            this.handleChunkData(chunkData);
        }
    }

    handleBlockChange(packet) {
        let position = packet.getBlockPosition();

        let blockState = packet.getBlockState();
        let typeId = blockState >> 4;

        if (typeId === 0) {
            let soundName = Block.getById(this.minecraft.world.getBlockAt(position.getX(), position.getY(), position.getZ())).getSound().getBreakSound();
        
            this.minecraft.soundManager.playSound(
                soundName,
                position.getX() + 0.5,
                position.getY() + 0.5,
                position.getZ() + 0.5,
                1.0,
                1.0
            );

            // Spawn particle
            this.minecraft.particleRenderer.spawnBlockBreakParticle(this.minecraft.world, position.getX(), position.getY(), position.getZ());
        }

        this.minecraft.world.setBlockAt(position.getX(), position.getY(), position.getZ(), typeId);
    }

    handleDisconnect(packet) {
        this.dontDisplayDisconnectScreen = true;
        this.minecraft.loadWorld(null, 1);
        this.minecraft.displayScreen(new GuiDisconnected(packet.getReason()));
    }

    onDisconnect() {
        if (this.dontDisplayDisconnectScreen) {
            return;
        }
        this.minecraft.loadWorld(null, 1);
        this.minecraft.displayScreen(new GuiDisconnected("Disconnected from server"));
    }

    getNetworkManager() {
        return this.networkManager;
    }

    getPlayerInfoMap() {
        return this.playerInfoMap;
    }

    sendPacket(packet) {
        this.networkManager.sendPacket(packet);
    }

}
