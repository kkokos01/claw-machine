// Syncs cannon-es physics bodies to Three.js meshes
export function syncPhysicsToVisual(syncList) {
  for (const { body, mesh } of syncList) {
    if (body.sleepState === 2 && mesh.userData.synced) continue; // sleeping & already synced
    mesh.position.copy(body.position);
    mesh.quaternion.copy(body.quaternion);
    mesh.userData.synced = body.sleepState === 2;
  }
}
