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
        this.buildSurroundings();
        this.buildAtmosphere();
        this.commitMeshes();
        this.buildSignage();
        this.configureCameras();
        this.configureDaylight();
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
        material.ambient = new pc.Color(color[0] * 0.72, color[1] * 0.72, color[2] * 0.72);
        material.metalness = metalness || 0;
        material.shininess = gloss || 12;
        material.emissive = emissive ? new pc.Color(emissive[0], emissive[1], emissive[2]) : new pc.Color(0, 0, 0);
        material.cull = pc.CULLFACE_NONE;
        material.update();
        return material;
    };
    this.materials = {
        grass: make('Outfield grass - emerald', [0.12, 0.39, 0.13]),
        grassAlt: make('Outfield grass - sunlit mowing bands', [0.19, 0.49, 0.17]),
        pitch: make('Prepared cricket pitch - clay', [0.61, 0.39, 0.22]),
        line: make('Crease and boundary paint', [0.98, 0.96, 0.83]),
        boundary: make('Boundary rope', [0.98, 0.93, 0.76]),
        wicket: make('Wicket timber', [0.82, 0.70, 0.46]),
        seatBlue: make('Lower and upper blue seating', [0.035, 0.18, 0.48]),
        seatRed: make('Alternating red seating blocks', [0.68, 0.075, 0.055]),
        seatNavy: make('Seat back details', [0.025, 0.085, 0.19]),
        stair: make('Visible pale concrete stair aisles', [0.68, 0.72, 0.72]),
        trim: make('Stadium architectural trim', [0.91, 0.86, 0.68]),
        concrete: make('Warm stadium concrete', [0.53, 0.57, 0.58]),
        facade: make('Pavilion facade', [0.78, 0.81, 0.79]),
        glass: make('Pavilion glazing', [0.08, 0.31, 0.40], 0.25, 40),
        roof: make('Roof canopy', [0.10, 0.15, 0.20], 0.18, 28),
        metal: make('Floodlight steel', [0.12, 0.14, 0.15], 0.3, 22),
        lamp: make('Floodlight panels', [0.92, 0.88, 0.68], 0, 18, [0.18, 0.16, 0.10]),
        park: make('Outer landscaped grounds', [0.22, 0.38, 0.20]),
        road: make('Access road asphalt', [0.15, 0.19, 0.21]),
        roadMark: make('Road lane paint', [0.93, 0.87, 0.62]),
        treeTrunk: make('Landscape tree trunks', [0.31, 0.19, 0.11]),
        treeCanopy: make('Landscape tree canopy', [0.12, 0.34, 0.18]),
        cityA: make('Surrounding low-rise buildings', [0.72, 0.75, 0.72]),
        cityB: make('Surrounding civic buildings', [0.58, 0.68, 0.71]),
        cityGlass: make('Surrounding building windows', [0.12, 0.38, 0.49], 0.15, 24)
    };
    this.materials.crowdBlue = make('Crowd shirts - blue', [0.06, 0.28, 0.72]);
    this.materials.crowdGold = make('Crowd shirts - gold', [0.92, 0.53, 0.12]);
    this.materials.crowdLight = make('Crowd shirts - light', [0.78, 0.85, 0.81]);
};

StadiumBuilder.prototype.group = function (key) {
    if (!this.groups[key]) this.groups[key] = { positions: [], indices: [], uvs: [] };
    return this.groups[key];
};

