// Model 3D low-poly dibina daripada bentuk asas (tiada aset luaran).
import * as THREE from 'three';

const matCache = new Map();
export function mat(color, opt = {}) {
    const key = color + JSON.stringify(opt);
    if (!matCache.has(key)) {
        matCache.set(key, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.55, ...opt }));
    }
    return matCache.get(key);
}

function mesh(geo, color, opt) {
    const m = new THREE.Mesh(geo, mat(color, opt));
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
}

export const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
export const cyl = (rt, rb, h, c, seg = 8, o) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, o);
export const cone = (r, h, c, seg = 8, o) => mesh(new THREE.ConeGeometry(r, h, seg), c, o);
export const sphere = (r, c, d = 1, o) => mesh(new THREE.IcosahedronGeometry(r, d), c, o);

export function at(obj, x, y, z) {
    obj.position.set(x, y, z);
    return obj;
}

export const WARNA = {
    kayu: 0xb5743a,
    kayuGelap: 0x7a4a26,
    atap: 0xd9452c,
    emas: 0xffc531,
    krim: 0xf1e4c3,
    hijau: 0x1f4d36,
    merah: 0xd9302c,
    rumput: 0x5cc243,
};

// Bumbung panjang (gable) menggunakan prisma segi tiga
export function bumbung(panjang, lebar, tinggi, warna) {
    const s = new THREE.Shape();
    s.moveTo(-lebar / 2, 0);
    s.lineTo(lebar / 2, 0);
    s.lineTo(0, tinggi);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: panjang, bevelEnabled: false });
    g.translate(0, 0, -panjang / 2);
    g.rotateY(Math.PI / 2);
    return mesh(g, warna);
}

// Rumah tradisional Melayu bertiang dengan bumbung dua tingkat
export function rumahMelayu({ w = 8, d = 6, h = 3, tiang = 1.6, dinding = WARNA.kayu, atap = WARNA.atap } = {}) {
    const g = new THREE.Group();
    for (let x = -1; x <= 1; x += 2) for (let z = -1; z <= 1; z += 2) for (const k of [0, 0.5]) {
        g.add(at(cyl(0.15, 0.18, tiang, WARNA.kayuGelap, 6), (x * w) / 2 * (1 - k) * 0.95, tiang / 2, (z * d) / 2 * 0.95));
    }
    g.add(at(box(w + 0.6, 0.25, d + 0.6, WARNA.kayuGelap), 0, tiang, 0));
    const dind = at(box(w, h, d, dinding), 0, tiang + h / 2, 0);
    g.add(dind);
    // tingkap
    for (let i = -1; i <= 1; i++) {
        g.add(at(box(1, 1.2, 0.1, WARNA.kayuGelap), (i * w) / 3, tiang + h / 2, d / 2 + 0.05));
        g.add(at(box(0.7, 0.9, 0.12, 0xffd98a, { emissive: 0x8a5a10, emissiveIntensity: 0.4 }), (i * w) / 3, tiang + h / 2, d / 2 + 0.06));
    }
    const b1 = bumbung(w + 1.4, d + 1.6, h * 0.7, atap);
    b1.position.set(0, tiang + h, 0);
    g.add(b1);
    const b2 = bumbung(w * 0.6, d * 0.8, h * 0.75, atap);
    b2.position.set(0, tiang + h + h * 0.45, 0);
    g.add(b2);
    // hiasan emas di puncak (silang gunting)
    for (const x of [-(w * 0.6) / 2, (w * 0.6) / 2]) g.add(at(cone(0.15, 0.8, WARNA.emas, 6, { metalness: 0.6 }), x, tiang + h + h * 1.2 + 0.3, 0));
    // tangga
    for (let s = 0; s < 4; s++) g.add(at(box(1.6, 0.12, 0.45, WARNA.kayuGelap), 0, (s + 1) * (tiang / 4.5), d / 2 + 1.6 - s * 0.4));
    return g;
}

