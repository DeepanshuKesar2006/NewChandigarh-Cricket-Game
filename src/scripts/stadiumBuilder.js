/* Original procedural New Chandigarh-inspired stadium environment. */
var StadiumBuilder = pc.createScript('stadiumBuilder');

StadiumBuilder.attributes.add('showImportedBlockout', { type: 'boolean', default: false });

StadiumBuilder.prototype.initialize = function () {
    try {
        this.buildMaterials();
        this.groups = {};
        this.buildGround();
        this.buildPitch();
        this.buildBoundary();
        this.buildBowl();
        this.buildCrowd();
        this.buildPavilion();
        this.buildFloodlights();
        this.buildTeamAreas();
        this.commitMeshes();
        this.configureCameras();
        var imported = this.app.root.findByName('StadiumMesh');
        if (imported) imported.enabled = this.showImportedBlockout;
        var actors = this.app.root.findByName('CricketActors');
        var staticWickets = this.app.root.findByName('Wickets');
        if (actors && staticWickets) staticWickets.enabled = false;
        console.info('[StadiumBuilder] Stadium geometry ready');
    } catch (error) {
        console.error('[StadiumBuilder] Could not build stadium geometry:', error);
    }
};

StadiumBuilder.prototype.buildMaterials = function () {
    var make = function (name, color, metalness, gloss, emissive) {
        var material = new pc.StandardMaterial();
        material.name = name;
        material.diffuse = new pc.Color(color[0], color[1], color[2]);
        material.ambient = new pc.Color(color[0] * 0.55, color[1] * 0.55, color[2] * 0.55);
        material.metalness = metalness || 0;
        material.shininess = gloss || 12;
        material.emissive = emissive ? new pc.Color(emissive[0], emissive[1], emissive[2]) : new pc.Color(0, 0, 0);
        material.cull = pc.CULLFACE_NONE;
        material.update();
        return material;
    };
    this.materials = {
        grass: make('Outfield grass', [0.10, 0.34, 0.12]),
        grassAlt: make('Mown grass bands', [0.15, 0.43, 0.16]),
        pitch: make('Prepared cricket pitch', [0.56, 0.36, 0.20]),
        line: make('Crease and boundary paint', [0.94, 0.92, 0.78]),
        boundary: make('Boundary rope', [0.96, 0.91, 0.72]),
        wicket: make('Wicket timber', [0.82, 0.70, 0.46]),
        seatBlue: make('Lower and upper blue seating', [0.035, 0.13, 0.38]),
        seatRed: make('Alternating red seating blocks', [0.55, 0.055, 0.045]),
        concrete: make('Warm stadium concrete', [0.43, 0.47, 0.48]),
        facade: make('Pavilion facade', [0.69, 0.72, 0.70]),
        glass: make('Pavilion glazing', [0.045, 0.19, 0.24], 0.25, 40),
        roof: make('Roof canopy', [0.12, 0.16, 0.20], 0.18, 28),
        metal: make('Floodlight steel', [0.12, 0.14, 0.15], 0.3, 22),
        lamp: make('Floodlight panels', [0.92, 0.88, 0.68], 0, 18, [0.18, 0.16, 0.10])
    };
    this.materials.crowdBlue = make('Crowd shirts - blue', [0.06, 0.28, 0.72]);
    this.materials.crowdGold = make('Crowd shirts - gold', [0.92, 0.53, 0.12]);
    this.materials.crowdLight = make('Crowd shirts - light', [0.78, 0.85, 0.81]);
};

StadiumBuilder.prototype.group = function (key) {
    if (!this.groups[key]) this.groups[key] = { positions: [], indices: [] };
    return this.groups[key];
};

StadiumBuilder.prototype.quad = function (key, a, b, c, d) {
    var g = this.group(key);
    var n = g.positions.length / 3;
    g.positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    g.indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
};

StadiumBuilder.prototype.box = function (key, x, y, z, sx, sy, sz) {
    var x0 = x - sx / 2, x1 = x + sx / 2;
    var y0 = y - sy / 2, y1 = y + sy / 2;
    var z0 = z - sz / 2, z1 = z + sz / 2;
    this.quad(key, [x0,y1,z0], [x0,y1,z1], [x1,y1,z1], [x1,y1,z0]);
    this.quad(key, [x0,y0,z1], [x0,y0,z0], [x1,y0,z0], [x1,y0,z1]);
    this.quad(key, [x0,y0,z0], [x0,y1,z0], [x1,y1,z0], [x1,y0,z0]);
    this.quad(key, [x1,y0,z1], [x1,y1,z1], [x0,y1,z1], [x0,y0,z1]);
    this.quad(key, [x0,y0,z1], [x0,y1,z1], [x0,y1,z0], [x0,y0,z0]);
    this.quad(key, [x1,y0,z1], [x1,y0,z0], [x1,y1,z0], [x1,y1,z1]);
};

