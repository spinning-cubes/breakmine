import PlayerEntity from "./PlayerEntity.js";

export default class PlayerEntityLAN extends PlayerEntity {

    constructor(minecraft, world, networkHandler, id, username = 'UnknownPlayerUsername200058') {
        super(minecraft, world, id, username);

        this.creative = true;

        this.networkHandler = networkHandler;

        this.positionUpdateTicks = 0;

        this.lastReportedX = 0;
        this.lastReportedY = 0;
        this.lastReportedZ = 0;

        this.lastReportedYaw = 0;
        this.lastReportedPitch = 0;

        this.serverSprintState = false;
        this.serverSneakState = false;
    }

    onUpdate() {
        super.onUpdate();
        this.onUpdateWalkingPlayer();
    }

    swingArm() {
        super.swingArm();
        this.minecraft.sendOverLAN({type: 2});
    }

    sendBlockUpdate(typeId, x, y, z) {
        console.log('sending block update', typeId, x, y, z);
        this.minecraft.sendOverLAN({type: 1, id: typeId, x: x,y: y,z: z});
        return false;
    }

    onUpdateWalkingPlayer() {
        // Send sprinting to server
        let isSprinting = this.isSprinting();
        if (isSprinting !== this.serverSprintState) {
            let state = isSprinting ? ClientPlayerStatePacket.START_SPRINTING : ClientPlayerStatePacket.STOP_SPRINTING;
            this.minecraft.sendOverLAN({type: 3, state: state});
            this.serverSprintState = isSprinting;
        }

        // Send sneaking to server
        let isSneaking = this.isSneaking();
        if (isSneaking !== this.serverSneakState) {
            let state = isSneaking ? ClientPlayerStatePacket.START_SNEAKING : ClientPlayerStatePacket.STOP_SNEAKING;
            this.minecraft.sendOverLAN({type: 3, state: state});
            this.serverSneakState = isSneaking;
        }

        let movementX = this.x - this.lastReportedX;
        let movementY = this.y - this.lastReportedY;
        let movementZ = this.z - this.lastReportedZ;

        let movementYaw = this.rotationYaw - this.lastReportedYaw;
        let movementPitch = this.rotationPitch - this.lastReportedPitch;

        let reportPosition = movementX * movementX + movementY * movementY + movementZ * movementZ > 9.0E-4 || this.positionUpdateTicks >= 20;
        let reportRotation = movementYaw !== 0.0 || movementPitch !== 0.0;

        // Send position and rotation to server
        if (reportPosition && reportRotation) {
            this.minecraft.sendOverLAN({type: 4, ground: this.onGround, x: this.x, y: this.y, z: this.z, yaw: this.rotationYaw, pitch: this.rotationPitch});
        } else if (reportPosition) {
            this.minecraft.sendOverLAN({type: 4, ground: this.onGround, x: this.x, y: this.y, z: this.z});
        } else if (reportRotation) {
            this.minecraft.sendOverLAN({type: 4, ground: this.onGround, yaw: this.rotationYaw, pitch: this.rotationPitch});
        } else {
            this.minecraft.sendOverLAN({type: 4, ground: this.onGround});
        }

        this.positionUpdateTicks++;

        if (reportPosition) {
            this.lastReportedX = this.x;
            this.lastReportedY = this.y;
            this.lastReportedZ = this.z;
            this.positionUpdateTicks = 0;
        }

        if (reportRotation) {
            this.lastReportedYaw = this.rotationYaw;
            this.lastReportedPitch = this.rotationPitch;
        }
    }

    getNetworkHandler() {
        return this.networkHandler;
    }

}