export function istana() {
    const g = new THREE.Group();
    const utama = rumahMelayu({ w: 12, d: 8, h: 4, tiang: 2.4, dinding: 0xe9b36a, atap: 0xd9452c });
    g.add(utama);
    const kiri = rumahMelayu({ w: 6, d: 6, h: 3, tiang: 2.4, dinding: 0xe9b36a, atap: 0x2b8fd9 });
    kiri.position.set(-10, 0, -1);
    g.add(kiri);
    const kanan = kiri.clone();
    kanan.position.x = 10;
    g.add(kanan);
    // panji-panji kuning diraja
    for (const x of [-15, 15]) {
        g.add(at(cyl(0.08, 0.08, 9, WARNA.kayuGelap, 6), x, 4.5, 5));
        const p = box(2, 1.2, 0.05, 0xf2c230);
        p.position.set(x + 1, 8.2, 5);
        p.userData.panji = true;
        g.add(p);
    }
    return g;
}

export function pokokKelapa(tinggi = 6) {
    const g = new THREE.Group();
    let x = 0;
    for (let i = 0; i < 6; i++) {
        const s = cyl(0.18 - i * 0.015, 0.22 - i * 0.015, tinggi / 6, 0x8b6b45, 6);
        x += 0.12;
        s.position.set(x, (i + 0.5) * (tinggi / 6), 0);
        s.rotation.z = -0.08;
        g.add(s);
    }
    for (let i = 0; i < 7; i++) {
        const daun = cone(0.35, 3, 0x2f7a32, 4);
        daun.scale.z = 0.15;
        daun.position.set(x, tinggi, 0);
        daun.rotation.set(0, (i / 7) * Math.PI * 2, 1.9);
        daun.translateY(1.2);
        g.add(daun);
    }
    for (let i = 0; i < 3; i++) g.add(at(sphere(0.22, 0x5a3d1e, 0), x + Math.cos(i * 2) * 0.3, tinggi - 0.3, Math.sin(i * 2) * 0.3));
    return g;
}

export function pokok(skala = 1, warna = 0x3e7c3a) {
    const g = new THREE.Group();
    g.add(at(cyl(0.2, 0.3, 2, 0x6b4a2b, 6), 0, 1, 0));
    g.add(at(sphere(1.4, warna, 0), 0, 2.8, 0));
    g.add(at(sphere(1, warna, 0), 0.6, 3.6, 0.2));
    g.scale.setScalar(skala);
    return g;
}

export function bunga(warna) {
    const g = new THREE.Group();
    g.add(at(cyl(0.03, 0.03, 0.5, 0x2f6b2a, 4), 0, 0.25, 0));
    g.add(at(sphere(0.14, warna, 0, { emissive: warna, emissiveIntensity: 0.15 }), 0, 0.55, 0));
    return g;
}

export function tanglung(warna = 0xffb347) {
    const g = new THREE.Group();
    g.add(at(cyl(0.05, 0.05, 2.2, WARNA.kayuGelap, 5), 0, 1.1, 0));
    g.add(at(box(0.45, 0.6, 0.45, warna, { emissive: warna, emissiveIntensity: 0.9 }), 0, 2.4, 0));
    g.add(at(cone(0.38, 0.3, WARNA.atap, 4), 0, 2.85, 0));
    const l = new THREE.PointLight(warna, 6, 9, 1.6);
    l.position.set(0, 2.4, 0);
    g.add(l);
    return g;
}

export function obor() {
    const g = new THREE.Group();
    g.add(at(cyl(0.06, 0.08, 1.6, WARNA.kayuGelap, 5), 0, 0.8, 0));
    const api = cone(0.18, 0.5, 0xff8a1c, 6, { emissive: 0xff6a00, emissiveIntensity: 1.5 });
    api.position.y = 1.85;
    g.add(api);
    const l = new THREE.PointLight(0xff8a2a, 10, 12, 1.5);
    l.position.y = 2;
    l.userData.kelip = true;
    g.add(l);
    return g;
}

export function batu(r = 1, warna = 0x6f6a63) {
    const m = sphere(r, warna, 0);
    m.scale.set(1, 0.7 + Math.random() * 0.5, 1 + Math.random() * 0.3);
    m.rotation.set(Math.random(), Math.random(), Math.random());
    return m;
}

