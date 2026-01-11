import ModelPlayer from '../../model/model/ModelPlayer.js'
import EntityRenderer from '../EntityRenderer.js'
import Block from '../../../world/block/Block.js'
import * as THREE from '../../../../../../../../libraries/three.module.js'
import { ToolRegistry } from '../../../world/tool/ToolRegistry.js'
import { getSkinUrl } from '../../../AuthLib.js'
import MathHelper from '../../../../util/MathHelper.js'

const loader = new THREE.ObjectLoader()

export default class PlayerRenderer extends EntityRenderer {
    constructor(worldRenderer) {
        super(new ModelPlayer())

        this.worldRenderer = worldRenderer

        this.textureLoader = new THREE.TextureLoader()
        this.skinCache = new Map()
        this.loadingSkins = new Map()
        this.defaultTexture = worldRenderer.minecraft.getThreeTexture('char.png');
        this.defaultTexture.magFilter = THREE.NearestFilter
        this.defaultTexture.minFilter = THREE.NearestFilter
        
        this.skinCache.set('default', this.defaultTexture)

        this.handModel = null
        this.firstPersonGroup = new THREE.Object3D()
        this.worldRenderer.overlay.add(this.firstPersonGroup)

        this.models = {}
        ToolRegistry.create()
        Object.entries(ToolRegistry.tools).forEach(([id, tool]) => {
            loader.load(tool.url, model => {
                this.models[id] = model
            })
        })
    }
    
    getOrCreateSkin(username) {
        if (!username) {
            return this.defaultTexture;
        }
        if (this.skinCache.has(username)) {
            return this.skinCache.get(username);
        }
        if (!this.loadingSkins.has(username)) {
            this.loadPlayerSkin(username);
        }
        return this.defaultTexture;
    }

    async loadPlayerSkin(username) {
        if (this.loadingSkins.has(username)) {
            return this.loadingSkins.get(username);
        }

        const skinUrl = getSkinUrl(username);
        
        const loadPromise = new Promise((resolve, reject) => {
            this.textureLoader.load(
                skinUrl,
                (texture) => {
                    texture.magFilter = THREE.NearestFilter;
                    texture.minFilter = THREE.NearestFilter;
                    this.skinCache.set(username, texture);
                    resolve(texture);
                },
                undefined,
                (error) => {
                    console.warn(`Couldn't load ${username}'s skin, using char.png`);
                    this.skinCache.set(username, this.defaultTexture);
                    resolve(this.defaultTexture);
                }
            );
        });

        this.loadingSkins.set(username, loadPromise);
        
        try {
            await loadPromise;
        } catch (e) {
            //
        } finally {
            this.loadingSkins.delete(username);
        }
        
        return this.skinCache.get(username);
    }

    rebuild(entity) {
        let isSelf = entity === this.worldRenderer.minecraft.player
        let firstPerson = this.worldRenderer.minecraft.settings.thirdPersonView === 0
        let itemId = firstPerson && isSelf ? this.worldRenderer.itemToRender : entity.inventory.getItemInSelectedSlot()
        let hasItem = itemId !== 0
        
        //console.log('Username:', entity.username || 'no username');
        entity.rebuildTimes++;
        const currentTexture = this.getOrCreateSkin(entity.username || 'default');

        if (firstPerson && hasItem && isSelf) {
            super.rebuild(entity)
            this.firstPersonGroup.clear()
            let itemGroup = new THREE.Object3D()
            this.firstPersonGroup.add(itemGroup)
            let block = Block.getById(itemId)
            if (block) {
                if (block?.tool) {
                    if (itemId === -1) {
                        let mesh = new THREE.Mesh()
                        mesh.add(this.models.IRON_PICKAXE)
                        mesh.scale.set(16, 16, 16)
                        mesh.rotation.z = Math.PI / 2
                        mesh.rotation.y = Math.PI / 2 + 1
                        itemGroup.add(mesh)
                        mesh.geometry.center()
                    }
                } else {
                    this.worldRenderer.blockRenderer.renderBlockInFirstPerson(itemGroup, block, entity.getEntityBrightness())
                }
                let mesh = itemGroup.children[0]
                if (mesh) {
                    mesh.material = mesh.material.clone()
                    mesh.material.depthTest = false
                }
            }
        } else {
            this.tessellator.bindTexture(currentTexture)
            
            super.rebuild(entity)
            if (hasItem) {
                let block = Block.getById(itemId)
                let group = this.model.rightArm.bone
                this.worldRenderer.blockRenderer.renderBlockInHandThirdPerson(group, block, entity.getEntityBrightness())
            }
            this.firstPersonGroup.clear()
            this.handModel = this.model.rightArm.clone()
            this.firstPersonGroup.add(this.handModel.bone)
            let mesh = this.handModel.bone.children[0]
            if (mesh) {
                mesh.material = mesh.material.clone()
                mesh.material.depthTest = false
            }
        }
    }

