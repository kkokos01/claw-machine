import * as CANNON from 'cannon-es';
import { MATERIALS } from '../constants.js';

export const prizeMaterial = new CANNON.Material('prize');
export const platformMaterial = new CANNON.Material('platform');
export const wallMaterial = new CANNON.Material('wall');

export function setupContactMaterials(world) {
  world.addContactMaterial(new CANNON.ContactMaterial(
    prizeMaterial, prizeMaterial, MATERIALS.prizePrize
  ));
  world.addContactMaterial(new CANNON.ContactMaterial(
    prizeMaterial, platformMaterial, MATERIALS.prizePlatform
  ));
  world.addContactMaterial(new CANNON.ContactMaterial(
    prizeMaterial, wallMaterial, MATERIALS.prizeWall
  ));
}