StadiumBuilder.prototype.ellipsePoint = function (angle, rx, rz, y) {
    return [Math.cos(angle) * rx, y, Math.sin(angle) * rz];
};

StadiumBuilder.prototype.buildGround = function () {
    var segments = 96;
    for (var i = 0; i < segments; i++) {
        var a0 = (i / segments) * Math.PI * 2;
        var a1 = ((i + 1) / segments) * Math.PI * 2;
        var key = (i % 12 < 6) ? 'grass' : 'grassAlt';
        this.quad(key, [0,0.16,0], this.ellipsePoint(a1, 128, 108, 0.16), this.ellipsePoint(a0, 128, 108, 0.16), [0,0.16,0]);
    }
};

StadiumBuilder.prototype.buildPitch = function () {
    this.box('pitch', 0, 0.27, 0, 3.05, 0.16, 20.12);
    // Central worn strip gives the prepared wicket a visible tonal variation.
    this.box('pitch', 0, 0.36, 0, 2.4, 0.025, 16.8);
    for (var end = -1; end <= 1; end += 2) {
        var z = end * 8.2;
        this.box('line', 0, 0.39, z, 3.8, 0.035, 0.16);
        this.box('line', -1.9, 0.39, z + end * 1.1, 0.13, 0.035, 2.2);
        this.box('line', 1.9, 0.39, z + end * 1.1, 0.13, 0.035, 2.2);
        var wicketZ = end * 10.0;
        for (var stump = -1; stump <= 1; stump++) {
            this.box('wicket', stump * 0.19, 0.92, wicketZ, 0.075, 1.05, 0.075);
        }
        this.box('wicket', -0.095, 1.47, wicketZ, 0.22, 0.07, 0.07);
        this.box('wicket', 0.095, 1.47, wicketZ, 0.22, 0.07, 0.07);
    }
};

StadiumBuilder.prototype.buildBoundary = function () {
    var count = 192;
    var radius = 0.38;
    for (var i = 0; i < count; i++) {
        var a0 = i / count * Math.PI * 2;
        var a1 = (i + 1) / count * Math.PI * 2;
        var p0 = this.ellipsePoint(a0, 130, 110, 0.55);
        var p1 = this.ellipsePoint(a1, 130, 110, 0.55);
        var ox0 = Math.cos(a0), oz0 = Math.sin(a0), ox1 = Math.cos(a1), oz1 = Math.sin(a1);
        this.quad('boundary', [p0[0]-ox0*radius,p0[1]-radius,p0[2]-oz0*radius], [p1[0]-ox1*radius,p1[1]-radius,p1[2]-oz1*radius], [p1[0]-ox1*radius,p1[1]+radius,p1[2]-oz1*radius], [p0[0]-ox0*radius,p0[1]+radius,p0[2]-oz0*radius]);
        this.quad('boundary', [p0[0]+ox0*radius,p0[1]-radius,p0[2]+oz0*radius], [p1[0]+ox1*radius,p1[1]-radius,p1[2]+oz1*radius], [p1[0]+ox1*radius,p1[1]+radius,p1[2]+oz1*radius], [p0[0]+ox0*radius,p0[1]+radius,p0[2]+oz0*radius]);
    }
    // Concrete perimeter concourse.
    this.annulus('concrete', 176, 156, 181, 161, 0.5, 2.2, 96);
    for (var marker = 0; marker < 16; marker++) {
        var p = this.ellipsePoint(marker / 16 * Math.PI * 2, 130, 110, 1.2);
        this.box('line', p[0], p[1], p[2], 1.1, 1.6, 1.1);
    }
};

StadiumBuilder.prototype.annulus = function (key, innerX, innerZ, outerX, outerZ, y0, y1, segments) {
    for (var i = 0; i < segments; i++) {
        var a0 = i / segments * Math.PI * 2;
        var a1 = (i + 1) / segments * Math.PI * 2;
        var p0 = this.ellipsePoint(a0, innerX, innerZ, y1);
        var p1 = this.ellipsePoint(a1, innerX, innerZ, y1);
        var p2 = this.ellipsePoint(a1, outerX, outerZ, y1);
        var p3 = this.ellipsePoint(a0, outerX, outerZ, y1);
        this.quad(key, p0, p1, p2, p3);
        this.quad(key, this.ellipsePoint(a0, innerX, innerZ, y0), this.ellipsePoint(a1, innerX, innerZ, y0), p1, p0);
    }
};