StadiumBuilder.prototype.triangle = function (key, a, b, c) {
    var g = this.group(key), n = g.positions.length / 3;
    g.positions.push(a[0],a[1],a[2], b[0],b[1],b[2], c[0],c[1],c[2]);
    g.indices.push(n,n+1,n+2);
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
    for (var band = 0; band < 10; band++) {
        var innerX = 128 * band / 10, innerZ = 108 * band / 10;
        var outerX = 128 * (band + 1) / 10, outerZ = 108 * (band + 1) / 10;
        this.annulus(band % 2 ? 'grassAlt' : 'grass', Math.max(0.6, innerX), Math.max(0.6, innerZ), outerX, outerZ, 0.14, 0.18, 128);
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
        var tierX = innerX + tier * 6.3, tierZ = innerZ + tier * 6.3;
        var tierY = 2.5 + tier * 3.1;
        var rowWidth = 1.26;
        for (var row = 0; row < 5; row++) {
            var r0x = tierX + row * rowWidth, r0z = tierZ + row * rowWidth;
            var r1x = r0x + rowWidth, r1z = r0z + rowWidth;
            var y0 = tierY + row * 0.61, y1 = y0 + 0.48;
            for (var seg = 0; seg < segments; seg++) {
                var a0 = seg / segments * Math.PI * 2;
                var a1 = (seg + 1) / segments * Math.PI * 2;
                var angle = (a0 + a1) * 0.5;
                // Preserve broad entry openings and cut eight readable stair aisles through each tier.
                if ((angle > 4.25 && angle < 5.17) || (angle > 1.11 && angle < 1.72)) continue;
                var aisleAngle = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
                var aisleGap = Math.abs(Math.atan2(Math.sin(angle - aisleAngle), Math.cos(angle - aisleAngle)));
                if (aisleGap < 0.027) continue;
                var colorKey = (Math.floor(angle / (Math.PI / 4)) % 2 === 0) ? 'seatBlue' : 'seatRed';
                var inner0 = this.ellipsePoint(a0, r0x, r0z, y1);
                var inner1 = this.ellipsePoint(a1, r0x, r0z, y1);
                var outer0 = this.ellipsePoint(a0, r1x, r1z, y1);
                var outer1 = this.ellipsePoint(a1, r1x, r1z, y1);
                this.quad(colorKey, inner0, inner1, outer1, outer0); // flat, visible seat tread
                this.quad('concrete', this.ellipsePoint(a0,r0x,r0z,y0), this.ellipsePoint(a1,r0x,r0z,y0), inner1, inner0); // front riser
                this.quad('seatNavy', this.ellipsePoint(a0,r1x,r1z,y1), this.ellipsePoint(a1,r1x,r1z,y1), this.ellipsePoint(a1,r1x,r1z,y1+0.27), this.ellipsePoint(a0,r1x,r1z,y1+0.27)); // seat back
            }
        }
        // Each aisle is built as individual broad treads with a contrasting riser face.
        for (var aisle = 0; aisle < 8; aisle++) {
            var a = aisle * Math.PI / 4, half = 0.027;
            for (var step = 0; step < 5; step++) {
                var ri = tierX + step * rowWidth, rz = tierZ + step * rowWidth;
                var ro = ri + rowWidth, roz = rz + rowWidth;
                var y0 = tierY + step * 0.61, y1 = y0 + 0.48;
                var leftIn = this.ellipsePoint(a-half,ri,rz,y1), rightIn = this.ellipsePoint(a+half,ri,rz,y1);
                var rightOut = this.ellipsePoint(a+half,ro,roz,y1), leftOut = this.ellipsePoint(a-half,ro,roz,y1);
                this.quad('stair', leftIn, rightIn, rightOut, leftOut);
                this.quad('concrete', this.ellipsePoint(a-half,ri,rz,y0), this.ellipsePoint(a+half,ri,rz,y0), rightIn, leftIn);
            }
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
        var tierX = 132 + tier * 6.3, tierZ = 112 + tier * 6.3;
        var tierY = 2.5 + tier * 3.1;
        for (var row = 0; row < 5; row++) {
            var rowX = tierX + row * 1.26 + 0.62;
            var rowZ = tierZ + row * 1.26 + 0.62;
            for (var seg = 0; seg < segments; seg += 4) {
                var angle = (seg + 1.6) / segments * Math.PI * 2;
                if ((angle > 4.25 && angle < 5.17) || (angle > 1.11 && angle < 1.72)) continue;
                var aisleAngle = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
                if (Math.abs(Math.atan2(Math.sin(angle-aisleAngle), Math.cos(angle-aisleAngle))) < 0.04) continue;
                var x = Math.cos(angle) * rowX, z = Math.sin(angle) * rowZ;
                var y = tierY + row * 0.61 + 1.02;
                var palette = Math.abs(Math.floor(angle * 37 + tier * 13 + row)) % 4;
                var key = palette < 2 ? 'crowdBlue' : palette === 2 ? 'crowdGold' : 'crowdLight';
                this.box(key, x, y, z, 0.61, 0.74, 0.34);
                this.box(key, x, y + 0.5, z, 0.38, 0.38, 0.38);
            }
        }
    }
};

StadiumBuilder.prototype.buildPavilion = function () {
    // Main stand, facade, entrance portal and repeated glazing divisions.
    this.box('facade', 0, 15, -158, 92, 27, 15);
    this.box('concrete', 0, 1.4, -147, 108, 2.8, 35);
    this.box('roof', 0, 30, -157, 112, 3, 24);
    this.box('seatNavy', 0, 34.4, -148.7, 100, 8.0, 1.0);
    this.box('trim', 0, 30.2, -144.7, 113, 0.75, 1.0);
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

StadiumBuilder.prototype.buildSurroundings = function () {
    // Chandigarh-inspired green belt, access loop, parking and a distant low-rise skyline.
    this.annulus('park', 190, 172, 304, 278, -0.42, -0.2, 192);
    this.annulus('road', 204, 187, 213, 196, -0.05, 0.22, 192);
    this.annulus('roadMark', 208.5, 190.4, 209.1, 191.0, 0.23, 0.27, 192);
    this.annulus('concrete', 214, 197, 219, 202, -0.03, 0.24, 192);
    for (var tree = 0; tree < 72; tree++) {
        var angle = tree / 72 * Math.PI * 2;
        var rx = 229 + (tree % 3) * 2.2, rz = 209 + (tree % 3) * 2.2;
        var x = Math.cos(angle) * rx, z = Math.sin(angle) * rz;
        var height = 7.5 + (tree % 5) * 0.65;
        this.box('treeTrunk', x, height * 0.31, z, 0.8, height * 0.62, 0.8);
        this.cone('treeCanopy', x, height * 0.42, z, 3.7 + (tree % 3) * 0.35, height * 0.68, 8);
    }
    // Low-rise blocks form a soft skyline behind the floodlights; parking gaps are left on both sides.
    for (var block = 0; block < 44; block++) {
        var angle = block / 44 * Math.PI * 2 + 0.06;
        var rx = 270 + (block % 4) * 4.5, rz = 246 + (block % 4) * 4.5;
        var x = Math.cos(angle) * rx, z = Math.sin(angle) * rz;
        var width = 9 + (block % 3) * 2.8, depth = 8 + (block % 4) * 2.0, height = 12 + (block % 6) * 4.4;
        var yaw = -angle * 180 / Math.PI;
        this.box('cityA', x, height / 2, z, width, height, depth);
        var windowColor = block % 2 ? 'cityGlass' : 'cityB';
        this.box(windowColor, x, height * 0.62, z - depth * 0.5 - 0.12, width * 0.74, 1.2, 0.16);
    }
    // Small parking courts and painted stall dividers on the east and west approaches.
    for (var side = -1; side <= 1; side += 2) {
        this.box('road', side * 252, 0.0, 0, 50, 0.32, 82);
        for (var bay = -4; bay <= 4; bay++) this.box('roadMark', side * 252 + bay * 5.1, 0.19, 0, 0.16, 0.025, 69);
        for (var car = 0; car < 9; car++) {
            var carZ = -34 + car * 8;
            this.box(car % 2 ? 'seatBlue' : 'trim', side * (239 + (car % 2) * 8), 0.8, carZ, 2.2, 1.35, 4.0);
        }
    }
    // Low distant green ridges evoke the open Chandigarh horizon without adding external assets.
    for (var hill = 0; hill < 12; hill++) {
        var a = hill / 12 * Math.PI * 2;
        var hx = Math.cos(a) * 385, hz = Math.sin(a) * 355;
        this.hill(hx, hz, 48 + (hill % 3) * 12, 32 + (hill % 4) * 7, 26 + (hill % 5) * 5);
    }
};

StadiumBuilder.prototype.cone = function (key, x, y, z, radius, height, sides) {
    for (var i = 0; i < sides; i++) {
        var a0 = i / sides * Math.PI * 2, a1 = (i + 1) / sides * Math.PI * 2;
        this.triangle(key, [x + Math.cos(a0)*radius,y,z + Math.sin(a0)*radius], [x + Math.cos(a1)*radius,y,z + Math.sin(a1)*radius], [x,y+height,z]);
    }
};

StadiumBuilder.prototype.hill = function (x, z, rx, rz, height) {
    var sides = 9, offset = (x + z) * 0.017;
    for (var i = 0; i < sides; i++) {
        var a0 = i / sides * Math.PI * 2 + offset, a1 = (i + 1) / sides * Math.PI * 2 + offset;
        var p0 = [x + Math.cos(a0)*rx, 0, z + Math.sin(a0)*rz];
        var p1 = [x + Math.cos(a1)*rx, 0, z + Math.sin(a1)*rz];
        var p2 = [x + Math.cos(a1)*rx*0.48, height*0.58, z + Math.sin(a1)*rz*0.48];
        var p3 = [x + Math.cos(a0)*rx*0.48, height*0.58, z + Math.sin(a0)*rz*0.48];
        this.quad('park', p0, p1, p2, p3);
        this.triangle('park', p3, p2, [x + Math.cos(offset + (i+0.5)/sides*Math.PI*2)*rx*0.12,height,z + Math.sin(offset + (i+0.5)/sides*Math.PI*2)*rz*0.12]);
    }
};

StadiumBuilder.prototype.canvasTexture = function (canvas, name, repeatU) {
    var texture = new pc.Texture(this.app.graphicsDevice, { width: canvas.width, height: canvas.height, format: pc.PIXELFORMAT_RGBA8, mipmaps: true });
    texture.name = name;
    if (this.app.graphicsDevice.supportsHtmlTextures) {
        texture.setSource(canvas);
    } else {
        var pixels = texture.lock();
        pixels.set(canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data);
        texture.unlock();
    }
    texture.minFilter = pc.FILTER_LINEAR_MIPMAP_LINEAR;
    texture.magFilter = pc.FILTER_LINEAR;
    texture.addressU = repeatU ? pc.ADDRESS_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE;
    texture.addressV = pc.ADDRESS_CLAMP_TO_EDGE;
    texture.upload();
    return texture;
};

StadiumBuilder.prototype.buildAtmosphere = function () {
    var canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 512;
    var ctx = canvas.getContext('2d');
    var gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#3178bd');
    gradient.addColorStop(0.36, '#5e9fd3');
    gradient.addColorStop(0.75, '#a7cee8');
    gradient.addColorStop(1, '#d9e9f2');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Soft, hand-authored cloud wisps and a warm sun glow are generated locally.
    ctx.filter = 'blur(13px)';
    for (var cloud = 0; cloud < 15; cloud++) {
        var cx = (cloud * 173 + 79) % canvas.width, cy = 288 + (cloud % 5) * 24;
        var glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 86 + (cloud % 4) * 13);
        glow.addColorStop(0, 'rgba(255,255,255,0.35)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(cx, cy, 104, 24 + cloud % 3 * 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.filter = 'none';
    var sun = ctx.createRadialGradient(766, 104, 6, 766, 104, 92);
    sun.addColorStop(0, 'rgba(255,248,210,0.85)'); sun.addColorStop(0.14, 'rgba(255,239,189,0.42)'); sun.addColorStop(1, 'rgba(255,239,189,0)');
    ctx.fillStyle = sun; ctx.fillRect(660, 0, 212, 212);

    var texture = this.canvasTexture(canvas, 'Procedural daytime sky canvas', true);
    var sky = this.materials.sky = new pc.StandardMaterial();
    sky.name = 'Generated clear blue Chandigarh daytime sky';
    sky.diffuse = new pc.Color(1,1,1); sky.emissive = new pc.Color(1,1,1); sky.emissiveMap = texture;
    sky.useLighting = false; sky.cull = pc.CULLFACE_NONE; sky.depthWrite = false; sky.update();

    var g = this.group('sky'), radius = 920, rings = 30, segments = 128, maxAngle = Math.PI * 0.495;
    for (var ring = 0; ring <= rings; ring++) {
        var polar = maxAngle * ring / rings;
        for (var seg = 0; seg <= segments; seg++) {
            var azimuth = seg / segments * Math.PI * 2;
            g.positions.push(radius*Math.sin(polar)*Math.cos(azimuth), radius*Math.cos(polar), radius*Math.sin(polar)*Math.sin(azimuth));
            g.uvs.push(seg / segments, ring / rings);
        }
    }
    for (var row = 0; row < rings; row++) for (var col = 0; col < segments; col++) {
        var i0 = row*(segments+1)+col, i1 = i0+1, i2 = i0+segments+2, i3 = i0+segments+1;
        g.indices.push(i0,i1,i2,i0,i2,i3);
    }
};

StadiumBuilder.prototype.buildSignage = function () {
    var canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 128;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#092946'; ctx.fillRect(0,0,1024,128);
    ctx.strokeStyle = '#e3bf70'; ctx.lineWidth = 8; ctx.strokeRect(8,8,1008,112);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f3e6bc'; ctx.font = 'bold 34px system-ui'; ctx.fillText('MAHARAJA YADAVINDRA SINGH',512,43);
    ctx.fillStyle = '#d9ecf5'; ctx.font = 'bold 25px system-ui'; ctx.fillText('INTERNATIONAL CRICKET STADIUM · NEW CHANDIGARH',512,86);
    var texture = this.canvasTexture(canvas, 'Pavilion sign canvas', false);
    var material = new pc.StandardMaterial(); material.name = 'Main pavilion stadium name sign'; material.diffuse = new pc.Color(1,1,1); material.emissive = new pc.Color(1,1,1); material.emissiveMap = texture; material.useLighting = false; material.cull = pc.CULLFACE_NONE; material.update();
    var mesh = new pc.Mesh(this.app.graphicsDevice);
    var z = -148.05, y0 = 30.55, y1 = 38.25, x0 = -48, x1 = 48;
    var positions = [x0,y0,z,x1,y0,z,x1,y1,z,x0,y1,z], indices = [0,1,2,0,2,3], uvs = [0,1,1,1,1,0,0,0];
    mesh.setPositions(positions); mesh.setIndices(indices); mesh.setUvs(0,uvs); mesh.setNormals(pc.calculateNormals(positions,indices)); mesh.update(pc.PRIMITIVE_TRIANGLES);
    var sign = new pc.Entity('New Chandigarh stadium name sign');
    sign.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,material)]}); sign.tags.add('stadium'); this.app.root.addChild(sign);
};

