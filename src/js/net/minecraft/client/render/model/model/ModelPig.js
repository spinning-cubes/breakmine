import ModelRenderer from "../renderer/ModelRenderer.js";
import MathHelper from "../../../../util/MathHelper.js";
import ModelBase from "../ModelBase.js";

export default class ModelPig extends ModelBase {

    /**
     * Create cubes for the pig model
     */
    constructor() {
        super();

        let width = 64;
        let height = 32;
        let var1 = 6;

        // Head: Texture at (0, 0)
        this.head = new ModelRenderer("head", width, height)
            .setTextureOffset(0, 0)
            .setRotationPoint(0.0, 18 - var1, -6.0)
            .addBox(-4.0, -4.0, -8.0, 8, 8, 8);

        // Body: Texture at (28, 8)
        this.body = new ModelRenderer("body", width, height)
            .setTextureOffset(28, 8)
            .setRotationPoint(0.0, 17 - var1, 2.0)
            .addBox(-5.0, -10.0, -7.0, 10, 16, 8);

        // Leg 1 (Back Right): Texture at (0, 16)
        this.leg1 = new ModelRenderer("leg1", width, height)
            .setTextureOffset(0, 16)
            .setRotationPoint(-3.0, 24 - var1, 7.0)
            .addBox(-2.0, 0.0, -2.0, 4, var1, 4);

        // Leg 2 (Back Left): Texture at (0, 16)
        this.leg2 = new ModelRenderer("leg2", width, height)
            .setTextureOffset(0, 16)
            .setRotationPoint(3.0, 24 - var1, 7.0)
            .addBox(-2.0, 0.0, -2.0, 4, var1, 4);

        // Leg 3 (Front Right): Texture at (0, 16)
        this.leg3 = new ModelRenderer("leg3", width, height)
            .setTextureOffset(0, 16)
            .setRotationPoint(-3.0, 24 - var1, -5.0)
            .addBox(-2.0, 0.0, -2.0, 4, var1, 4);

        // Leg 4 (Front Left): Texture at (0, 16)
        this.leg4 = new ModelRenderer("leg4", width, height)
            .setTextureOffset(0, 16)
            .setRotationPoint(3.0, 24 - var1, -5.0)
            .addBox(-2.0, 0.0, -2.0, 4, var1, 4);
    }

    rebuild(tessellator, group) {
        super.rebuild(tessellator, group);

        this.head.rebuild(tessellator, group);
        this.body.rebuild(tessellator, group);
        this.leg1.rebuild(tessellator, group);
        this.leg2.rebuild(tessellator, group);
        this.leg3.rebuild(tessellator, group);
        this.leg4.rebuild(tessellator, group);
    }

    render(stack, limbSwing, limbSwingStrength, timeAlive, yaw, pitch, partialTicks) {
        this.setRotationAngles(stack, limbSwing, limbSwingStrength, timeAlive, yaw, pitch, partialTicks);

        this.head.render();
        this.body.render();
        this.leg1.render();
        this.leg2.render();
        this.leg3.render();
        this.leg4.render();

        super.render(stack, limbSwing, limbSwingStrength, timeAlive, yaw, pitch, partialTicks);
    }

    setRotationAngles(stack, limbSwing, limbSwingStrength, timeAlive, yaw, pitch, partialTicks) {
        // Head rotation (degrees to radians)
        this.head.rotateAngleY = yaw / 57.295776;
        this.head.rotateAngleX = pitch / 57.295776;

        // Body rotation (Pigs have a horizontal body, rotated 90 degrees)
        this.body.rotateAngleX = 1.5707964;

        // Walking animation logic for the 4 legs
        this.leg1.rotateAngleX = Math.cos(limbSwing * 0.6662) * 1.4 * limbSwingStrength;
        this.leg2.rotateAngleX = Math.cos(limbSwing * 0.6662 + Math.PI) * 1.4 * limbSwingStrength;
        this.leg3.rotateAngleX = Math.cos(limbSwing * 0.6662 + Math.PI) * 1.4 * limbSwingStrength;
        this.leg4.rotateAngleX = Math.cos(limbSwing * 0.6662) * 1.4 * limbSwingStrength;
    }
}