// Peti khazanah: lid boleh dibuka (berpaksi di belakang)
export function peti(warna = WARNA.kayu, skala = 1) {
    const g = new THREE.Group();
    g.add(at(box(1.4, 0.8, 0.9, warna), 0, 0.4, 0));
    for (const x of [-0.55, 0.55]) g.add(at(box(0.1, 0.82, 0.92, WARNA.emas, { metalness: 0.7, roughness: 0.3 }), x, 0.4, 0));
    const lid = new THREE.Group();
    lid.position.set(0, 0.8, -0.45);
    const tutup = at(box(1.4, 0.35, 0.9, warna), 0, 0.17, 0.45);
    lid.add(tutup);
    lid.add(at(box(0.25, 0.3, 0.1, WARNA.emas, { metalness: 0.7, roughness: 0.3 }), 0, 0.05, 0.92));
    g.add(lid);
    const cahaya = new THREE.PointLight(0xffd36b, 0, 6, 1.5);
    cahaya.position.set(0, 1.2, 0);
    g.add(cahaya);
    g.scale.setScalar(skala);
    return { group: g, lid, cahaya };
}

export const WARNA_PERMATA = [0xe0115f, 0x1fbf6b, 0x2463eb, 0xf5b301, 0xf4f1ea, 0x8e44ad, 0xb9f2ff];

export function permata(i) {
    const c = WARNA_PERMATA[i % 7];
    const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.35, 0),
        new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6, metalness: 0.3, roughness: 0.15, flatShading: true }),
    );
    m.scale.y = 1.4;
    return m;
}

// Muka gaya blok: mata dan senyuman
function muka(g, y, z) {
    g.add(at(box(0.09, 0.14, 0.02, 0x111111), -0.13, y + 0.05, z));
    g.add(at(box(0.09, 0.14, 0.02, 0x111111), 0.13, y + 0.05, z));
    g.add(at(box(0.05, 0.05, 0.021, 0xffffff), -0.11, y + 0.09, z));
    g.add(at(box(0.05, 0.05, 0.021, 0xffffff), 0.15, y + 0.09, z));
    g.add(at(box(0.26, 0.05, 0.02, 0x5a1a1a), 0, y - 0.13, z));
    g.add(at(box(0.05, 0.05, 0.02, 0x5a1a1a), -0.15, y - 0.1, z));
    g.add(at(box(0.05, 0.05, 0.02, 0x5a1a1a), 0.15, y - 0.1, z));
}

// Empat watak pengembara (ikut potret dalam public/images/watak)
export const WATAK = {
    adi: { nama: 'Adi', jenis: 'Pahlawan', ket: 'Ceria dan berani', baju: 0x8a1f35, hiasan: 0xe0b04a, seluar: 0x6b4a2b, tutup: 'tengkolok', warnaTutup: 0x7a1830 },
    iskandar: { nama: 'Iskandar', jenis: 'Pahlawan', ket: 'Tenang dan bijak', baju: 0x3f6b3a, hiasan: 0xe0b04a, seluar: 0x3a3330, tutup: 'tengkolok', warnaTutup: 0x355e32 },
    aisyah: { nama: 'Aisyah', jenis: 'Srikandi', ket: 'Teliti, membawa kompas', baju: 0x8a1f35, hiasan: 0xe0b04a, seluar: 0x8a1f35, tutup: 'tudung', warnaTutup: 0xf1e2c8, kain: true },
    melati: { nama: 'Melati', jenis: 'Srikandi', ket: 'Kreatif, membawa peta', baju: 0xd97a8a, hiasan: 0xf0c060, seluar: 0xd97a8a, tutup: 'rambut', warnaTutup: 0x5a3220, kain: true },
};
// simpanan lama (pahlawan/srikandi) dipetakan kepada watak baharu
export const idWatak = (j) => (WATAK[j] ? j : j === 'srikandi' ? 'aisyah' : 'adi');

