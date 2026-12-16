import * as THREE from 'three';
import * as B from './builders.js';

const { at, box, cyl, cone, sphere, WARNA } = B;
const SEMPADAN = 24;

// Sprite watak (gambar depan/sisi/belakang dari helaian watak)
const pemuatImej = new THREE.ImageLoader();

// Muat tekstur dengan cubaan semula: sambungan yang terputus (rangkaian lemah)
// tidak lagi meninggalkan latar hitam atau watak yang hilang.
function muatTekstur(url, cubaan = 4) {
    const t = new THREE.Texture();
    const cuba = (baki) => pemuatImej.load(
        url,
        (img) => { t.image = img; t.needsUpdate = true; },
        undefined,
        () => baki > 0 && setTimeout(() => cuba(baki - 1), 700 * (cubaan - baki + 1)),
    );
    cuba(cubaan);
    return t;
}
const cacheSprite = {};
function teksturWatak(id) {
    if (!cacheSprite[id]) {
        const muat = (url) => {
            const t = muatTekstur(url);
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 8;
            return t;
        };
        cacheSprite[id] = {
            // pandangan statik beresolusi tinggi (berdiri)
            ...Object.fromEntries(['depan', 'sisi', 'belakang'].map((v) => [v, muat(`/images/watak/sprite/${id}-${v}.webp`)])),
            // pose animasi daripada lembaran watak (skala piksel yang sama antara pose)
            ...Object.fromEntries(['idle', 'walk', 'run', 'jump'].map((v) => [v, muat(`/images/watak/pose/${id}-${v}.webp`)])),
        };
    }
    return cacheSprite[id];
}

// Bayang lembut di kaki (gradien bulat)
let teksBayang = null;
function teksturBayang() {
    if (!teksBayang) {
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const x = c.getContext('2d');
        const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, 'rgba(0,0,0,0.75)');
        gr.addColorStop(0.45, 'rgba(0,0,0,0.4)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = gr;
        x.fillRect(0, 0, 128, 128);
        teksBayang = new THREE.CanvasTexture(c);
    }
    return teksBayang;
}

// Bahan sprite watak: ikut cahaya lokasi, kaki lebih gelap (oklusi), dan
// langkah kaki/ayunan tangan untuk pandangan belakang (ubah koordinat tekstur)
function bahanWatak(map) {
    const m = new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide });
    m.userData.u = { uLangkah: { value: 0 }, uBelakang: { value: 0 } };
    m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, m.userData.u);
        sh.fragmentShader = sh.fragmentShader
            .replace('void main() {', 'uniform float uLangkah;\nuniform float uBelakang;\nvoid main() {')
            .replace('#include <map_fragment>', `
                vec2 uvW = vMapUv;
                if (uBelakang > 0.5) {
                    // kaki kiri/kanan naik bergilir (paras pinggul ~0.47)
                    float kiri = step(uvW.x, 0.5);
                    float angkatK = max(0.0, (kiri > 0.5 ? uLangkah : -uLangkah)) * 0.06;
                    uvW.y -= angkatK * smoothstep(0.47, 0.30, vMapUv.y);
                    // tangan (lajur tepi) berayun bertentangan dengan kaki
                    float tepi = smoothstep(0.26, 0.36, abs(vMapUv.x - 0.5));
                    float angkatT = max(0.0, (kiri > 0.5 ? -uLangkah : uLangkah)) * 0.035;
                    uvW.y -= angkatT * tepi * smoothstep(0.72, 0.55, vMapUv.y) * step(0.42, vMapUv.y);
                }
                vec4 sampledDiffuseColor = texture2D(map, uvW);
                diffuseColor *= sampledDiffuseColor;
                // oklusi lembut di kaki supaya watak "berpijak" pada tanah
                diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 0.2, vMapUv.y));
            `);
    };
    return m;
}

// Latar dan lantai setiap lokasi (gambar dari pereka)
const LATAR_LOKASI = {
    balai: { lantai: 'tanah' },
    perpustakaan: { lantai: 'batu' },
    taman: { lantai: 'tanah' },
    gua: { lantai: 'batu', warnaLantai: 0x9a90b4 },
    sungai: { lantai: 'tanah' },
    menara: { lantai: 'tanah' },
    singgahsana: { lantai: 'batu' },
};
const cacheTeks = {};
function teksturImej(nama) {
    if (!cacheTeks[nama]) {
        const t = muatTekstur(`/images/lokasi/${nama}.jpg`);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
        cacheTeks[nama] = t;
    }
    return cacheTeks[nama];
}

// Peranti tanpa WebGL (pecutan grafik dimatikan, PC lama): pelukis kosong supaya logik permainan terus
// berjalan. main.js memaparkan lokasi sebagai gambar dengan butang peti (mod 2D).
function pelukis(canvas) {
    for (const antialias of [true, false]) {
        try {
            return new THREE.WebGLRenderer({ canvas, antialias, alpha: true });
        } catch (e) {
            console.warn('WebGL tidak tersedia:', e.message);
        }
    }
    return {
        tiada: true,
        domElement: canvas,
        shadowMap: {},
        setPixelRatio() {},
        setSize() {},
        render() {},
        setAnimationLoop(fn) {
            const ulang = () => { fn(); requestAnimationFrame(ulang); };
            requestAnimationFrame(ulang);
        },
    };
}

export class World {
    constructor(canvas) {
        this.renderer = pelukis(canvas);
        this.tanpa3D = !!this.renderer.tiada;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFShadowMap;
        this.renderer.toneMapping = THREE.NoToneMapping;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
        this.clock = new THREE.Clock();
        this.mode = 'orbit';
        this.input = { x: 0, y: 0, lari: false, lompat: false };
        this.kunci = {};
        this.yaw = 0;
        this.animasi = [];
        this.obstacles = [];
        this.pemain = null;
        this.petiObj = null;
        this.petiBonus = [];
        this.dekatPeti = false;
        this.sasaranDekat = null;
        this.onDekatPeti = () => {};
        this.onBonus = () => {};
        this.onInteraksi = () => {};
        this.onTiadaInteraksi = () => {};
        this.onLompat = () => {};
        this.aktif = true;

        this._kawalan();
        this._saiz();
        window.addEventListener('resize', () => this._saiz());
        this.renderer.setAnimationLoop(() => this._loop());
    }

