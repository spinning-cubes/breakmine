import PlayerRenderer from "./entity/PlayerRenderer.js";
import PlayerEntity from "../../entity/PlayerEntity.js";
import PlayerEntityMultiplayer from "../../entity/PlayerEntityMultiplayer.js";
import PlayerEntityLAN from "../../entity/PlayerEntityLAN.js";
import FallingBlockEntity from "../../entity/FallingBlockEntity.js";
import FallingBlockRenderer from "./FallingBlockRenderer.js";
import ItemEntity from "../../entity/ItemEntity.js";
import ItemRenderer from "./ItemRenderer.js";
import RotatorEntity from "../../entity/RotatorEntity.js";
import RotatorRenderer from "./RotatorRenderer.js";
import CreeperEntity from "../../entity/CreeperEntity.js";
import CreeperRenderer from "./entity/CreeperRenderer.js";
import MuttMuttEntity from "../../entity/MuttMuttEntity.js";
import MuttMuttRenderer from "./entity/MuttMuttRenderer.js";
import MuttMuttBuilderEntity from "../../entity/MuttMuttBuilderEntity.js";
import MuttMuttMinerEntity from "../../entity/MuttMuttMinerEntity.js";
import MuttMuttMoverEntity from "../../entity/MuttMuttMoverEntity.js";
import MuttMuttMoverRenderer from "./entity/MuttMuttMoverRenderer.js";
import PigEntity from "../../entity/PigEntity.js";
import PigRenderer from "./entity/PigRenderer.js";
import SheepEntity from "../../entity/SheepEntity.js";
import SheepRenderer from "./entity/SheepRenderer.js";
import BlockEntity from "../../entity/BlockEntity.js";
import BlockEntityRenderer from "./BlockEntityRenderer.js";

export default class EntityRenderManager {

    constructor(worldRenderer) {
        this.worldRenderer = worldRenderer;

        this.renderers = [];
        this.push(ItemEntity, ItemRenderer);
        this.push(PlayerEntity, PlayerRenderer);
        this.push(PlayerEntityLAN, PlayerRenderer);
        this.push(PlayerEntityMultiplayer, PlayerRenderer);
        this.push(FallingBlockEntity, FallingBlockRenderer);
        this.push(CreeperEntity, CreeperRenderer);
        this.push(MuttMuttEntity, MuttMuttRenderer);
        this.push(MuttMuttBuilderEntity, MuttMuttRenderer);
        this.push(MuttMuttMinerEntity, MuttMuttRenderer);
        this.push(MuttMuttMoverEntity, MuttMuttMoverRenderer);
        this.push(RotatorEntity, RotatorRenderer);
        this.push(PigEntity, PigRenderer);
        this.push(SheepEntity, SheepRenderer);
        this.push(BlockEntity, BlockEntityRenderer);
    }

    push(entityType, entityRenderer) {
        this.renderers[entityType.name] = entityRenderer;
    }

    createEntityRendererByEntity(entity) {
        console.log(entity.constructor.name, this.renderers);
        if (!(entity.constructor.name in this.renderers)) {
            return null;
        }
        
        let RendererClass = this.renderers[entity.constructor.name];
        let renderer = new RendererClass(this.worldRenderer);
        renderer.rebuild(entity); 
    
        if (renderer.group && this.worldRenderer.scene) {
            this.worldRenderer.scene.add(renderer.group);
        }

        if (renderer.group2 && this.worldRenderer.scene) {
            this.worldRenderer.scene.add(renderer.group2);
        }
        
        return renderer;
    }
}
