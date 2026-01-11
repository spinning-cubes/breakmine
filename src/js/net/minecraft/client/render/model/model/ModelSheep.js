import ModelRenderer from "../renderer/ModelRenderer.js";
import ModelBase from "../ModelBase.js";

export default class ModelSheep extends ModelBase {
    constructor() {
        super();

        let width = 64;
        let height = 32;
        let legHeight = 12;

        this.head = new ModelRenderer("head", width, height)
            .setTextureOffset(0, 0)
            .setRotationPoint(0.0, 6.0, -8.0)
            .addBox(-3.0, -4.0, -6.0, 6, 6, 8);

        this.body = new ModelRenderer("body", width, height)
            .setTextureOffset(28, 8)
            .setRotationPoint(0.0, 5.0, 2.0)
            .addBox(-4.0, -10.0, -7.0, 8, 16, 6);

        this.leg1 = new ModelRenderer("leg1", width, height).setTextureOffset(0, 16).setRotationPoint(-3.0, 12.0, 7.0).addBox(-2.0, 0.0, -2.0, 4, 12, 4);
        this.leg2 = new ModelRenderer("leg2", width, height).setTextureOffset(0, 16).setRotationPoint(3.0, 12.0, 7.0).addBox(-2.0, 0.0, -2.0, 4, 12, 4);
        this.leg3 = new ModelRenderer("leg3", width, height).setTextureOffset(0, 16).setRotationPoint(-3.0, 12.0, -5.0).addBox(-2.0, 0.0, -2.0, 4, 12, 4);
        this.leg4 = new ModelRenderer("leg4", width, height).setTextureOffset(0, 16).setRotationPoint(3.0, 12.0, -5.0).addBox(-2.0, 0.0, -2.0, 4, 12, 4);

        this.furHead = new ModelRenderer("furHead", width, height)
            .setTextureOffset(0, 0)
            .setRotationPoint(0.0, 6.0, -8.0)
            .addBox(-3.0, -4.0, -4.0, 6, 6, 6, 0.6);

        this.furBody = new ModelRenderer("furBody", width, height)
            .setTextureOffset(28, 8)
            .setRotationPoint(0.0, 5.0, 2.0)
            .addBox(-4.0, -10.0, -7.0, 8, 16, 6, 1.75);

        this.furLeg1 = new ModelRenderer("furLeg1", width, height).setTextureOffset(0, 16).setRotationPoint(-3.0, 12.0, 7.0).addBox(-2.0, 0.0, -2.0, 4, 6, 4, 0.5);
        this.furLeg2 = new ModelRenderer("furLeg2", width, height).setTextureOffset(0, 16).setRotationPoint(3.0, 12.0, 7.0).addBox(-2.0, 0.0, -2.0, 4, 6, 4, 0.5);
        this.furLeg3 = new ModelRenderer("furLeg3", width, height).setTextureOffset(0, 16).setRotationPoint(-3.0, 12.0, -5.0).addBox(-2.0, 0.0, -2.0, 4, 6, 4, 0.5);
        this.furLeg4 = new ModelRenderer("furLeg4", width, height).setTextureOffset(0, 16).setRotationPoint(3.0, 12.0, -5.0).addBox(-2.0, 0.0, -2.0, 4, 6, 4, 0.5);
    }

    // Standard render (renders the base skin)
    render(stack, limbSwing, limbSwingStrength, timeAlive, yaw, pitch, partialTicks) {
        this.setRotationAngles(limbSwing, limbSwingStrength, yaw, pitch);

        this.head.render();
        this.body.render();
        this.leg1.render();
        this.leg2.render();
        this.leg3.render();
        this.leg4.render();
    }

    // Separate method to render the wool overlay
    renderFur() {
        this.furHead.render();
        this.furBody.render();
        this.furLeg1.render();
        this.furLeg2.render();
        this.furLeg3.render();
        this.furLeg4.render();
    }

    setRotationAngles(limbSwing, limbSwingStrength, yaw, pitch) {
        const rotateY = yaw / 57.295776;
        const rotateX = pitch / 57.295776;

        this.head.rotateAngleY = this.furHead.rotateAngleY = rotateY;
        this.head.rotateAngleX = this.furHead.rotateAngleX = rotateX;
        this.body.rotateAngleX = this.furBody.rotateAngleX = 1.5707964;

        const legX1 = Math.cos(limbSwing * 0.6662) * 1.4 * limbSwingStrength;
        const legX2 = Math.cos(limbSwing * 0.6662 + Math.PI) * 1.4 * limbSwingStrength;

        this.leg1.rotateAngleX = this.furLeg1.rotateAngleX = legX1;
        this.leg2.rotateAngleX = this.furLeg2.rotateAngleX = legX2;
        this.leg3.rotateAngleX = this.furLeg3.rotateAngleX = legX2;
        this.leg4.rotateAngleX = this.furLeg4.rotateAngleX = legX1;
    }
}