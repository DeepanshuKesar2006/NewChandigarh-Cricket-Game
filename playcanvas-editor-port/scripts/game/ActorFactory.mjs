import * as pc from 'playcanvas';

export function createMaterial(name, color, metalness = 0, shininess = 12) {
    const material = new pc.StandardMaterial();
    material.name = name;
    material.diffuse = new pc.Color(color[0], color[1], color[2]);
    material.ambient = new pc.Color(color[0] * 0.72, color[1] * 0.72, color[2] * 0.72);
    material.metalness = metalness;
    material.shininess = shininess;
    material.useMetalness = metalness > 0;
    material.update();
    return material;
}

export function addPrimitive(parent, name, type, position, scale, material) {
    const entity = new pc.Entity(name);
    entity.addComponent('render', { type, material });
    entity.setLocalPosition(position[0], position[1], position[2]);
    entity.setLocalScale(scale[0], scale[1], scale[2]);
    parent.addChild(entity);
    return entity;
}

export function createCricketActor(parent, name, position, uniform, pants = [0.82, 0.84, 0.82], role = 'fielder') {
    const root = new pc.Entity(name);
    root.setPosition(position[0], position[1], position[2]);
    root.tags.add('cricket-player');
    parent.addChild(root);

    const shirt = createMaterial(`${name} shirt`, uniform);
    const trousers = createMaterial(`${name} trousers`, pants);
    const skin = createMaterial(`${name} skin`, [0.66, 0.40, 0.25]);
    const shoe = createMaterial(`${name} shoes`, [0.08, 0.09, 0.10]);
    const helmet = createMaterial(`${name} helmet shell`, [0.045, 0.095, 0.15], 0.08, 24);
    const protective = createMaterial(`${name} cricket protection`, [0.91, 0.91, 0.86]);
    addPrimitive(root, 'Torso', 'capsule', [0, 1.1, 0], [0.72, 0.95, 0.40], shirt);
    addPrimitive(root, 'Head', 'sphere', [0, 1.92, 0], [0.43, 0.46, 0.43], skin);
    const leftLeg = addPrimitive(root, 'Left leg', 'capsule', [-0.19, 0.42, 0], [0.22, 0.76, 0.25], trousers);
    const rightLeg = addPrimitive(root, 'Right leg', 'capsule', [0.19, 0.42, 0], [0.22, 0.76, 0.25], trousers);
    addPrimitive(root, 'Left shoe', 'box', [-0.2, 0.09, 0.08], [0.32, 0.16, 0.48], shoe);
    addPrimitive(root, 'Right shoe', 'box', [0.2, 0.09, 0.08], [0.32, 0.16, 0.48], shoe);
    const leftArm = addPrimitive(root, 'Left arm', 'capsule', [-0.48, 1.12, 0], [0.20, 0.72, 0.22], shirt);
    const rightArm = addPrimitive(root, 'Right arm', 'capsule', [0.48, 1.12, 0], [0.20, 0.72, 0.22], shirt);
    leftArm.setLocalEulerAngles(0, 0, -18);
    rightArm.setLocalEulerAngles(0, 0, 18);
    root.runParts = { leftArm, rightArm, leftLeg, rightLeg };

    if (role === 'batter') {
        addPrimitive(root, 'Helmet shell', 'sphere', [0, 2.12, -0.01], [0.50, 0.36, 0.48], helmet);
        addPrimitive(root, 'Helmet brim', 'box', [0, 1.77, 0.27], [0.48, 0.08, 0.42], helmet);
        const grille = createMaterial('Helmet grille steel', [0.28, 0.32, 0.34], 0.72, 58);
        addPrimitive(root, 'Helmet grille crossbar', 'box', [0, 1.63, 0.45], [0.52, 0.055, 0.055], grille);
        addPrimitive(root, 'Helmet grille left bar', 'box', [-0.19, 1.61, 0.45], [0.055, 0.28, 0.055], grille);
        addPrimitive(root, 'Helmet grille right bar', 'box', [0.19, 1.61, 0.45], [0.055, 0.28, 0.055], grille);
        addPrimitive(root, 'Left batting pad', 'box', [-0.19, 0.45, 0.16], [0.27, 0.62, 0.20], protective);
        addPrimitive(root, 'Right batting pad', 'box', [0.19, 0.45, 0.16], [0.27, 0.62, 0.20], protective);
        addPrimitive(root, 'Batting glove', 'sphere', [0.55, 1.1, 0.12], [0.19, 0.19, 0.19], protective);
        addPrimitive(root, 'Batting glove other hand', 'sphere', [-0.55, 1.1, 0.12], [0.19, 0.19, 0.19], protective);
        addPrimitive(root, 'Batting shirt number strip', 'box', [0, 1.12, 0.215], [0.42, 0.18, 0.025], createMaterial('Jersey number panel', [0.95, 0.89, 0.65]));
        const batMaterial = createMaterial('Cricket bat willow', [0.70, 0.53, 0.28]);
        const gripMaterial = createMaterial('Bat grip', [0.10, 0.14, 0.19]);
        const bat = new pc.Entity('Batter bat');
        bat.setLocalPosition(0.53, 0.98, 0.18);
        root.addChild(bat);
        addPrimitive(bat, 'Bat blade', 'box', [0, -0.42, 0], [0.28, 0.88, 0.09], batMaterial);
        addPrimitive(bat, 'Bat handle', 'cylinder', [0, 0.20, 0], [0.09, 0.48, 0.09], gripMaterial);
        root.bat = bat;
    }
    if (role === 'bowler') {
        const ballMat = createMaterial('Bowler hand cricket ball', [0.58, 0.035, 0.045], 0.02, 38);
        addPrimitive(root, 'Bowler ball', 'sphere', [0.57, 1.1, 0.16], [0.16, 0.16, 0.16], ballMat);
    }
    if (role === 'keeper') {
        addPrimitive(root, 'Keeper left mitt', 'box', [-0.57, 1.18, 0.15], [0.27, 0.25, 0.20], protective);
        addPrimitive(root, 'Keeper right mitt', 'box', [0.57, 1.18, 0.15], [0.27, 0.25, 0.20], protective);
    }
    if (role === 'umpire') {
        addPrimitive(root, 'Umpire sun hat', 'cylinder', [0, 2.27, 0], [0.56, 0.11, 0.56], createMaterial('Umpire hat', [0.15, 0.18, 0.16]));
        addPrimitive(root, 'Umpire hat crown', 'cylinder', [0, 2.37, 0], [0.34, 0.16, 0.34], createMaterial('Umpire hat crown', [0.15, 0.18, 0.16]));
    }
    return root;
}