    _saiz() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
    }

    _kawalan() {
        const kekunci = (e, nilai) => {
            if (e.target.closest && e.target.closest('input, textarea')) return;
            const k = e.key.toLowerCase();
            this.kunci[k] = nilai;
            if (nilai && this.mode === 'explore') {
                if (k === ' ') { this.input.lompat = true; e.preventDefault(); }
                if (k === 'e' || k === 'enter') this._cubaInteraksi();
            }
        };
        window.addEventListener('keydown', (e) => kekunci(e, true));
        window.addEventListener('keyup', (e) => kekunci(e, false));

        // seret tetikus / jari pada kanvas untuk memusing kamera
        let seret = null;
        const el = this.renderer.domElement;
        el.addEventListener('pointerdown', (e) => (seret = e.clientX));
        window.addEventListener('pointerup', () => (seret = null));
        window.addEventListener('pointermove', (e) => {
            if (seret === null || this.mode !== 'explore') return;
            this.yaw -= (e.clientX - seret) * 0.006;
            seret = e.clientX;
        });
    }

    // Semua peti yang belum dibuka: peti misi + peti bonus
    _petiTerbuka() {
        const s = [];
        if (this.petiObj && !this.petiObj.terbuka) s.push({ jenis: 'utama', pos: this.petiObj.group.position });
        this.petiBonus.forEach((b, k) => !b.terbuka && s.push({ jenis: 'bonus', k, pos: b.peti.group.position }));
        return s;
    }

    _cubaInteraksi() {
        if (!this.petiObj || !this.pemain || this.mode !== 'explore') return;
        const t = this.sasaranDekat;
        if (t?.jenis === 'utama') return this.onInteraksi();
        if (t?.jenis === 'bonus') return this.onBonus(t.k);
        const a = this.pemain.obj.position;
        const sisa = this._petiTerbuka();
        if (!sisa.length) return this.onTiadaInteraksi({ terbuka: true });
        const jarak = Math.min(...sisa.map((p) => Math.hypot(a.x - p.pos.x, a.z - p.pos.z)));
        this.onTiadaInteraksi({ jarak: Math.round(jarak) });
    }

    interaksi() {
        this._cubaInteraksi();
    }

    // ---------- pengurusan babak ----------
    kosongkan() {
        this.scene.traverse((o) => {
            if (o.geometry && !o.geometry.userData?.kongsi) o.geometry.dispose();
        });
        this.scene.clear();
        this.obstacles = [];
        this.animasi = [];
        this.pemain = null;
        this.petiObj = null;
        this.petiBonus = [];
        this.dekatPeti = false;
        this.sasaranDekat = null;
        this.permukaan = [];
        this.air = null;
        this.panji = null;
        this.latarObj = null;
        this.perahu = null;
        this.tandaPeti = null;
        this.penjagaObj = null;
        this.pratontonObj = null;
    }

    // Mod latar: kanvas lutsinar supaya gambar latar (CSS) kelihatan; hanya watak/penjaga dilukis
    modLatar() {
        this.kosongkan();
        this.scene.background = null;
        this.scene.fog = null;
        this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a5a, 1.8));
        const sun = new THREE.DirectionalLight(0xfff0d0, 2.2);
        sun.position.set(3, 6, 8);
        this.scene.add(sun);
        this.mode = 'latar';
        this.lokasiSemasa = 'latar';
        this.camera.position.set(0, 1.9, 6.5);
        this._lihat = new THREE.Vector3(0, 1.4, 0);
        this.camera.lookAt(this._lihat);
    }

    // Pratonton watak di hadapan istana (skrin pilih watak)
    pratonton(jenis) {
        if (this.pratontonObj) this.scene.remove(this.pratontonObj);
        this.pratontonObj = B.watak(jenis);
        this.pratontonObj.position.set(-1.5, 0, 0);
        this.pratontonObj.rotation.y = 0.35;
        this.scene.add(this.pratontonObj);
    }

    _asas({ langit = 0x7ec8ff, kabus = [40, 140], tanah = WARNA.rumput, ambien = 0.9, matahari = 2.4, jejari = 60 } = {}) {
        this.scene.background = new THREE.Color(langit);
        this.scene.fog = new THREE.Fog(langit, kabus[0], kabus[1]);
        this.scene.add(new THREE.HemisphereLight(0xfff4dc, 0x3a5a2a, ambien));
        this.cahaya = { ambien, matahari, langit };
        const sun = new THREE.DirectionalLight(0xfff0d0, matahari);
        sun.position.set(20, 30, 15);
        sun.castShadow = true;
        sun.shadow.mapSize.set(2048, 2048);
        Object.assign(sun.shadow.camera, { left: -35, right: 35, top: 35, bottom: -35, far: 100 });
        this.scene.add(sun);
        const t = new THREE.Mesh(new THREE.CircleGeometry(jejari, 48), B.mat(tanah));
        t.rotation.x = -Math.PI / 2;
        t.receiveShadow = true;
        this.scene.add(t);
        this.tanahObj = t;
        return sun;
    }

    // Silinder latar mengelilingi lokasi + tekstur lantai
    _latarLokasi(slug) {
        const c = LATAR_LOKASI[slug];
        if (!c) return;
        const J = 55; // jejari silinder (di luar sempadan pemain dan pokok pinggir)
        const T = 40; // tinggi silinder
        const peta = teksturImej(slug).clone();
        if (peta.image) peta.needsUpdate = true; // belum dimuat: sumber dikongsi dikemas kini apabila imej tiba
        // bilangan salinan bercermin (genap, supaya tiada sambungan) ikut nisbah gambar
        const nisbah = slug === 'singgahsana' ? 4.06 : 2.55;
        const n = Math.max(2, Math.round((2 * Math.PI * J) / (nisbah * T) / 2) * 2);
        peta.repeat.set(n, 1);
        peta.offset.x = (((0.5 - 0.5 * n) % 2) + 2) % 2; // salinan pertama tepat di hadapan kamera
        const geo = new THREE.CylinderGeometry(J, J, T, 96, 1, true);
        geo.scale(-1, 1, 1); // dilihat dari dalam: elak imej terbalik kiri-kanan
        const latar = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: peta, side: THREE.DoubleSide, fog: false }));
        latar.visible = false; // langit biasa dahulu; gambar dipaparkan apabila siap dimuat (bukan latar hitam)
        this.latarObj = latar;
        latar.position.y = T / 2 - 8; // ufuk gambar kira-kira paras mata
        this.scene.add(latar);
        this.scene.fog = null;
        // lantai bertekstur
        if (this.tanahObj) {
            const lantai = teksturImej(c.lantai).clone();
            if (lantai.image) lantai.needsUpdate = true;
            lantai.repeat.set(36, 36);
            // bahan baharu (B.mat dikongsi ikut warna; jangan ubah yang dikongsi)
            this.tanahObj.material = new THREE.MeshStandardMaterial({ map: lantai, color: c.warnaLantai ?? 0xffffff, roughness: 0.95 });
        }
    }

    halang(x, z, r) {
        this.obstacles.push({ x, z, r });
    }

    tambah(obj, x, z, r = 0, y = 0) {
        obj.position.set(x, y, z);
        this.scene.add(obj);
        if (r) this.halang(x, z, r);
        return obj;
    }

    // Lingkaran pokok di pinggir untuk menandakan sempadan
    _pagarPokok(jenis = 'kelapa', bil = 26) {
        for (let i = 0; i < bil; i++) {
            const a = (i / bil) * Math.PI * 2;
            const r = SEMPADAN + 3 + Math.random() * 5;
            const p = jenis === 'kelapa' ? B.pokokKelapa(5 + Math.random() * 3) : B.pokok(0.9 + Math.random() * 0.6, jenis);
            p.rotation.y = Math.random() * 6;
            this.tambah(p, Math.cos(a) * r, Math.sin(a) * r);
        }
    }

    binaIstana() {
        this.kosongkan();
        this._asas({ langit: 0x7ec8ff, kabus: [70, 200], jejari: 150 });
        this.scene.background = new THREE.Color(0x7ec8ff);
        const ist = B.istana();
        this.tambah(ist, 0, -12);
        this.panji = [];
        ist.traverse((o) => o.userData.panji && this.panji.push(o));
        // laluan batu ke istana
        for (let i = 0; i < 12; i++) this.tambah(box(3, 0.08, 1.6, 0xcbb38a), 0, 6 - i * 1.8, 0, 0.04);
        for (const x of [-3, 3]) for (let i = 0; i < 4; i++) this.tambah(B.tanglung(), x, 4 - i * 4);
        for (let i = 0; i < 18; i++) {
            const a = (i / 18) * Math.PI * 2;
            const r = 30 + Math.random() * 12;
            this.tambah(B.pokokKelapa(6 + Math.random() * 3), Math.cos(a) * r, Math.sin(a) * r - 10);
        }
        // laut di kejauhan
        const laut = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), B.mat(0x2fa8e8, { roughness: 0.3, metalness: 0.1 }));
        laut.rotation.x = -Math.PI / 2;
        laut.position.set(0, -0.2, 200);
        this.scene.add(laut);
        this.penjagaObj = null;
    }

    letakPenjaga() {
        this.penjagaObj = B.penjaga();
        this.tambah(this.penjagaObj, 0, 0);
    }

    orbit() {
        this.mode = 'orbit';
    }

    kameraKe(pos, sasaran, tempoh = 1.6) {
        this.mode = 'cutscene';
        const mula = this.camera.position.clone();
        const sasaranMula = this._lihat ? this._lihat.clone() : new THREE.Vector3(0, 3, -12);
        const p = new THREE.Vector3(...pos);
        const s = new THREE.Vector3(...sasaran);
        return new Promise((selesai) => {
            this.animasi.push({
                t: 0,
                kemas: (a, dt) => {
                    a.t += dt / tempoh;
                    const k = Math.min(1, a.t);
                    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
                    this.camera.position.lerpVectors(mula, p, e);
                    this._lihat = sasaranMula.clone().lerp(s, e);
                    this.camera.lookAt(this._lihat);
                    if (k >= 1) { selesai(); return true; }
                },
            });
        });
    }

    // ---------- lokasi misi ----------
    binaLokasi(slug, i) {
        this.kosongkan();
        const r = this.lokasi[slug].call(this);
        this._latarLokasi(slug);
        this._kesanPermukaan();
        this.lokasiSemasa = slug;
        // peti misi
        const p = B.peti(r.warnaPeti ?? WARNA.kayu);
        p.terbuka = false;
        p.group.rotation.y = r.petiRot ?? 0;
        this.tambah(p.group, r.peti[0], r.peti[1], 1.1, this.tinggiTanah(r.peti[0], r.peti[1]));
        this.petiObj = p;
        // cahaya panduan di atas peti
        const tanda = new THREE.Mesh(new THREE.OctahedronGeometry(0.25), new THREE.MeshBasicMaterial({ color: 0xffe08a }));
        tanda.position.set(r.peti[0], p.group.position.y + 2.4, r.peti[1]);
        this.scene.add(tanda);
        this.tandaPeti = tanda;
        this.indeksMisi = i;
        this._letakPetiBonus(r);
        return r;
    }

    // Permukaan boleh dipijak: kotak rata dan rendah (lantai balai, karpet, jambatan, anak tangga).
    // Dikesan automatik supaya kaki watak dan peti tidak tenggelam di dalamnya.
    _kesanPermukaan() {
        this.permukaan = [];
        const kotak = new THREE.Box3();
        const saiz = new THREE.Vector3();
        this.scene.updateMatrixWorld(true);
        this.scene.traverse((o) => {
            if (!o.isMesh || o.geometry?.type !== 'BoxGeometry' || o === this.pemain?.obj) return;
            kotak.setFromObject(o);
            kotak.getSize(saiz);
            const rata = saiz.y < 0.6 && saiz.x > 0.9 && saiz.z > 0.9;
            if (rata && kotak.max.y > 0.02 && kotak.max.y < 0.9 && kotak.min.y > -0.5) {
                this.permukaan.push({ x0: kotak.min.x, x1: kotak.max.x, z0: kotak.min.z, z1: kotak.max.z, h: kotak.max.y });
            }
        });
    }

    // Ketinggian permukaan tertinggi di (x, z); 0 = tanah
    tinggiTanah(x, z, tepi = 0.15) {
        let h = 0;
        for (const p of this.permukaan || []) {
            if (x >= p.x0 - tepi && x <= p.x1 + tepi && z >= p.z0 - tepi && z <= p.z1 + tepi && p.h > h) h = p.h;
        }
        return h;
    }

    // Dua peti bonus syiling: cari tempat lapang jauh dari titik mula dan peti misi
    _letakPetiBonus(r) {
        const calon = [];
        for (const jejari of [15, 12, 18, 9]) for (let k = 0; k < 16; k++) {
            const a = (k / 16) * Math.PI * 2 + jejari + (this.indeksMisi ?? 0) * 1.7; // berbeza ikut misi
            calon.push([Math.cos(a) * jejari, Math.sin(a) * jejari]);
        }
        const lapang = ([x, z], dipilih) =>
            this.obstacles.every((o) => Math.hypot(x - o.x, z - o.z) > o.r + 1.8) &&
            Math.hypot(x - r.spawn[0], z - r.spawn[1]) > 7 &&
            Math.hypot(x - r.peti[0], z - r.peti[1]) > 7 &&
            dipilih.every(([px, pz]) => Math.hypot(x - px, z - pz) > 16);
        const dipilih = [];
        for (const c of calon) {
            if (dipilih.length === 2) break;
            if (lapang(c, dipilih)) dipilih.push(c);
        }
        this.petiBonus = dipilih.map(([x, z]) => {
            const peti = B.peti(0x2f7fd0, 0.85); // peti biru: bonus
            peti.group.rotation.y = Math.atan2(r.spawn[0] - x, r.spawn[1] - z);
            peti.cahaya.intensity = 3;
            peti.cahaya.color.set(0x7fd8ff);
            this.tambah(peti.group, x, z, 1, this.tinggiTanah(x, z));
            const tanda = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), new THREE.MeshBasicMaterial({ color: 0x7fe8ff }));
            tanda.position.set(x, peti.group.position.y + 2.1, z);
            this.scene.add(tanda);
            return { peti, tanda, terbuka: false };
        });
    }

    // Tandakan peti bonus yang sudah dibuka (dari simpanan)
    bonusSudahDibuka(k) {
        const b = this.petiBonus[k];
        if (!b) return;
        b.terbuka = true;
        b.peti.lid.rotation.x = -1.9;
        b.peti.cahaya.intensity = 0;
        b.tanda.visible = false;
    }

    // Animasi buka peti bonus: syiling emas naik
    bukaBonus(k) {
        const b = this.petiBonus[k];
        if (!b || b.terbuka) return;
        b.terbuka = true;
        b.tanda.visible = false;
        this.sasaranDekat = null;
        this.dekatPeti = false;
        this.onDekatPeti(false);
        const syiling = cyl(0.4, 0.4, 0.08, 0xffc531, 20, { metalness: 0.6, roughness: 0.25, emissive: 0x7a5a00, emissiveIntensity: 0.4 });
        syiling.rotation.x = Math.PI / 2;
        const pos = b.peti.group.position;
        syiling.position.set(pos.x, 1, pos.z);
        this.scene.add(syiling);
        this.animasi.push({
            t: 0,
            kemas: (a, dt) => {
                a.t += dt;
                b.peti.lid.rotation.x = -Math.min(1.9, a.t * 3);
                b.peti.cahaya.intensity = Math.max(0, 3 - a.t * 2);
                syiling.position.y = 1 + Math.min(2, a.t * 2);
                syiling.rotation.z += dt * 8;
                if (a.t > 1.2) syiling.scale.multiplyScalar(0.88);
                if (a.t > 1.8) { this.scene.remove(syiling); return true; }
            },
        });
    }

    lokasi = {
        balai() {
            this._asas({ langit: 0x7ec8ff, tanah: 0x5cc243 });
            const lantai = box(16, 0.3, 12, 0xb88a5a);
            this.tambah(lantai, 0, -4, 0, 0.15);
            for (let x = -6; x <= 6; x += 4) for (const z of [-9.5, 1.5]) this.tambah(B.tiang(5), x, z, 0.5);
            const atap = B.bumbung(17, 13, 3, WARNA.atap);
            atap.position.set(0, 5, -4);
            this.scene.add(atap);
            this.tambah(box(4, 0.05, 10, WARNA.merah), 0, -4, 0, 0.32);
            for (let i = 0; i < 6; i++) this.tambah(B.tanglung(0xffc35a), (i % 2 ? 9 : -9), -12 + i * 4);
            this._pagarPokok('kelapa');
            return { spawn: [0, 14], peti: [0, -8] };
        },
        perpustakaan() {
            this._asas({ langit: 0x4a3426, kabus: [18, 50], tanah: 0x9a6a3a, ambien: 0.8, matahari: 1 });
            for (let i = -4; i <= 4; i++) {
                const r1 = B.rak(3);
                this.tambah(r1, i * 3.2, -16, 0);
                this.halang(i * 3.2, -16, 1.6);
            }
            for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
                const rk = B.rak(3);
                rk.rotation.y = (s * Math.PI) / 2;
                this.tambah(rk, s * 14, -8 + k * 6, 1.8);
            }
            for (const [x, z] of [[-5, -2], [5, -2], [-5, 6], [5, 6]]) {
                this.tambah(box(3, 0.15, 1.6, WARNA.kayu), x, z, 1.8, 1);
                this.tambah(box(0.15, 1, 0.15, WARNA.kayuGelap), x - 1.3, z, 0, 0.5);
                this.tambah(box(0.15, 1, 0.15, WARNA.kayuGelap), x + 1.3, z, 0, 0.5);
                this.tambah(B.obor(), x + 1, z);
            }
            this.tambah(box(3, 0.05, 30, WARNA.merah), 0, 0, 0, 0.03);
            return { spawn: [0, 14], peti: [0, -11] };
        },
        taman() {
            this._asas({ langit: 0x8fd4ff, tanah: 0x66cc4a });
            const kolam = new THREE.Mesh(new THREE.CircleGeometry(5, 32), B.mat(0x3e8fb8, { roughness: 0.2 }));
            kolam.rotation.x = -Math.PI / 2;
            kolam.position.set(-7, 0.03, -2);
            this.scene.add(kolam);
            this.halang(-7, -2, 5);
            const wakaf = B.rumahMelayu({ w: 4, d: 4, h: 0.1, tiang: 2.2 });
            this.tambah(wakaf, 8, -6, 3);
            const warna = [0xff6b9a, 0xffd23f, 0xff8c42, 0xc77dff, 0xffffff];
            for (let i = 0; i < 90; i++) {
                const x = (Math.random() - 0.5) * 44;
                const z = (Math.random() - 0.5) * 44;
                if (Math.hypot(x, z - 14) < 5 || Math.hypot(x + 7, z + 2) < 5.5 || Math.hypot(x - 2, z + 12) < 3) continue;
                this.tambah(B.bunga(warna[i % warna.length]), x, z);
            }
            for (let i = 0; i < 8; i++) {
                const p = B.pokok(1 + Math.random() * 0.4, 0x4f9a3f);
                this.tambah(p, -18 + i * 5, -18 + (i % 2) * 3, 1);
            }
            for (let i = -3; i <= 3; i++) this.tambah(box(2, 1.2, 0.8, 0x2f6e2a), i * 2.2 + 2, -15, 1);
            this._pagarPokok(0x3e7c3a);
            return { spawn: [0, 14], peti: [2, -12] };
        },
        gua() {
            this._asas({ langit: 0x1a1430, kabus: [10, 40], tanah: 0x5a5068, ambien: 0.45, matahari: 0.35 });
            for (let i = 0; i < 40; i++) {
                const a = (i / 40) * Math.PI * 2;
                const r = 34 + Math.random() * 4; // di luar jarak kamera; latar gambar menjadi dinding gua
                const b = B.batu(2 + Math.random() * 2);
                this.tambah(b, Math.cos(a) * r, Math.sin(a) * r);
            }
            for (let i = 0; i < 10; i++) {
                const x = (Math.random() - 0.5) * 26;
                const z = (Math.random() - 0.5) * 26;
                if (Math.hypot(x, z - 12) < 5 || Math.hypot(x + 4, z + 9) < 4) continue;
                this.tambah(B.batu(0.8 + Math.random()), x, z, 1.2);
            }
            for (let i = 0; i < 30; i++) {
                const s = cone(0.4 + Math.random() * 0.4, 2 + Math.random() * 3, 0x4a433b, 5);
                s.rotation.x = Math.PI;
                this.tambah(s, (Math.random() - 0.5) * 36, (Math.random() - 0.5) * 36, 0, 8);
            }
            const kristal = [0x6ae3ff, 0xb46bff, 0x5bffb0];
            for (let i = 0; i < 14; i++) {
                const c = kristal[i % 3];
                const k = cone(0.3, 1.4, c, 5, { emissive: c, emissiveIntensity: 1.2 });
                k.rotation.z = (Math.random() - 0.5) * 0.6;
                const a = Math.random() * Math.PI * 2;
                this.tambah(k, Math.cos(a) * 15, Math.sin(a) * 15, 0, 0.6);
            }
            for (const [x, z] of [[-4, 8], [4, 8], [-6, -4], [6, -4], [0, -14]]) this.tambah(B.obor(), x, z, 0.3);
            return { spawn: [0, 12], peti: [-4, -9] };
        },
        sungai() {
            this._asas({ langit: 0x7ec8ff, tanah: 0x5cc243 });
            const g = new THREE.PlaneGeometry(70, 8, 60, 8);
            this.air = new THREE.Mesh(g, B.mat(0x2b86b8, { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }));
            this.air.rotation.x = -Math.PI / 2;
            this.air.position.set(0, 0.08, -2);
            this.scene.add(this.air);
            for (let x = -26; x <= 26; x += 1.6) if (Math.abs(x) > 2.2) { this.halang(x, -4, 1.3); this.halang(x, 0, 1.3); }
            // jambatan kayu
            for (let i = 0; i < 9; i++) this.tambah(box(3.4, 0.2, 1, WARNA.kayu), 0, -6 + i, 0, 0.45);
            for (const x of [-1.8, 1.8]) for (let i = 0; i < 5; i++) this.tambah(cyl(0.08, 0.08, 1.2, WARNA.kayuGelap, 5), x, -6 + i * 2, 0, 0.9);
            // perahu
            const perahu = new THREE.Group();
            perahu.add(at(box(4, 0.5, 1.2, 0x8a4b22), 0, 0, 0));
            perahu.add(at(cone(0.6, 1.5, 0x8a4b22, 4), 2.6, 0, 0).rotateZ(-Math.PI / 2));
            this.tambah(perahu, -9, -2, 0, 0.3);
            this.perahu = perahu;
            for (let i = 0; i < 20; i++) this.tambah(cyl(0.04, 0.04, 1.2, 0x8fae4a, 4), (Math.random() - 0.5) * 50, Math.random() > 0.5 ? 2.4 : -6.4, 0, 0.6);
            this._pagarPokok('kelapa');
            return { spawn: [0, 12], peti: [6, -12] };
        },
        menara() {
            this._asas({ langit: 0xffc07a, kabus: [50, 150], tanah: 0xd9c27a });
            const menara = new THREE.Group();
            menara.add(at(cyl(3, 3.5, 16, 0xd9c7a0, 10), 0, 8, 0));
            for (let k = 0; k < 4; k++) menara.add(at(cyl(3.6, 3.6, 0.4, WARNA.emas, 10, { metalness: 0.5 }), 0, 3 + k * 4, 0));
            menara.add(at(cone(4.2, 5, 0x1f4d36, 10), 0, 18.5, 0));
            menara.add(at(sphere(0.5, WARNA.emas, 1, { metalness: 0.7 }), 0, 21.3, 0));
            for (let a = 0; a < 6; a++) menara.add(at(box(0.8, 1.4, 0.3, 0x2a1a0e), Math.cos(a) * 3.05, 12, Math.sin(a) * 3.05).rotateY(-a + Math.PI / 2));
            this.tambah(menara, 0, -12, 4);
            for (let i = 0; i < 5; i++) this.tambah(box(3, 0.4, 1.2, 0xbfa77a), 0, -7.6 + i * 1.1, 0, 0.2);
            for (const x of [-10, 10]) {
                this.tambah(cyl(0.08, 0.08, 7, WARNA.kayuGelap, 5), x, -4, 0.3, 3.5);
                const p = box(1.8, 1, 0.05, 0xf2c230);
                p.userData.panji = true;
                this.tambah(p, x + 0.9, -4, 0, 6.3);
            }
            this.panji = [];
            this.scene.traverse((o) => o.userData.panji && this.panji.push(o));
            for (let i = 0; i < 12; i++) this.tambah(B.batu(1 + Math.random()), (Math.random() - 0.5) * 40, 10 + Math.random() * 10, 1.4);
            this._pagarPokok(0x5b7a3a, 20);
            return { spawn: [0, 14], peti: [7, -6] };
        },
        singgahsana() {
            this._asas({ langit: 0x8fd4ff, kabus: [25, 70], tanah: 0x8a2a5a, ambien: 1, matahari: 2 });
            this.tambah(box(5, 0.05, 32, 0xb01e2e), 0, 0, 0, 0.03);
            for (let z = -14; z <= 10; z += 6) for (const x of [-6, 6]) this.tambah(B.tiang(7, 0x7a1a24), x, z, 0.6);
            const pentas = box(10, 1, 6, WARNA.emas, { metalness: 0.4 });
            this.tambah(pentas, 0, -18, 5, 0.5);
            const takhta = new THREE.Group();
            takhta.add(at(box(2.4, 1, 1.8, 0x8e1f2a), 0, 0.5, 0));
            takhta.add(at(box(2.4, 3.2, 0.4, WARNA.emas, { metalness: 0.5 }), 0, 1.6, -0.8));
            takhta.add(at(cone(0.8, 1.2, WARNA.emas, 6, { metalness: 0.6 }), 0, 3.8, -0.8));
            this.tambah(takhta, 0, -18, 0, 1);
            for (const x of [-12, -8, 8, 12]) this.tambah(B.tanglung(0xffd36b), x, -16);
            return { spawn: [0, 12], peti: [0, -12], warnaPeti: 0x5a1f18 };
        },
    };

    // ---------- pemain ----------
    letakPemain(jenis, [x, z]) {
        const p = new THREE.Group();
        const tekstur = teksturWatak(B.idWatak(jenis));
        const geo = new THREE.PlaneGeometry(1, 1);
        geo.translate(0, 0.5, 0);
        const papan = new THREE.Mesh(geo, bahanWatak(tekstur.belakang));
        papan.visible = false;
        // ikut terang lokasi: watak tidak lagi kelihatan "ditampal" (terlalu terang dalam gua, dll.)
        const c = this.cahaya || { ambien: 0.9, matahari: 2.4, langit: 0x7ec8ff };
        const terang = THREE.MathUtils.clamp(0.36 + c.ambien * 0.3 + c.matahari * 0.12, 0.55, 0.97);
        papan.material.color.setRGB(terang, terang * 0.985, terang * 0.95).lerp(new THREE.Color(c.langit), 0.06);
        const hadap = new THREE.Group(); // berpusing menghadap kamera (paksi Y)
        hadap.add(papan);
        p.add(hadap);
        // kad bayang: tidak kelihatan, tetapi membentuk bayang siluet watak daripada matahari
        const bahanBayang = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tekstur.belakang, alphaTest: 0.5 });
        const kadBayang = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
        kadBayang.castShadow = true;
        kadBayang.customDepthMaterial = bahanBayang;
        p.add(kadBayang);
        const bayang = new THREE.Mesh(
            new THREE.PlaneGeometry(1.3, 1.3),
            new THREE.MeshBasicMaterial({ map: teksturBayang(), transparent: true, opacity: 0.55, depthWrite: false }),
        );
        bayang.rotation.x = -Math.PI / 2;
        bayang.position.y = 0.03;
        bayang.renderOrder = -1;
        p.add(bayang);
        p.userData.sprite = { papan, hadap, bayang, kadBayang, bahanBayang, tekstur, pandang: null, bingkai: null, tinggi: 2.5 };
        p.position.set(x, this.tinggiTanah(x, z), z);
        p.rotation.y = Math.PI;
        this.scene.add(p);
        this.pemain = { obj: p, vy: 0, darat: true, fasa: 0 };
        this.yaw = 0;
        this.mode = 'explore';
        this.camera.position.set(x, 5, z + 8);
    }

    _kemasPemain(dt) {
        const P = this.pemain;
        const k = this.kunci;
        let ix = this.input.x + (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0);
        let iy = this.input.y + (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0);
        const len = Math.hypot(ix, iy);
        if (len > 1) { ix /= len; iy /= len; }
        const lari = this.input.lari || k.shift;
        const laju = lari ? 9 : 4.5;

        const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
        const gerak = fwd.multiplyScalar(iy).add(right.multiplyScalar(ix));
        const o = P.obj;
        if (gerak.lengthSq() > 0.001) {
            o.position.addScaledVector(gerak, laju * dt);
            const sasaran = Math.atan2(gerak.x, gerak.z);
            let beza = sasaran - o.rotation.y;
            beza = Math.atan2(Math.sin(beza), Math.cos(beza));
            o.rotation.y += beza * Math.min(1, dt * 12);
            P.fasa += dt * laju * 2.2;
        } else {
            P.fasa *= 0.85;
        }
        // perlanggaran mudah (bulatan)
        for (const ob of this.obstacles) {
            const dx = o.position.x - ob.x;
            const dz = o.position.z - ob.z;
            const d = Math.hypot(dx, dz);
            const min = ob.r + 0.45;
            if (d < min && d > 0.0001) {
                o.position.x = ob.x + (dx / d) * min;
                o.position.z = ob.z + (dz / d) * min;
            }
        }
        const r = Math.hypot(o.position.x, o.position.z);
        if (r > SEMPADAN) o.position.multiplyScalar(SEMPADAN / r);

        // lompat dan graviti
        if (this.input.lompat && P.darat) {
            P.vy = 7;
            P.darat = false;
            this.onLompat();
        }
        this.input.lompat = false;
        // ketinggian tanah di bawah kaki: naik/turun anak tangga rendah terus, jatuh jika lebih tinggi
        const tanah = this.tinggiTanah(o.position.x, o.position.z);
        P.tanah = tanah;
        if (P.darat) {
            if (tanah > o.position.y && tanah - o.position.y > 0.65) {
                // terlalu tinggi untuk dipijak: tolak balik (jarang; pelantar tinggi ialah halangan)
                o.position.x -= gerak.x * laju * dt;
                o.position.z -= gerak.z * laju * dt;
            } else if (o.position.y - tanah < 0.4) {
                o.position.y = tanah; // langkah naik/turun
            } else {
                P.darat = false; // terjatuh dari tebing pelantar
                P.vy = 0;
            }
        }
        if (!P.darat) {
            P.vy -= 20 * dt;
            o.position.y += P.vy * dt;
            const bawah = this.tinggiTanah(o.position.x, o.position.z);
            if (o.position.y <= bawah) { o.position.y = bawah; P.vy = 0; P.darat = true; }
        }

        // sprite: pilih pandangan depan/sisi/belakang ikut arah watak berbanding kamera
        const sp = o.userData.sprite;
        const kam = this.camera.position;
        const keKam = Math.atan2(kam.x - o.position.x, kam.z - o.position.z);
        let rel = o.rotation.y - keKam;
        rel = Math.atan2(Math.sin(rel), Math.cos(rel));
        const sudut = Math.abs(rel);
        const pandang = sudut < Math.PI * 0.3 ? 'depan' : sudut > Math.PI * 0.7 ? 'belakang' : 'sisi';
        const bergerak = gerak.lengthSq() > 0.001;
        const T = sp.tekstur;
        const sedia = (t) => t && t.image && t.image.width;
        // pilih bingkai: pose berjalan/berlari/melompat (kaki dan tangan bergerak) atau pandangan berdiri
        let bingkai = pandang;
        let pose = false;
        if (pandang !== 'belakang') {
            const langkah = Math.floor(P.fasa / Math.PI) % 2; // tukar setiap separuh kitaran langkah
            let calon = null;
            if (!P.darat) calon = 'jump';
            else if (bergerak) calon = lari ? (langkah ? 'run' : 'walk') : (langkah ? 'walk' : 'idle');
            if (calon && sedia(T[calon]) && sedia(T.idle)) { bingkai = calon; pose = true; }
        }
        if (bingkai !== sp.bingkai) {
            sp.bingkai = bingkai;
            sp.papan.material.map = T[bingkai];
            sp.papan.material.needsUpdate = true;
            sp.bahanBayang.map = T[bingkai];
            sp.bahanBayang.needsUpdate = true;
        }
        const img = sp.papan.material.map.image;
        sp.papan.visible = !!(img && img.width);
        const nisbah = sp.papan.visible ? img.width / img.height : 0.3;
        // pose: tinggi ikut skala piksel pose "idle" supaya saiz watak konsisten antara pose
        const tinggi = pose ? sp.tinggi * (img.height / T.idle.image.height) : sp.tinggi;
        const cermin = (pose || pandang === 'sisi') && rel < 0 ? -1 : 1;
        sp.hadap.rotation.y = keKam - o.rotation.y;
        // langkah kaki/ayunan tangan bagi pandangan belakang (shader)
        const u = sp.papan.material.userData.u;
        u.uBelakang.value = pandang === 'belakang' && bergerak && P.darat ? 1 : 0;
        u.uLangkah.value = Math.sin(P.fasa);
        // lantunan kecil sahaja: pose sudah menunjukkan langkah
        const kuat = bergerak && P.darat ? (lari ? 1.4 : 1) : 0;
        sp.papan.scale.set(tinggi * nisbah * cermin, tinggi, 1);
        sp.papan.position.y = Math.abs(Math.sin(P.fasa)) * 0.05 * kuat;
        sp.papan.rotation.z = pose ? 0 : Math.sin(P.fasa) * 0.02 * kuat;
        // kad bayang menghadap arah matahari supaya bayang siluet penuh
        sp.kadBayang.scale.set(tinggi * nisbah, tinggi, 1);
        sp.kadBayang.rotation.y = Math.atan2(20, 15) - o.rotation.y;
        sp.bayang.position.y = (P.tanah ?? 0) + 0.03 - o.position.y;
        const atas = o.position.y - (P.tanah ?? 0); // jarak kaki dari permukaan
        sp.bayang.scale.set(Math.max(0.45, 1 - atas * 0.15), Math.max(0.35, 0.75 - atas * 0.1), 1);
        sp.bayang.material.opacity = Math.max(0.2, 0.55 - atas * 0.08);

        // kamera orang ketiga
        const sasaranKam = new THREE.Vector3(o.position.x + Math.sin(this.yaw) * 7.5, o.position.y + 3.1, o.position.z + Math.cos(this.yaw) * 7.5);
        this.camera.position.lerp(sasaranKam, Math.min(1, dt * 6));
        this._lihat = new THREE.Vector3(o.position.x, o.position.y + 2.1, o.position.z);
        this.camera.lookAt(this._lihat);

        // dekat peti?
        if (this.petiObj) {
            // peti terdekat (misi atau bonus) dalam jarak 3.2
            let terdekat = null;
            for (const p of this._petiTerbuka()) {
                const j = Math.hypot(o.position.x - p.pos.x, o.position.z - p.pos.z);
                if (j < 3.2 && (!terdekat || j < terdekat.j)) terdekat = { ...p, j };
            }
            const kunci = terdekat ? `${terdekat.jenis}${terdekat.k ?? ''}` : null;
            const kunciLama = this.sasaranDekat ? `${this.sasaranDekat.jenis}${this.sasaranDekat.k ?? ''}` : null;
            this.sasaranDekat = terdekat;
            this.dekatPeti = !!terdekat;
            if (kunci !== kunciLama) this.onDekatPeti(!!terdekat, terdekat?.jenis);
        }
    }

    // Buka peti dan keluarkan permata
    bukaPeti(i) {
        const p = this.petiObj;
        if (!p) return Promise.resolve();
        p.terbuka = true;
        this.dekatPeti = false;
        this.onDekatPeti(false);
        if (this.tandaPeti) this.tandaPeti.visible = false;
        const gem = B.permata(i);
        gem.position.copy(p.group.position).add(new THREE.Vector3(0, 0.8, 0));
        this.scene.add(gem);
        return new Promise((selesai) => {
            this.animasi.push({
                t: 0,
                kemas: (a, dt) => {
                    a.t += dt;
                    p.lid.rotation.x = -Math.min(1.9, a.t * 2.5);
                    p.cahaya.intensity = Math.min(8, a.t * 10);
                    gem.position.y = p.group.position.y + 0.8 + Math.min(2.2, a.t * 1.6);
                    gem.rotation.y += dt * 4;
                    if (a.t > 2.4) gem.scale.multiplyScalar(0.9);
                    if (a.t > 3) { this.scene.remove(gem); selesai(); return true; }
                },
            });
        });
    }

    // Babak akhir: permata KEMBARA bercantum dan Peti Agung terbuka
    binaPetiAgung(bil = 6) {
        this.kosongkan();
        this.lokasi.singgahsana.call(this);
        this._latarLokasi('singgahsana');
        const p = B.peti(WARNA.emas, 2.2);
        this.tambah(p.group, 0, -6);
        this.petiObj = p;
        this.permataAgung = B.WARNA_PERMATA.slice(0, bil).map((_, i) => {
            const g = B.permata(i);
            this.scene.add(g);
            return g;
        });
        this.mode = 'cutscene';
        this.camera.position.set(0, 4, 6);
        this._lihat = new THREE.Vector3(0, 1.5, -6);
        this.camera.lookAt(this._lihat);
    }

    cantumPermata() {
        const p = this.petiObj;
        const pusat = p.group.position.clone().add(new THREE.Vector3(0, 3.5, 0));
        return new Promise((selesai) => {
            this.animasi.push({
                t: 0,
                kemas: (a, dt) => {
                    a.t += dt;
                    const jejari = Math.max(0, 3 - Math.max(0, a.t - 1.5) * 1.5);
                    this.permataAgung.forEach((g, i) => {
                        const sudut = a.t * 2 + (i / this.permataAgung.length) * Math.PI * 2;
                        g.position.set(pusat.x + Math.cos(sudut) * jejari, pusat.y + Math.sin(a.t * 3 + i) * 0.2, pusat.z + Math.sin(sudut) * jejari);
                        g.rotation.y += dt * 5;
                        if (jejari === 0) g.scale.multiplyScalar(0.92);
                    });
                    if (a.t > 3.6) {
                        p.lid.rotation.x = -Math.min(1.9, (a.t - 3.6) * 2);
                        p.cahaya.intensity = Math.min(30, (a.t - 3.6) * 25);
                        p.cahaya.distance = 20;
                    }
                    if (a.t > 5) { selesai(); return true; }
                },
            });
        });
    }

    // ---------- gelung utama ----------
    _loop() {
        const dt = Math.min(this.clock.getDelta(), 0.05);
        const t = this.clock.elapsedTime;

        if (this.mode === 'orbit') {
            const r = 34;
            this.camera.position.set(Math.sin(t * 0.08) * r, 11 + Math.sin(t * 0.2), Math.cos(t * 0.08) * r - 6);
            this._lihat = new THREE.Vector3(0, 4, -12);
            this.camera.lookAt(this._lihat);
        } else if (this.mode === 'explore' && this.pemain) {
            this._kemasPemain(dt);
        }

        this.animasi = this.animasi.filter((a) => !a.kemas(a, dt));

        if (this.panji) this.panji.forEach((p, i) => (p.rotation.y = Math.sin(t * 3 + i) * 0.25));
        if (this.tandaPeti) {
            this.tandaPeti.rotation.y = t * 2;
            this.tandaPeti.position.y = (this.petiObj?.group.position.y ?? 0) + 2.4 + Math.sin(t * 3) * 0.2;
        }
        this.petiBonus.forEach((b, k) => {
            b.tanda.rotation.y = t * 2.5;
            b.tanda.position.y = b.peti.group.position.y + 2.1 + Math.sin(t * 3 + k) * 0.18;
        });
        if (this.penjagaObj) this.penjagaObj.rotation.y = Math.sin(t * 0.8) * 0.15;
        if (this.pratontonObj) this.pratontonObj.rotation.y = 0.35 + Math.sin(t * 0.9) * 0.25;
        if (this.air) {
            const pos = this.air.geometry.attributes.position;
            for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 0.6 + t * 2) * 0.08 + Math.cos(pos.getY(i) * 1.2 + t) * 0.05);
            pos.needsUpdate = true;
            if (this.perahu) this.perahu.position.y = 0.3 + Math.sin(t * 1.5) * 0.08;
        }
        this.scene.traverse((o) => {
            if (o.isPointLight && o.userData.kelip) o.intensity = 9 + Math.sin(t * 17 + o.id) * 1.5 + Math.random();
        });

        if (this.latarObj && !this.latarObj.visible && this.latarObj.material.map.image) {
            this.latarObj.material.map.needsUpdate = true;
            this.latarObj.visible = true;
        }
        this.renderer.render(this.scene, this.camera);
    }
}