    render(entity, partialTicks) {
        let swingProgress = entity.swingProgress - entity.prevSwingProgress
        if (swingProgress < 0.0) {
            swingProgress++
        }
        this.model.swingProgress = entity.prevSwingProgress + swingProgress * partialTicks
        this.model.hasItemInHand = entity.inventory.getItemInSelectedSlot() !== 0
        this.model.isSneaking = entity.isSneaking()

        // Check if the flash is active
        const isHurt = entity.hurtTime > 0;

        // TODO find a better way
        if (entity !== this.worldRenderer.minecraft.player) {
            this.firstPersonGroup.visible = false
        }

        if (entity.rebuildTimes <= 4 && this.skinCache.has(entity.username)) {
            this.rebuild(entity);
        }

        this.prepareModel(entity);

        let rotationBody = this.interpolateRotation(entity.prevRenderYawOffset, entity.renderYawOffset, partialTicks);
        let rotationHead = this.interpolateRotation(entity.prevRotationYawHead, entity.rotationYawHead, partialTicks);

        let limbSwingStrength = entity.prevLimbSwingStrength + (entity.limbSwingStrength - entity.prevLimbSwingStrength) * partialTicks;
        let limbSwing = entity.limbSwingProgress - entity.limbSwingStrength * (1.0 - partialTicks);

        let yaw = rotationHead - rotationBody;
        let pitch = entity.prevRotationPitch + (entity.rotationPitch - entity.prevRotationPitch) * partialTicks;

        // Interpolate entity position
        let interpolatedX = entity.prevX + (entity.x - entity.prevX) * partialTicks;
        let interpolatedY = entity.prevY + (entity.y - entity.prevY) * partialTicks;
        let interpolatedZ = entity.prevZ + (entity.z - entity.prevZ) * partialTicks;

        // Translate using interpolated position
        this.group.position.setX(interpolatedX);
        this.group.position.setY(interpolatedY + 1.4);
        this.group.position.setZ(interpolatedZ);

        // Actual size of the entity
        let scale = 7.0 / 120.0;
        this.group.scale.set(-scale, -scale, scale);

        // Rotate entity model
        this.group.rotation.y = MathHelper.toRadians(-rotationBody + 180);

        // Render entity model
        let timeAlive = entity.ticksExisted + partialTicks;
        let stack = entity.renderer.group;
        this.model.render(
            stack, 
            limbSwing, 
            limbSwingStrength, 
            timeAlive, 
            yaw, 
            pitch, 
            partialTicks, 
            isHurt
        );
    }

    refreshSkin(username) {
        if (!username) return;

        if (this.skinCache.has(username)) {
            const texture = this.skinCache.get(username);
            if (texture !== this.defaultTexture) {
                texture.dispose();
            }
            this.skinCache.delete(username);
            console.log(`Cache invalidated for ${username}`);
        }

        if (this.loadingSkins.has(username)) {
            this.loadingSkins.delete(username);
            console.log(`Active loading promise cleared for ${username}`);
        }

        entity.rebuildTimes = 0;
    }

    updateFirstPerson(player) {
        // Make sure the model is created
        this.prepareModel(player)

        // Make the group visible
        this.firstPersonGroup.visible = true
    }

    renderRightHand(player, partialTicks) {
        this.updateFirstPerson(player)

        // Set transform of renderer
        this.model.swingProgress = 0
        this.model.hasItemInHand = false
        this.model.isSneaking = false
        this.model.setRotationAngles(player, 0, 0, 0, 0, 0, 0)
        this.handModel.copyTransformOf(this.model.rightArm)

        // Render hand model
        this.handModel.render()
    }

    fillMeta(entity, meta) {
        super.fillMeta(entity, meta)

        let firstPerson = this.worldRenderer.minecraft.settings.thirdPersonView === 0

        meta.firstPerson = firstPerson
        meta.itemInHand = firstPerson ? this.worldRenderer.itemToRender : entity.inventory.getItemInSelectedSlot()
    }
}