// Watak pemain gaya blok: baju berhias, beg galas, but kulit
export function watak(id = 'adi') {
    const w = WATAK[idWatak(id)];
    const g = new THREE.Group();
    const kulit = 0xf2c28b;
    const kulitBut = 0x6b3f22;
    const bahagian = {};

    const kaki = (x) => {
        const p = new THREE.Group();
        p.position.set(x, 0.9, 0);
        if (!w.kain) p.add(at(box(0.38, 0.6, 0.4, w.seluar), 0, -0.3, 0));
        p.add(at(box(0.4, 0.34, 0.44, kulitBut), 0, -0.72, 0.02)); // but
        p.add(at(box(0.41, 0.05, 0.45, 0xd9b48a), 0, -0.56, 0.02)); // tali but
        return p;
    };
    bahagian.kakiKiri = kaki(-0.2);
    bahagian.kakiKanan = kaki(0.2);
    g.add(bahagian.kakiKiri, bahagian.kakiKanan);

    // badan + hiasan songket
    g.add(at(box(0.8, 0.85, 0.42, w.baju), 0, 1.33, 0));
    g.add(at(box(0.82, 0.08, 0.44, w.hiasan), 0, 0.95, 0));
    g.add(at(box(0.1, 0.8, 0.43, w.hiasan), 0.08, 1.33, 0.005));
    g.add(at(box(0.84, 0.1, 0.46, 0x6b3f22), 0, 1.12, 0)); // tali pinggang
    g.add(at(box(0.14, 0.12, 0.47, 0xe0b04a), 0, 1.12, 0.005)); // kepala tali pinggang
    g.add(at(box(0.12, 0.9, 0.44, 0x6b3f22), -0.12, 1.38, 0.01).rotateZ(0.6)); // tali beg silang
    if (w.kain) {
        g.add(at(box(0.92, 0.75, 0.52, w.baju), 0, 0.55, 0)); // kain labuh
        g.add(at(box(0.93, 0.08, 0.53, w.hiasan), 0, 0.22, 0));
    } else {
        g.add(at(box(0.84, 0.25, 0.44, w.baju), 0, 0.85, 0)); // hujung baju
        g.add(at(box(0.86, 0.06, 0.45, w.hiasan), 0, 0.74, 0));
    }

    // beg galas dan tikar gulung
    g.add(at(box(0.62, 0.7, 0.3, 0x7a5030), 0, 1.35, -0.36));
    g.add(at(box(0.5, 0.2, 0.06, 0x5e3a20), 0, 1.25, -0.52));
    const gulung = cyl(0.14, 0.14, 0.7, 0xc9a06a, 8);
    gulung.rotation.z = Math.PI / 2;
    gulung.position.set(0, 1.78, -0.36);
    g.add(gulung);

    const tangan = (x) => {
        const p = new THREE.Group();
        p.position.set(x, 1.72, 0);
        p.add(at(box(0.36, 0.6, 0.38, w.baju), 0, -0.25, 0));
        p.add(at(box(0.38, 0.08, 0.4, w.hiasan), 0, -0.5, 0));
        p.add(at(box(0.34, 0.26, 0.36, 0x4a2e1c), 0, -0.68, 0)); // sarung tangan
        return p;
    };
    bahagian.tanganKiri = tangan(-0.59);
    bahagian.tanganKanan = tangan(0.59);
    g.add(bahagian.tanganKiri, bahagian.tanganKanan);

    // kepala kiub
    g.add(at(box(0.66, 0.62, 0.62, kulit), 0, 2.08, 0));
    muka(g, 2.08, 0.32);

    if (w.tutup === 'tengkolok') {
        g.add(at(box(0.72, 0.1, 0.68, 0x1c1410), 0, 2.36, 0)); // rambut
        g.add(at(box(0.72, 0.22, 0.68, w.warnaTutup), 0, 2.5, 0));
        g.add(at(box(0.74, 0.05, 0.7, w.hiasan), 0, 2.43, 0));
        const lipat = box(0.46, 0.3, 0.5, w.warnaTutup);
        lipat.position.set(0.1, 2.68, 0);
        lipat.rotation.z = -0.35;
        g.add(lipat);
        g.add(at(box(0.48, 0.04, 0.52, w.hiasan), 0.12, 2.6, 0).rotateZ(-0.35));
    } else if (w.tutup === 'tudung') {
        const t = w.warnaTutup;
        g.add(at(box(0.74, 0.2, 0.7, t), 0, 2.45, -0.02));
        g.add(at(box(0.1, 0.66, 0.7, t), -0.37, 2.06, -0.02));
        g.add(at(box(0.1, 0.66, 0.7, t), 0.37, 2.06, -0.02));
        g.add(at(box(0.74, 0.7, 0.1, t), 0, 2.06, -0.36));
        g.add(at(box(0.92, 0.3, 0.52, t), 0, 1.68, 0.02));
        g.add(at(box(0.6, 0.06, 0.02, 0xe8a0b0), 0, 2.33, 0.33)); // anak tudung
    } else {
        // rambut panjang berombak + bunga
        const r = w.warnaTutup;
        g.add(at(box(0.74, 0.18, 0.7, r), 0, 2.44, -0.02));
        g.add(at(box(0.12, 0.8, 0.66, r), -0.38, 1.98, -0.04));
        g.add(at(box(0.12, 0.8, 0.66, r), 0.38, 1.98, -0.04));
        g.add(at(box(0.76, 1.1, 0.14, r), 0, 1.86, -0.36));
        g.add(at(box(0.24, 0.06, 0.04, r), -0.2, 2.33, 0.32)); // jambul
        const bunga = new THREE.Group();
        for (let i = 0; i < 5; i++) {
            const k = box(0.1, 0.1, 0.04, 0xff7aa8);
            k.position.set(Math.cos((i / 5) * Math.PI * 2) * 0.08, Math.sin((i / 5) * Math.PI * 2) * 0.08, 0);
            bunga.add(k);
        }
        bunga.add(box(0.07, 0.07, 0.05, 0xffd84a));
        bunga.position.set(0.3, 2.38, 0.28);
        g.add(bunga);
    }
    g.userData.bahagian = bahagian;
    return g;
}

