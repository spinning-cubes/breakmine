import BoundingBox from "../../../../util/BoundingBox.js";

export default class BlockModel {

    constructor(world) {
        this.world = world;
        this.json = "";
        this.model = {};
    }

    convertJson() {
        this.model = JSON.parse(this.json);
    }

    convertModel() {
        this.json = JSON.stringify(this.model);
    }

    getElements() {
        return this.model.elements;
    }

    scaleNum(num, scale) {
        let factor = 1 / scale;
        return num * factor;
    }

    getMultipart(id) {
        let result = [];
        this.getElements().forEach(element => {
            let minPos = element.from;
            let maxPos = element.to;
            let bbox = new BoundingBox(
                //min
                this.scaleNum(minPos[0], 16), 
                this.scaleNum(minPos[1], 16), 
                this.scaleNum(minPos[2], 16), 
                //max
                this.scaleNum(maxPos[0], 16), 
                this.scaleNum(maxPos[1], 16), 
                this.scaleNum(maxPos[2], 16)
            );
            result.push(["block", id, bbox]);
        });
        return result;
    }

    getCredit() {
        return this.model.credit;
    }

    getFormatVersion() {
        return this.model.format_version;
    }

    getParent() {
        return this.model.parent;
    }

}