StadiumBuilder.prototype.buildBowl = function () {
    var tiers = 7;
    var segments = 128;
    var innerX = 132, innerZ = 112;
    for (var tier = 0; tier < tiers; tier++) {
        var r0x = innerX + tier * 6.3, r0z = innerZ + tier * 6.3;
        var r1x = r0x + 6.3, r1z = r0z + 6.3;
        var y = 2.6 + tier * 3.05;
        var lower = Math.max(0.6, y - 1.9);
        for (var seg = 0; seg < segments; seg++) {
            var a0 = seg / segments * Math.PI * 2;
            var a1 = (seg + 1) / segments * Math.PI * 2;
            var angle = (a0 + a1) * 0.5;
            // Leave broad openings for the pavilion, screens and service entrances.
            if ((angle > 4.25 && angle < 5.17) || (angle > 1.11 && angle < 1.72)) continue;
            var colorKey = (Math.floor(angle / (Math.PI / 4)) % 2 === 0) ? 'seatBlue' : 'seatRed';
            var p0 = this.ellipsePoint(a0, r0x, r0z, y);
            var p1 = this.ellipsePoint(a1, r0x, r0z, y);
            var p2 = this.ellipsePoint(a1, r1x, r1z, y + 0.5);
            var p3 = this.ellipsePoint(a0, r1x, r1z, y + 0.5);
            this.quad(colorKey, p0, p1, p2, p3);
            this.quad('concrete', this.ellipsePoint(a0,r0x,r0z,lower), this.ellipsePoint(a1,r0x,r0z,lower), p1, p0);
        }
        // Eight radial concrete aisles break up the coloured seating blocks.
        for (var aisle = 0; aisle < 8; aisle++) {
            var a = aisle * Math.PI / 4;
            var half = 0.018;
            var innerA = this.ellipsePoint(a-half, r0x, r0z, y + 0.56);
            var innerB = this.ellipsePoint(a+half, r0x, r0z, y + 0.56);
            var outerA = this.ellipsePoint(a-half, r1x, r1z, y + 0.56);
            var outerB = this.ellipsePoint(a+half, r1x, r1z, y + 0.56);
            this.quad('concrete', innerA, innerB, outerB, outerA);
        }
    }
    // Continuous cantilever canopy over the upper seating, opened over the main pavilion.
    for (var roofSeg = 0; roofSeg < 128; roofSeg++) {
        var a0 = roofSeg / 128 * Math.PI * 2;
        var a1 = (roofSeg + 1) / 128 * Math.PI * 2;
        var mid = (a0 + a1) * 0.5;
        if (mid > 4.33 && mid < 5.1) continue;
        this.quad('roof', this.ellipsePoint(a0,169,149,31), this.ellipsePoint(a1,169,149,31), this.ellipsePoint(a1,190,170,35), this.ellipsePoint(a0,190,170,35));
    }
};

StadiumBuilder.prototype.buildCrowd = function () {
    // Batched static silhouettes keep the seating lively without hundreds of scene entities.
    var tiers = 7;
    var segments = 128;
    for (var tier = 0; tier < tiers; tier++) {
        var innerX = 132 + tier * 6.3;
        var innerZ = 112 + tier * 6.3;
        var seatY = 2.6 + tier * 3.05;
        for (var seg = 0; seg < segments; seg += 4) {
            var angle = (seg + 1.6) / segments * Math.PI * 2;
            if ((angle > 4.25 && angle < 5.17) || (angle > 1.11 && angle < 1.72)) continue;
            if (Math.abs(Math.sin(angle * 8)) < 0.11) continue; // keep the concrete aisle gaps clear
            var radiusX = innerX + 2.7;
            var radiusZ = innerZ + 2.7;
            var x = Math.cos(angle) * radiusX;
            var z = Math.sin(angle) * radiusZ;
            var y = seatY + 0.38;
            var palette = Math.abs(Math.floor(angle * 37 + tier * 13)) % 3;
            var key = palette === 0 ? 'crowdBlue' : palette === 1 ? 'crowdGold' : 'crowdLight';
            this.box(key, x, y, z, 0.76, 0.82, 0.38);
            this.box(key, x, y + 0.57, z, 0.42, 0.42, 0.42);
        }
    }
};

StadiumBuilder.prototype.buildPavilion = function () {
    // Main stand, facade, entrance portal and repeated glazing divisions.
    this.box('facade', 0, 15, -158, 92, 27, 15);
    this.box('concrete', 0, 1.4, -147, 108, 2.8, 35);
    this.box('roof', 0, 30, -157, 112, 3, 24);
    this.box('concrete', 0, 8.0, -149.8, 22, 13, 0.8);
    for (var i = -4; i <= 4; i++) {
        if (i === 0) continue;
        this.box('glass', i * 9, 17, -150.2, 6.0, 9.0, 0.55);
        this.box('concrete', i * 9, 17, -149.75, 0.5, 10.5, 0.55);
    }
    this.box('line', 0, 7.4, -149.1, 24, 0.45, 0.55);
    // Two white sightscreens behind the wicket ends.
    this.box('line', 0, 9, -119, 25, 16, 1.4);
    this.box('line', 0, 9, 119, 25, 16, 1.4);
    this.box('metal', -13, 3.1, -118.5, 1.0, 6.2, 1.0);
    this.box('metal', 13, 3.1, -118.5, 1.0, 6.2, 1.0);
    this.box('metal', -13, 3.1, 118.5, 1.0, 6.2, 1.0);
    this.box('metal', 13, 3.1, 118.5, 1.0, 6.2, 1.0);
};

