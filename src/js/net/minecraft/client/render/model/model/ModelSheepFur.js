import ModelRenderer from "../renderer/ModelRenderer.js";
import ModelBase from "../ModelBase.js";
import ModelSheep from "./ModelSheep.js";

export default class ModelSheepFur extends ModelSheep {
    constructor() {
        super();

        let width = 64;
        let height = 32;

        // Head Fur: Texture at (0, 0) with 0.6 inflation
        this.head = new ModelRenderer("head", width, height)
            .setTextureOffset(0, 0)
            .setRotationPoint(0.0, 6.0, -8.0)
            .addBox(-3.0, -4.0, -4.0, 6, 6, 6, 0.6);

        // Body Fur: Texture at (28, 8) with 1.75 inflation
        this.body = new ModelRenderer("body", width, height)
            .setTextureOffset(28, 8)
            .setRotationPoint(0.0, 5.0, 2.0)
            .addBox(-4.0, -10.0, -7.0, 8, 16, 6, 1.75);

        // Leg Fur: Texture at (0, 16) with 0.5 inflation
        // Note: The original source sets these to a height of 6 for the fur layer
        this.leg1 = new ModelRenderer("leg1", width, height)
            .setTextureOffset(0, 16)
            .setRotationPoint(-3.0, 12.0, 7.0)
            .addBox(-2.0, 0.0, -2.0, 4, 6, 4, 0.5);

        this.leg2 = new ModelRenderer("leg2", width, height)
            .setTextureOffset(0, 16)
            .setRotationPoint(3.0, 12.0, 7.0)
            .addBox(-2.0, 0.0, -2.0, 4, 6, 4, 0.5);

        this.leg3 = new ModelRenderer("leg3", width, height)
            .setTextureOffset(0, 16)
            .setRotationPoint(-3.0, 12.0, -5.0)
            .addBox(-2.0, 0.0, -2.0, 4, 6, 4, 0.5);

        this.leg4 = new ModelRenderer("leg4", width, height)
            .setTextureOffset(0, 16)
            .setRotationPoint(3.0, 12.0, -5.0)
            .addBox(-2.0, 0.0, -2.0, 4, 6, 4, 0.5);
    }
}