export default function getRedstoneInput(neighborId, neighborState) {
    let maxPower = 0;
    if (neighborId === 53) {
        maxPower = Math.max(maxPower, neighborState);
    } else if (neighborId === 54) {
        if (neighborState === 1) {
            maxPower = Math.max(maxPower, 15);
        }
    } else if (neighborId === 57) {
        maxPower = Math.max(maxPower, 15);
    } else if (neighborId === 67) {
        if (neighborState === 1) {
            maxPower = Math.max(maxPower, 15);
        }
    } else if (neighborId === 69) {
         maxPower = Math.max(maxPower, neighborState);
    }
    return maxPower;
}