StadiumBuilder.prototype.buildFloodlights = function () {
    var points = [[-116,-96],[116,-96],[-116,96],[116,96]];
    for (var i = 0; i < points.length; i++) {
        var p = points[i], x = p[0], z = p[1];
        this.box('metal', x, 31, z, 2.5, 62, 2.5);
        this.box('metal', x, 60, z, 16, 2.5, 5.5);
        for (var lamp = -2; lamp <= 2; lamp++) this.box('lamp', x + lamp * 2.5, 61.5, z, 1.8, 1.2, 0.35);
        this.box('metal', x, 4, z, 6.5, 1.0, 6.5);
        var flood = new pc.Entity('Floodlight spot ' + (i + 1));
        flood.setPosition(x, 60.5, z);
        flood.lookAt(0, 0, 0);
        flood.addComponent('light', {
            type: 'spot',
            color: new pc.Color(0.78, 0.86, 1.0),
            intensity: 2.2,
            range: 210,
            innerConeAngle: 26,
            outerConeAngle: 52,
            castShadows: false
        });
        this.app.root.addChild(flood);
    }
};

StadiumBuilder.prototype.buildTeamAreas = function () {
    for (var side = -1; side <= 1; side += 2) {
        this.box('facade', side * 91, 4.4, -45, 22, 8.8, 11);
        this.box('roof', side * 91, 9.2, -45, 25, 1.2, 14);
        for (var seat = 0; seat < 5; seat++) this.box(seat % 2 ? 'seatRed' : 'seatBlue', side * (82 + seat * 4.5), 1.6, 37, 3.8, 3.2, 18);
    }
};

StadiumBuilder.prototype.commitMeshes = function () {
    var app = this.app;
    var names = {
        grass:'Outfield', grassAlt:'MownBands', pitch:'Pitch', line:'PitchMarkings', boundary:'BoundaryRope', wicket:'Wickets',
        seatBlue:'BlueSeatingBowl', seatRed:'RedSeatingBowl', concrete:'AislesAndConcourse',
        facade:'Pavilion', glass:'PavilionGlazing', roof:'RoofCanopy', metal:'Floodlights', lamp:'FloodlightPanels',
        crowdBlue:'CrowdBlueShirts', crowdGold:'CrowdGoldShirts', crowdLight:'CrowdLightShirts'
    };
    Object.keys(this.groups).forEach(function (key) {
        var data = this.groups[key];
        if (!data.indices.length) return;
        var mesh = new pc.Mesh(app.graphicsDevice);
        mesh.setPositions(data.positions);
        mesh.setIndices(data.indices);
        mesh.setNormals(pc.calculateNormals(data.positions, data.indices));
        mesh.update(pc.PRIMITIVE_TRIANGLES);
        var instance = new pc.MeshInstance(mesh, this.materials[key]);
        instance.castShadows = key !== 'grass' && key !== 'grassAlt' && key !== 'line';
        var entity = new pc.Entity(names[key]);
        entity.addComponent('render', { meshInstances: [instance] });
        entity.tags.add('stadium');
        app.root.addChild(entity);
    }, this);
};

StadiumBuilder.prototype.configureCameras = function () {
    var overview = this.app.root.findByName('OverviewCamera');
    if (overview && overview.camera) {
        overview.setPosition(0, 185, 320);
        overview.setEulerAngles(-27, 0, 0);
        overview.camera.fov = 48;
        overview.camera.farClip = 1200;
    }
    this.ensureCamera('PitchCamera', [0, 24, 52], [-23, 180, 0], 48, false);
    this.ensureCamera('BoundaryCamera', [134, 10, 0], [-4, -90, 0], 64, false);
};

StadiumBuilder.prototype.ensureCamera = function (name, position, rotation, fov, enabled) {
    var entity = this.app.root.findByName(name);
    if (!entity) {
        entity = new pc.Entity(name);
        entity.setPosition(position[0], position[1], position[2]);
        entity.setEulerAngles(rotation[0], rotation[1], rotation[2]);
        entity.addComponent('camera', { enabled: enabled, fov: fov, nearClip: 0.1, farClip: 1000, clearColorBuffer: true, clearColor: new pc.Color(0.38, 0.62, 0.83) });
        this.app.root.addChild(entity);
    }
};
