import BlockLogic from "./BlockLogic.js";

export default class LivingBlockLogic extends BlockLogic {
    step(world, x, y, z) {
        if (Math.random() < 0.9) {
            return;
        }

        const action = Math.floor(Math.random() * 5);

        switch (action) {
            case 0:
                this.attemptBreak(world, x, y, z);
                break;
            case 1:
            case 2:
            case 3:
                this.attemptMove(world, x, y, z);
                break;
            case 4:
                this.attemptPlace(world, x, y, z);
                break;
        }
    }

    attemptMove(world, x, y, z) {
        const moves = [
            [1, 0, 0], [-1, 0, 0],
            [0, 1, 0], [0, -1, 0],
            [0, 0, 1], [0, 0, -1]
        ];

        const [dx, dy, dz] = moves[Math.floor(Math.random() * moves.length)];

        const newX = x + dx;
        const newY = y + dy;
        const newZ = z + dz;

        const targetBlockId = world.getBlockAt(newX, newY, newZ);

        if (targetBlockId === 0) {
            const currentBlockId = this.id; 
            const currentState = world.getBlockstateAt(x, y, z);

            world.setBlockAt(newX, newY, newZ, currentBlockId, true);
            world.setBlockstateAt(newX, newY, newZ, currentState);

            world.setBlockAt(x, y, z, 0, true);
        }
    }

    attemptBreak(world, x, y, z) {
        const neighbors = [
            [x + 1, y, z], [x - 1, y, z],
            [x, y + 1, z], [x, y - 1, z],
            [x, y, z + 1], [x, y, z - 1]
        ];

        const [targetX, targetY, targetZ] = neighbors[Math.floor(Math.random() * neighbors.length)];

        const targetBlockId = world.getBlockAt(targetX, targetY, targetZ);

        if (targetBlockId !== 0 && targetBlockId !== this.id) {
            world.setBlockAt(targetX, targetY, targetZ, 0, true);
        }
    }

    attemptPlace(world, x, y, z) {
        const neighbors = [
            [x + 1, y, z], [x - 1, y, z],
            [x, y + 1, z], [x, y - 1, z],
            [x, y, z + 1], [x, y, z - 1]
        ];

        const [targetX, targetY, targetZ] = neighbors[Math.floor(Math.random() * neighbors.length)];

        const targetBlockId = world.getBlockAt(targetX, targetY, targetZ);

        if (targetBlockId === 0) {
            world.setBlockAt(targetX, targetY, targetZ, 1, true);
            world.setBlockstateAt(targetX, targetY, targetZ, 0);
        }
    }
}