// Penjaga khazanah: gaya sama dengan 4 watak (kaki berbut, baju bersulam emas, tali pinggang,
// samping, sarung tangan, tengkolok), ditambah janggut putih dan tongkat permata
export function penjaga() {
    const g = new THREE.Group();
    const kulit = 0xe8b07c;
    const baju = 0x24365e; // biru diraja
    const emas = 0xe0b04a;
    const putih = 0xf4f1ea;

    // kaki: seluar krim + but kulit
    for (const x of [-0.2, 0.2]) {
        g.add(at(box(0.38, 0.6, 0.4, 0xe9dcc0), x, 0.6, 0));
        g.add(at(box(0.4, 0.34, 0.44, 0x6b3f22), x, 0.18, 0.02));
        g.add(at(box(0.41, 0.05, 0.45, 0xd9b48a), x, 0.34, 0.02));
    }

    // badan: baju Melayu labuh bersulam
    g.add(at(box(0.8, 0.85, 0.42, baju), 0, 1.33, 0));
    g.add(at(box(0.1, 0.8, 0.43, emas), 0.08, 1.33, 0.005));
    g.add(at(box(0.84, 0.3, 0.46, 0x8a1f35), 0, 0.98, 0)); // samping songket
    g.add(at(box(0.85, 0.05, 0.47, emas), 0, 1.06, 0));
    g.add(at(box(0.85, 0.05, 0.47, emas), 0, 0.88, 0));
    g.add(at(box(0.84, 0.1, 0.46, 0x6b3f22), 0, 1.15, 0)); // tali pinggang
    g.add(at(box(0.14, 0.12, 0.47, emas), 0, 1.15, 0.005));
    g.add(at(box(0.86, 0.12, 0.45, baju), 0, 0.76, 0)); // hujung baju
    g.add(at(box(0.87, 0.05, 0.46, emas), 0, 0.7, 0));
    // selempang emas
    g.add(at(box(0.12, 0.95, 0.44, emas), -0.1, 1.38, 0.01).rotateZ(-0.6));

    // tangan bersarung; tangan kanan memegang tongkat
    for (const x of [-0.59, 0.59]) {
        g.add(at(box(0.36, 0.6, 0.38, baju), x, 1.47, 0));
        g.add(at(box(0.38, 0.08, 0.4, emas), x, 1.22, 0));
        g.add(at(box(0.34, 0.26, 0.36, 0x4a2e1c), x, 1.04, 0));
    }
    g.add(at(box(0.12, 2.7, 0.12, 0x7a4a26), 0.85, 1.35, 0.18)); // tongkat
    g.add(at(box(0.2, 0.12, 0.2, emas), 0.85, 2.72, 0.18));
    g.add(at(box(0.28, 0.32, 0.28, 0x5fe0ff, { emissive: 0x2aa0ff, emissiveIntensity: 1 }), 0.85, 2.95, 0.18));

    // kepala: rambut putih di sisi, kening, misai dan janggut
    g.add(at(box(0.66, 0.62, 0.62, kulit), 0, 2.08, 0));
    muka(g, 2.08, 0.32);
    g.add(at(box(0.7, 0.3, 0.64, putih), 0, 2.02, -0.04).translateZ(-0.02)); // rambut belakang
    g.add(at(box(0.08, 0.36, 0.6, putih), -0.35, 2.06, -0.02));
    g.add(at(box(0.08, 0.36, 0.6, putih), 0.35, 2.06, -0.02));
    g.add(at(box(0.16, 0.05, 0.02, putih), -0.13, 2.24, 0.325)); // kening
    g.add(at(box(0.16, 0.05, 0.02, putih), 0.13, 2.24, 0.325));
    g.add(at(box(0.36, 0.07, 0.03, putih), 0, 1.97, 0.33)); // misai
    g.add(at(box(0.5, 0.42, 0.14, putih), 0, 1.72, 0.3)); // janggut
    g.add(at(box(0.3, 0.16, 0.12, putih), 0, 1.47, 0.3));

    // tengkolok diraja: marun bersulam emas
    g.add(at(box(0.72, 0.24, 0.68, 0x8a1f35), 0, 2.5, 0));
    g.add(at(box(0.74, 0.05, 0.7, emas), 0, 2.42, 0));
    g.add(at(box(0.74, 0.05, 0.7, emas), 0, 2.58, 0));
    const lipat = box(0.48, 0.32, 0.52, emas);
    lipat.position.set(0.1, 2.72, 0);
    lipat.rotation.z = -0.35;
    g.add(lipat);
    g.add(at(box(0.12, 0.12, 0.05, 0xe0115f, { emissive: 0x7a0a30, emissiveIntensity: 0.6 }), 0, 2.5, 0.35)); // permata dahi
    return g;
}