StadiumBuilder.prototype.configureDaylight = function () {
    this.app.scene.ambientLight = new pc.Color(0.66,0.72,0.81);
    this.app.scene.exposure = 1.08;
    this.app.scene.fog.type = pc.FOG_LINEAR;
    this.app.scene.fogStart = 320; this.app.scene.fogEnd = 850;
    this.app.scene.fogColor = new pc.Color(0.70,0.82,0.91);
    var sun = this.app.root.findByName('Light');
    if (sun && sun.light) {
        sun.light.color = new pc.Color(1.0,0.95,0.87);
        sun.light.intensity = 1.8;
        sun.light.castShadows = false;
    }
    var fill = this.app.root.findByName('Pitch daylight fill');
    if (!fill) {
        fill = new pc.Entity('Pitch daylight fill');
        fill.setPosition(0, 34, 0);
        fill.lookAt(0, 0, 0);
        fill.addComponent('light', {
            type: 'spot', color: new pc.Color(0.78,0.88,1.0), intensity: 2.2, range: 92,
            innerConeAngle: 42, outerConeAngle: 76, castShadows: false
        });
        this.app.root.addChild(fill);
    }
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
        seatBlue:'BlueSeatingBowl', seatRed:'RedSeatingBowl', seatNavy:'SeatBackDetails', stair:'StairTreads', concrete:'AislesAndConcourse', trim:'StadiumTrim',
        facade:'Pavilion', glass:'PavilionGlazing', roof:'RoofCanopy', metal:'Floodlights', lamp:'FloodlightPanels',
        crowdBlue:'CrowdBlueShirts', crowdGold:'CrowdGoldShirts', crowdLight:'CrowdLightShirts',
        park:'LandscapeGroundAndRidges', road:'AccessRoads', roadMark:'RoadMarkings', treeTrunk:'LandscapeTreeTrunks', treeCanopy:'LandscapeTreeCanopy',
        cityA:'DistantCivicBuildings', cityB:'DistantCivicDetails', cityGlass:'DistantBuildingWindows', sky:'ProceduralDaytimeSky'
    };
    Object.keys(this.groups).forEach(function (key) {
        var data = this.groups[key];
        if (!data.indices.length) return;
        var mesh = new pc.Mesh(app.graphicsDevice);
        mesh.setPositions(data.positions);
        if (data.uvs && data.uvs.length) mesh.setUvs(0, data.uvs);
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
        overview.camera.clearColor = new pc.Color(0.60,0.79,0.92);
    }
    this.ensureCamera('PitchCamera', [0, 24, 52], [-23, 180, 0], 48, false);
    this.ensureCamera('BoundaryCamera', [134, 10, 0], [-4, -90, 0], 64, false);
    ['PlayerCamera','PitchCamera','BoundaryCamera'].forEach(function (name) {
        var camera = this.app.root.findByName(name);
        if (camera && camera.camera) { camera.camera.clearColor = new pc.Color(0.60,0.79,0.92); camera.camera.farClip = 1000; }
    }, this);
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