export function rak(lebar = 3) {
    const g = new THREE.Group();
    g.add(at(box(lebar, 3, 0.6, WARNA.kayuGelap), 0, 1.5, 0));
    const warna = [0x8e1f2a, 0x1f4d36, 0x2b4a8a, 0xc9a24a, 0x6b2f6b];
    for (let tingkat = 0; tingkat < 4; tingkat++) {
        let x = -lebar / 2 + 0.2;
        while (x < lebar / 2 - 0.25) {
            const t = 0.45 + Math.random() * 0.2;
            const w = 0.1 + Math.random() * 0.1;
            g.add(at(box(w, t, 0.4, warna[Math.floor(Math.random() * warna.length)]), x + w / 2, 0.35 + tingkat * 0.72 + t / 2, 0.15));
            x += w + 0.02;
        }
    }
    return g;
}

export function tiang(tinggi = 5, warna = WARNA.merah) {
    const g = new THREE.Group();
    g.add(at(cyl(0.35, 0.4, tinggi, warna, 8), 0, tinggi / 2, 0));
    g.add(at(cyl(0.5, 0.5, 0.3, WARNA.emas, 8, { metalness: 0.6 }), 0, 0.15, 0));
    g.add(at(cyl(0.5, 0.5, 0.3, WARNA.emas, 8, { metalness: 0.6 }), 0, tinggi - 0.15, 0));
    return g;
}
