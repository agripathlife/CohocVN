// Bộ dựng hình khối 3D tham số bằng Three.js từ sơ đồ 2D .cokhi
// Tích hợp giải cao độ Z chống va chạm, cắt ngắn trục/chốt khít từng liên kết
// Không sử dụng tệp ngoài hay CDN: toàn bộ vật liệu và vân bề mặt sinh bằng mã

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  lay_diem_bien_dang_cam,
  tach_tham_chieu,
  tao_diem_vong_day_dai,
} from '../cokhi/bo_giai_dong_hoc';
import {
  giai_tang_z_chong_va_cham,
  type KetQuaTangZ,
  type ViTriTangZ,
} from '../engine3d/giai_tang_z';
import {
  DANH_MUC_VAT_LIEU,
  tinh_ban_kinh_chia_banh_rang,
  type ChiTietCoKhi,
  type ChotDangChon,
  type DuAnCoKhi,
  type KetQuaDongHoc,
  type ToaDo2D,
  type VatLieuCoKhi,
} from '../cokhi/kieu_du_lieu';
import { dung_chi_tiet_3d_bo_sung } from './dung_chi_tiet_3d_bo_sung';
import type { CapVaChamThucTe } from '../cokhi/bo_kiem_tra_va_cham';

const TY_LE_3D = 0.04; // 1 mm = 0.04 đơn vị thế giới 3D

export interface TuyChonHienThi3D {
  x_ray: boolean;
  phan_lop_z: number; // 0 -> 1 (chế độ tách lớp exploded)
  hien_quy_dao: boolean;
  hien_nen_3d?: boolean;
  chot_chon?: ChotDangChon | null;
}

function kiem_tra_software_gl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function tao_texture_be_mat(
  loai: 'xuoc' | 'go' | 'san_luoi',
  mau_nen: string,
  mau_van: string,
  max_aniso: number,
): THREE.CanvasTexture {
  const size = loai === 'san_luoi' ? 512 : 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = mau_nen;
  ctx.fillRect(0, 0, size, size);

  if (loai === 'xuoc') {
    ctx.strokeStyle = mau_van;
    for (let i = 0; i < 420; i++) {
      ctx.globalAlpha = 0.04 + Math.random() * 0.08;
      ctx.lineWidth = 0.6 + Math.random() * 1.1;
      const y = Math.random() * size;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + (Math.random() - 0.5) * 4);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (loai === 'go') {
    ctx.strokeStyle = mau_van;
    for (let i = 0; i < 90; i++) {
      ctx.globalAlpha = 0.08 + Math.random() * 0.14;
      ctx.lineWidth = 1 + Math.random() * 2;
      const y = (i / 90) * size;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(
        size * 0.33,
        y + Math.sin(i * 0.3) * 8,
        size * 0.66,
        y - Math.cos(i * 0.25) * 8,
        size,
        y,
      );
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (loai === 'san_luoi') {
    ctx.strokeStyle = mau_van;
    ctx.lineWidth = 1;
    for (let i = 0; i <= size; i += 32) {
      ctx.globalAlpha = i % 128 === 0 ? 0.38 : 0.14;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.max(1, max_aniso);
  return tex;
}

function tao_shape_banh_rang(so_rang: number, mo_dun: number): THREE.Shape {
  const z = Math.max(6, Math.min(80, Math.round(so_rang)));
  const r_pitch = (mo_dun * z) / 2;
  const r_add = (r_pitch + mo_dun * 0.92) * TY_LE_3D;
  const r_ded = Math.max(6, r_pitch - mo_dun * 1.15) * TY_LE_3D;
  const step = (Math.PI * 2) / z;

  const shape = new THREE.Shape();
  for (let i = 0; i < z; i++) {
    const base = i * step;
    const a1 = base - step * 0.34;
    const a2 = base - step * 0.19;
    const a3 = base + step * 0.19;
    const a4 = base + step * 0.34;
    const p1x = r_ded * Math.cos(a1);
    const p1y = -r_ded * Math.sin(a1);
    const p2x = r_add * Math.cos(a2);
    const p2y = -r_add * Math.sin(a2);
    const p3x = r_add * Math.cos(a3);
    const p3y = -r_add * Math.sin(a3);
    const p4x = r_ded * Math.cos(a4);
    const p4y = -r_ded * Math.sin(a4);
    if (i === 0) shape.moveTo(p1x, p1y);
    else shape.lineTo(p1x, p1y);
    shape.lineTo(p2x, p2y);
    shape.lineTo(p3x, p3y);
    shape.lineTo(p4x, p4y);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, Math.max(0.11, 4.2 * TY_LE_3D), 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const r_inner = (r_pitch - mo_dun * 2.5) * TY_LE_3D;
  if (r_inner > 0.65) {
    const n_holes = 5;
    for (let i = 0; i < n_holes; i++) {
      const a = (i / n_holes) * Math.PI * 2;
      const h = new THREE.Path();
      h.absarc(Math.cos(a) * r_inner * 0.62, -Math.sin(a) * r_inner * 0.62, r_inner * 0.21, 0, Math.PI * 2, true);
      shape.holes.push(h);
    }
  }
  return shape;
}

// Tạo Shape vành răng trong (lỗ răng nằm bên trong)
function tao_shape_vanh_rang_trong(so_rang: number, mo_dun: number, be_day_vanh: number): THREE.Shape {
  const z = Math.max(12, Math.min(80, Math.round(so_rang)));
  const r_pitch = (mo_dun * z) / 2;
  const r_ngoai = (r_pitch + be_day_vanh) * TY_LE_3D;
  const r_root = (r_pitch + mo_dun * 1.1) * TY_LE_3D;
  const r_tip = (r_pitch - mo_dun * 0.9) * TY_LE_3D;
  const step = (Math.PI * 2) / z;

  const shape = new THREE.Shape();
  shape.absarc(0, 0, r_ngoai, 0, Math.PI * 2, false);

  const hole = new THREE.Path();
  for (let i = 0; i < z; i++) {
    const base = i * step;
    const a1 = base - step * 0.34;
    const a2 = base - step * 0.19;
    const a3 = base + step * 0.19;
    const a4 = base + step * 0.34;
    if (i === 0) hole.moveTo(r_root * Math.cos(a1), -r_root * Math.sin(a1));
    else hole.lineTo(r_root * Math.cos(a1), -r_root * Math.sin(a1));
    hole.lineTo(r_tip * Math.cos(a2), -r_tip * Math.sin(a2));
    hole.lineTo(r_tip * Math.cos(a3), -r_tip * Math.sin(a3));
    hole.lineTo(r_root * Math.cos(a4), -r_root * Math.sin(a4));
  }
  hole.closePath();
  shape.holes.push(hole);
  return shape;
}

// Tạo Shape thanh răng thẳng đồng bộ 1:1 với bản vẽ 2D (gốc y=-4..14 -> 3D y=-14..4)
function tao_shape_thanh_rang(chieu_dai_mm: number, mo_dun: number): THREE.Shape {
  const pitch = Math.PI * mo_dun;
  const so_rang = Math.max(3, Math.floor(chieu_dai_mm / pitch));
  const tong_dai = so_rang * pitch;
  const x_trai = -chieu_dai_mm * 0.5 * TY_LE_3D;
  const x_phai = chieu_dai_mm * 0.5 * TY_LE_3D;
  const x0 = -tong_dai * 0.5 * TY_LE_3D;
  const y_day_than = -14 * TY_LE_3D;
  const y_day_rang = 4 * TY_LE_3D;
  const y_dinh_rang = (4 + mo_dun * 1.8) * TY_LE_3D;
  const p = pitch * TY_LE_3D;

  const shape = new THREE.Shape();
  shape.moveTo(x_trai, y_day_than);
  shape.lineTo(x_phai, y_day_than);
  shape.lineTo(x_phai, y_day_rang);
  shape.lineTo(x0 + tong_dai * TY_LE_3D, y_day_rang);
  for (let i = so_rang - 1; i >= 0; i--) {
    const bx = x0 + i * p;
    shape.lineTo(bx + p * 0.78, y_day_rang);
    shape.lineTo(bx + p * 0.65, y_dinh_rang);
    shape.lineTo(bx + p * 0.35, y_dinh_rang);
    shape.lineTo(bx + p * 0.22, y_day_rang);
  }
  shape.lineTo(x_trai, y_day_rang);
  shape.closePath();
  return shape;
}

// Tạo Shape bánh cóc răng nghiêng
function tao_shape_banh_coc(so_rang: number, ban_kinh_mm: number): THREE.Shape {
  const n = Math.max(6, Math.min(48, Math.round(so_rang)));
  const r_ngoai = ban_kinh_mm * TY_LE_3D;
  const r_trong = r_ngoai * 0.74;
  const step = (Math.PI * 2) / n;
  const shape = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.72;
    if (i === 0) shape.moveTo(r_ngoai * Math.cos(a0), -r_ngoai * Math.sin(a0));
    else shape.lineTo(r_ngoai * Math.cos(a0), -r_ngoai * Math.sin(a0));
    shape.lineTo(r_trong * Math.cos(a1), -r_trong * Math.sin(a1));
  }
  shape.closePath();
  const h = new THREE.Path();
  h.absarc(0, 0, Math.max(0.11, 4.2 * TY_LE_3D), 0, Math.PI * 2, true);
  shape.holes.push(h);
  return shape;
}

function tao_shape_thanh(chieu_dai_mm: number, nua_rong_mm = 8.5): THREE.Shape {
  const L = Math.max(20, chieu_dai_mm) * TY_LE_3D;
  const r = nua_rong_mm * TY_LE_3D;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, r, Math.PI * 0.5, Math.PI * 1.5, false);
  shape.lineTo(L, -r);
  shape.absarc(L, 0, r, -Math.PI * 0.5, Math.PI * 0.5, false);
  shape.lineTo(0, r);
  shape.closePath();

  const h1 = new THREE.Path();
  h1.absarc(0, 0, r * 0.45, 0, Math.PI * 2, true);
  shape.holes.push(h1);

  const h2 = new THREE.Path();
  h2.absarc(L, 0, r * 0.45, 0, Math.PI * 2, true);
  shape.holes.push(h2);

  return shape;
}

function tao_shape_geneva(so_ranh: number, ban_kinh_mm: number): THREE.Shape {
  const n = Math.max(3, Math.min(12, Math.round(so_ranh)));
  const r = ban_kinh_mm * TY_LE_3D;
  const r_slot = r * 0.32;
  const w = Math.max(5.5, ban_kinh_mm * 0.085) * TY_LE_3D;
  const half_ang = Math.asin(Math.min(0.45, w / r));
  const shape = new THREE.Shape();

  for (let i = 0; i < n; i++) {
    const center = i * ((Math.PI * 2) / n);
    const a_next = (i + 1) * ((Math.PI * 2) / n) - half_ang;
    const ux = Math.cos(center);
    const uy = -Math.sin(center);
    const nx = -uy;
    const ny = ux;

    const p1x = ux * r * Math.cos(half_ang) - nx * w;
    const p1y = uy * r * Math.cos(half_ang) - ny * w;
    const b1x = ux * r_slot - nx * w;
    const b1y = uy * r_slot - ny * w;
    const b2x = ux * r_slot + nx * w;
    const b2y = uy * r_slot + ny * w;
    const p2x = ux * r * Math.cos(half_ang) + nx * w;
    const p2y = uy * r * Math.cos(half_ang) + ny * w;
    const pnx = r * Math.cos(a_next);
    const pny = -r * Math.sin(a_next);

    if (i === 0) shape.moveTo(p1x, p1y);
    else shape.lineTo(p1x, p1y);
    shape.lineTo(b1x, b1y);
    shape.lineTo(b2x, b2y);
    shape.lineTo(p2x, p2y);
    const mid = (center + half_ang + a_next) / 2;
    shape.quadraticCurveTo(Math.cos(mid) * r * 0.72, -Math.sin(mid) * r * 0.72, pnx, pny);
  }
  shape.closePath();

  const h = new THREE.Path();
  h.absarc(0, 0, Math.max(0.11, 4.2 * TY_LE_3D), 0, Math.PI * 2, true);
  shape.holes.push(h);
  return shape;
}

export class TrinhDungHinh3D {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private is_software_gl: boolean;
  private da_huy = false;

  private nhom_co_cau = new THREE.Group();
  private nhom_co_dinh = new THREE.Group();
  private nhom_day_dai = new THREE.Group();
  private nhom_day_thung = new THREE.Group();
  private nhom_quy_dao = new THREE.Group();
  private nhom_va_cham = new THREE.Group();
  private nhom_chot_chon = new THREE.Group();

  private map_mesh = new Map<string, THREE.Group>();
  private map_day_dai = new Map<string, THREE.Mesh>();
  private map_day_thung = new Map<string, THREE.Line>();
  private map_quy_dao = new Map<string, THREE.Line>();
  private ds_marker_va_cham: THREE.Mesh[] = [];
  private ds_mesh_chot_3d: THREE.Object3D[] = [];
  private ring_chot_chon!: THREE.Mesh;
  private chot_chon: ChotDangChon | null = null;
  private raycaster = new THREE.Raycaster();
  private map_vat_lieu = new Map<VatLieuCoKhi, THREE.MeshStandardMaterial>();
  private vat_lieu_truc: THREE.MeshStandardMaterial;
  private vat_lieu_dong_thau_phu: THREE.MeshStandardMaterial;
  private vat_lieu_day_dai: THREE.MeshStandardMaterial;
  private vat_lieu_de_bang: THREE.MeshStandardMaterial;
  private vat_lieu_va_cham: THREE.MeshBasicMaterial;
  private san_luoi!: THREE.Mesh;
  private bang_nen!: THREE.Mesh;
  private suong_mu!: THREE.Fog;
  private textures: THREE.Texture[] = [];

  private chieu_ky_luc = '';
  private ket_qua_z: KetQuaTangZ | null = null;
  private tam_ban_ve = new THREE.Vector2(215, 210);
  private phan_lop_hien_tai = 0;
  private phan_lop_muc_tieu = 0;
  private x_ray = false;
  private hien_quy_dao = true;
  private hien_nen_3d = true;
  private last_time = performance.now();

  constructor(container: HTMLElement) {
    this.container = container;
    this.is_software_gl = kiem_tra_software_gl();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xe6ebf1);
    this.suong_mu = new THREE.Fog(0xe6ebf1, 28, 60);
    this.scene.fog = this.suong_mu;

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 120);
    this.camera.position.set(5.5, 4.8, 18.5);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.is_software_gl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setPixelRatio(this.is_software_gl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = !this.is_software_gl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xdce8f8, 0xbec5cc, 0.85);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4e0, 2.25);
    key.position.set(10, 14, 16);
    key.castShadow = !this.is_software_gl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 42;
    key.shadow.camera.left = -12;
    key.shadow.camera.right = 12;
    key.shadow.camera.top = 12;
    key.shadow.camera.bottom = -12;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.02;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xb2cff2, 0.9);
    rim.position.set(-12, 8, -10);
    this.scene.add(rim);

    const max_aniso = this.renderer.capabilities.getMaxAnisotropy();
    const tex_thep = tao_texture_be_mat('xuoc', '#c2cbd4', '#566370', max_aniso);
    const tex_dong = tao_texture_be_mat('xuoc', '#d4a351', '#7f5b1e', max_aniso);
    const tex_go = tao_texture_be_mat('go', '#cba77b', '#7f5a30', max_aniso);
    const tex_san = tao_texture_be_mat('san_luoi', '#e6ebf1', '#a8b5c2', max_aniso);
    tex_san.repeat.set(8, 8);
    this.textures.push(tex_thep, tex_dong, tex_go, tex_san);

    (Object.keys(DANH_MUC_VAT_LIEU) as VatLieuCoKhi[]).forEach((id) => {
      const info = DANH_MUC_VAT_LIEU[id];
      const mat = new THREE.MeshStandardMaterial({
        color: info.mau_3d,
        metalness: info.kim_loai,
        roughness: info.do_nham,
        map: id === 'thep_xuoc' ? tex_thep : id === 'dong_thau' ? tex_dong : id === 'go_ep' ? tex_go : null,
      });
      this.map_vat_lieu.set(id, mat);
    });

    this.vat_lieu_truc = new THREE.MeshStandardMaterial({
      color: 0x9aa6b2,
      metalness: 0.92,
      roughness: 0.22,
      map: tex_thep,
    });
    this.vat_lieu_dong_thau_phu = new THREE.MeshStandardMaterial({
      color: 0xc28524,
      metalness: 0.88,
      roughness: 0.25,
      map: tex_dong,
    });
    this.vat_lieu_day_dai = new THREE.MeshStandardMaterial({
      color: 0x262c33,
      metalness: 0.05,
      roughness: 0.84,
    });
    // Tấm bảng nền có tương phản rõ nét hơn để làm nổi thép và đồng thau
    this.vat_lieu_de_bang = new THREE.MeshStandardMaterial({
      color: 0xcfd8e3,
      metalness: 0.14,
      roughness: 0.72,
    });
    this.vat_lieu_va_cham = new THREE.MeshBasicMaterial({
      color: 0xd93829,
      transparent: true,
      opacity: 0.85,
      depthTest: false,
    });

    const san_geo = new THREE.PlaneGeometry(54, 54);
    const san_mat = new THREE.MeshStandardMaterial({
      map: tex_san,
      roughness: 0.94,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    this.san_luoi = new THREE.Mesh(san_geo, san_mat);
    this.san_luoi.position.set(0, -6.5, -1.2);
    this.san_luoi.rotation.x = -Math.PI / 2;
    this.san_luoi.receiveShadow = true;
    this.scene.add(this.san_luoi);

    // Bảng lắp ráp đặt tại Z = 0 (mặt trước đúng tại Z = 0)
    const bang_geo = new THREE.BoxGeometry(19.6, 12.8, 0.36);
    this.bang_nen = new THREE.Mesh(bang_geo, this.vat_lieu_de_bang);
    this.bang_nen.position.set(0, 0, -0.18);
    this.bang_nen.receiveShadow = true;
    this.scene.add(this.bang_nen);

    this.scene.add(this.nhom_co_dinh);
    this.scene.add(this.nhom_co_cau);
    this.scene.add(this.nhom_day_dai);
    this.scene.add(this.nhom_day_thung);
    this.scene.add(this.nhom_quy_dao);
    this.scene.add(this.nhom_va_cham);
    this.ring_chot_chon = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.055, 10, 24),
      new THREE.MeshBasicMaterial({ color: 0x0284c7, depthTest: false }),
    );
    this.ring_chot_chon.visible = false;
    this.ring_chot_chon.renderOrder = 12;
    this.nhom_chot_chon.add(this.ring_chot_chon);
    this.scene.add(this.nhom_chot_chon);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.is_software_gl;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 42;
    this.controls.target.set(0, 0, 0.5);
    this.controls.update();

    this.dat_lai_goc_nhin('phoi_canh');
  }

  public thay_doi_kich_thuoc(): void {
    if (this.da_huy) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  public dat_lai_goc_nhin(che_do: 'phoi_canh' | 'mat_truoc' | 'tren_xuong' | 'ben_canh'): void {
    if (che_do === 'mat_truoc') {
      this.camera.position.set(0, 0.1, 18.2);
      this.controls.target.set(0, 0, 0.5);
    } else if (che_do === 'tren_xuong') {
      this.camera.position.set(0.2, 14.5, 7.5);
      this.controls.target.set(0, 0, 0.5);
    } else if (che_do === 'ben_canh') {
      this.camera.position.set(16.5, 0.4, 2.2);
      this.controls.target.set(0, 0, 1.2);
    } else {
      this.camera.position.set(6.5, 5.2, 15.8);
      this.controls.target.set(0, 0, 0.5);
    }
    this.controls.update();
  }

  public chon_chot_tai_diem(client_x: number, client_y: number): ChotDangChon | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ndc = new THREE.Vector2(
      ((client_x - rect.left) / rect.width) * 2 - 1,
      -((client_y - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.ds_mesh_chot_3d, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData?.chot_ref as ChotDangChon | undefined;
      if (data) return data;
    }
    return null;
  }

  public cap_nhat_tuy_chon(tuy_chon: TuyChonHienThi3D): void {
    this.phan_lop_muc_tieu = tuy_chon.phan_lop_z;
    this.hien_quy_dao = tuy_chon.hien_quy_dao;
    this.nhom_quy_dao.visible = tuy_chon.hien_quy_dao;
    this.chot_chon = tuy_chon.chot_chon ?? null;

    const hien_nen = tuy_chon.hien_nen_3d !== false;
    if (this.hien_nen_3d !== hien_nen) {
      this.hien_nen_3d = hien_nen;
      this.san_luoi.visible = hien_nen;
      this.bang_nen.visible = hien_nen;
      this.scene.fog = hien_nen ? this.suong_mu : null;
    }

    if (this.x_ray !== tuy_chon.x_ray) {
      this.x_ray = tuy_chon.x_ray;
      const ap_dung = (mat: THREE.MeshStandardMaterial) => {
        mat.transparent = this.x_ray;
        mat.opacity = this.x_ray ? 0.36 : 1;
        mat.depthWrite = !this.x_ray;
        mat.needsUpdate = true;
      };
      this.map_vat_lieu.forEach(ap_dung);
      ap_dung(this.vat_lieu_de_bang);
    }
  }

  public lay_so_va_cham_da_xu_ly(): number {
    return this.ket_qua_z?.so_va_cham_da_xu_ly ?? 0;
  }

  private tinh_chu_ky(du_an: DuAnCoKhi): string {
    return JSON.stringify({
      ct: du_an.chi_tiet.map((c) => ({
        id: c.id,
        loai: c.loai,
        lop_z: c.lop_z,
        do_day_mm: c.do_day_mm,
        bu_z_mm: c.bu_z_mm ?? 0,
        vi_tri_z_mm: c.vi_tri_z_mm,
        dai_truc: c.chieu_dai_truc_tay_mm,
        dai_chot: c.chieu_dai_chot_tay_mm,
        xoay_x: c.xoay_truc_x_do ?? 0,
        xoay_y: c.xoay_truc_y_do ?? (c.lat_mat_3d ? 180 : 0),
        xoay_z: c.xoay_truc_z_do ?? 0,
        vi_tri_x: Math.round(c.vi_tri.x * 2) / 2,
        vi_tri_y: Math.round(c.vi_tri.y * 2) / 2,
        ts: c.thong_so,
        cn: c.cong_noi.map((p) => `${p.id}:${p.rx.toFixed(1)},${p.ry.toFixed(1)},${p.ban_kinh_chot ?? ''}`),
      })),
      rb: du_an.rang_buoc.map((r) => ({
        id: r.id,
        loai: r.loai,
        a: r.a,
        b: r.b,
        k: r.kieu_day_dai ?? r.kieu_an_khop,
        kc: r.khoa_chot ? 1 : 0,
        dk: r.da_khoa === false ? 0 : 1,
      })),
      dt: (du_an.day_thung ?? []).map((d) => `${d.id}:${d.cac_diem.join(',')}:${d.chieu_dai_mm}:${d.da_khoa === false ? 0 : 1}`),
    });
  }

  private tao_mesh_chi_tiet(ct: ChiTietCoKhi, z_info: ViTriTangZ | undefined): THREE.Group {
    const group = new THREE.Group();
    const mat = this.map_vat_lieu.get(ct.thong_so.vat_lieu) ?? this.vat_lieu_truc;
    const depth = Math.max(0.18, ct.do_day_mm * TY_LE_3D);
    const bevel = { bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.022, bevelSegments: 2 };

    switch (ct.loai) {
      case 'truc_tron': {
        const r = Math.max(0.18, ((ct.thong_so.duong_kinh ?? 16) / 2) * TY_LE_3D);
        // Chiều dài trục tính chính xác từ solver chống va chạm (dừng khít chi tiết ngoài cùng gắn lên nó!)
        const dai_truc = Math.max(0.45, (z_info?.chieu_dai_truc_mm ?? 18) * TY_LE_3D);

        // Bích đỡ áp sát mặt bảng Z = 0
        const flange = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 1.65, r * 1.85, 0.14, 24),
          this.vat_lieu_truc,
        );
        flange.rotation.x = Math.PI / 2;
        flange.position.z = 0.07;
        flange.castShadow = true;
        flange.receiveShadow = true;
        group.add(flange);

        // Thân trục dừng chính xác tại mặt ngoài của chi tiết gắn đồng tâm cuối cùng
        const shaft = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.56, r * 0.56, dai_truc, 20),
          this.vat_lieu_truc,
        );
        shaft.rotation.x = Math.PI / 2;
        shaft.position.z = dai_truc * 0.5;
        shaft.castShadow = true;
        group.add(shaft);

        // Phe cài / nắp hãm đồng thau khít ngay đầu trục (không bao giờ lơ lửng)
        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.85, r * 0.85, 0.08, 18),
          this.vat_lieu_dong_thau_phu,
        );
        cap.rotation.x = Math.PI / 2;
        cap.position.z = dai_truc + 0.02;
        group.add(cap);
        break;
      }

      case 'banh_rang_tru': {
        const z = ct.thong_so.so_rang ?? 18;
        const m = ct.thong_so.mo_dun ?? 4;
        const geo = new THREE.ExtrudeGeometry(tao_shape_banh_rang(z, m), { depth, ...bevel });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);

        const r_hub = Math.min(0.42, Math.max(0.22, tinh_ban_kinh_chia_banh_rang(ct) * TY_LE_3D * 0.28));
        const hub = new THREE.Mesh(
          new THREE.CylinderGeometry(r_hub, r_hub, depth + 0.1, 22),
          this.vat_lieu_truc,
        );
        hub.rotation.x = Math.PI / 2;
        hub.position.z = depth * 0.5;
        group.add(hub);

        const r_pin = tinh_ban_kinh_chia_banh_rang(ct) * 0.6 * TY_LE_3D;
        const z_day = z_info?.z_day_mm ?? 2;
        const dai_chot =
          z_info?.z_dinh_chot_mm !== undefined
            ? Math.max(depth, (z_info.z_dinh_chot_mm - z_day) * TY_LE_3D)
            : depth + 0.24;
        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, dai_chot, 16),
          this.vat_lieu_dong_thau_phu,
        );
        pin.rotation.x = Math.PI / 2;
        pin.position.set(r_pin, 0, dai_chot * 0.5);
        group.add(pin);
        break;
      }

      case 'banh_rang_trong': {
        const z = ct.thong_so.so_rang ?? 32;
        const m = ct.thong_so.mo_dun ?? 4;
        const b = ct.thong_so.be_day_vanh ?? 12;
        const geo = new THREE.ExtrudeGeometry(tao_shape_vanh_rang_trong(z, m, b), { depth, ...bevel });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        break;
      }

      case 'thanh_rang': {
        const L = ct.thong_so.chieu_dai_rang ?? 160;
        const m = ct.thong_so.mo_dun ?? 4;
        const geo = new THREE.ExtrudeGeometry(tao_shape_thanh_rang(L, m), { depth, ...bevel });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        break;
      }

      case 'puly_tron': {
        const r = Math.max(0.6, ((ct.thong_so.duong_kinh_puly ?? 74) / 2) * TY_LE_3D);
        const pts = [
          new THREE.Vector2(r * 0.2, -depth * 0.5),
          new THREE.Vector2(r, -depth * 0.5),
          new THREE.Vector2(r, -depth * 0.3),
          new THREE.Vector2(r * 0.84, 0),
          new THREE.Vector2(r, depth * 0.3),
          new THREE.Vector2(r, depth * 0.5),
          new THREE.Vector2(r * 0.2, depth * 0.5),
        ];
        const geo = new THREE.LatheGeometry(pts, 40);
        geo.rotateX(Math.PI / 2);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.z = depth * 0.5;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);

        const z_day_pt = z_info?.z_day_mm ?? 2;
        const dai_chot_pt =
          z_info?.z_dinh_chot_mm !== undefined
            ? Math.max(depth, (z_info.z_dinh_chot_mm - z_day_pt) * TY_LE_3D)
            : depth + 0.24;
        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, dai_chot_pt, 16),
          this.vat_lieu_dong_thau_phu,
        );
        pin.rotation.x = Math.PI / 2;
        pin.position.set(r * 0.55, 0, dai_chot_pt * 0.5);
        group.add(pin);
        break;
      }

      case 'puly_con_bac': {
        const r_max = Math.max(0.8, ((ct.thong_so.duong_kinh_puly ?? 84) / 2) * TY_LE_3D);
        const so_bac = Math.max(2, Math.min(4, ct.thong_so.so_bac_puly ?? 3));
        const step_d = depth / so_bac;
        for (let idx = 0; idx < so_bac; idx++) {
          const ti_le = 1 - idx * (0.58 / so_bac);
          const r = r_max * ti_le;
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, step_d * 0.88, 36), mat);
          cyl.rotation.x = Math.PI / 2;
          cyl.position.z = step_d * (idx + 0.5);
          cyl.castShadow = true;
          cyl.receiveShadow = true;
          group.add(cyl);
        }
        const z_day = z_info?.z_day_mm ?? 2;
        const dai_chot =
          z_info?.z_dinh_chot_mm !== undefined
            ? Math.max(depth, (z_info.z_dinh_chot_mm - z_day) * TY_LE_3D)
            : depth + 0.22;
        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, dai_chot, 16),
          this.vat_lieu_dong_thau_phu,
        );
        pin.rotation.x = Math.PI / 2;
        pin.position.set(r_max * 0.55, 0, dai_chot * 0.5);
        group.add(pin);
        break;
      }

      case 'banh_coc': {
        const z = ct.thong_so.so_rang_coc ?? 16;
        const r = ct.thong_so.ban_kinh_coc ?? 48;
        const geo = new THREE.ExtrudeGeometry(tao_shape_banh_coc(z, r), { depth, ...bevel });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        const z_day = z_info?.z_day_mm ?? 2;
        const dai_chot =
          z_info?.z_dinh_chot_mm !== undefined
            ? Math.max(depth, (z_info.z_dinh_chot_mm - z_day) * TY_LE_3D)
            : depth + 0.22;
        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, dai_chot, 16),
          this.vat_lieu_dong_thau_phu,
        );
        pin.rotation.x = Math.PI / 2;
        pin.position.set(r * 0.58 * TY_LE_3D, 0, dai_chot * 0.5);
        group.add(pin);
        break;
      }

      case 'banh_da': {
        const r = Math.max(0.9, (ct.thong_so.ban_kinh_banh_da ?? 56) * TY_LE_3D);
        const pts = [
          new THREE.Vector2(r * 0.18, -depth * 0.32),
          new THREE.Vector2(r * 0.72, -depth * 0.32),
          new THREE.Vector2(r * 0.78, -depth * 0.55),
          new THREE.Vector2(r, -depth * 0.55),
          new THREE.Vector2(r, depth * 0.55),
          new THREE.Vector2(r * 0.78, depth * 0.55),
          new THREE.Vector2(r * 0.72, depth * 0.32),
          new THREE.Vector2(r * 0.18, depth * 0.32),
        ];
        const geo = new THREE.LatheGeometry(pts, 48);
        geo.rotateX(Math.PI / 2);
        const wheel = new THREE.Mesh(geo, mat);
        wheel.position.z = depth * 0.5;
        wheel.castShadow = true;
        wheel.receiveShadow = true;
        group.add(wheel);

        const mark = new THREE.Mesh(
          new THREE.BoxGeometry(r * 0.28, 0.1, depth * 0.85),
          this.vat_lieu_dong_thau_phu,
        );
        mark.position.set(r * 0.82, 0, depth * 0.62);
        group.add(mark);
        break;
      }

      case 'lo_xo': {
        const L = (ct.thong_so.chieu_dai_lo_xo ?? 76) * TY_LE_3D;
        const r = (ct.thong_so.ban_kinh_lo_xo ?? 10) * TY_LE_3D;
        const vong = Math.max(4, ct.thong_so.so_vong_lo_xo ?? 7);
        const pts: THREE.Vector3[] = [];
        const samples = vong * 18;
        for (let i = 0; i <= samples; i++) {
          const t = i / samples;
          const a = t * vong * Math.PI * 2;
          pts.push(new THREE.Vector3(t * L, Math.cos(a) * r, depth * 0.5 + Math.sin(a) * r));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const geo = new THREE.TubeGeometry(curve, samples, 0.06, 8, false);
        const coil = new THREE.Mesh(geo, mat);
        coil.castShadow = true;
        group.add(coil);

        [0, L].forEach((px) => {
          const ring = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.14, 0.22, 14),
            this.vat_lieu_dong_thau_phu,
          );
          ring.rotation.x = Math.PI / 2;
          ring.position.set(px, 0, depth * 0.5);
          group.add(ring);
        });
        break;
      }

      case 'doi_trong': {
        // Quạt đối trọng đồng bộ 1:1 với bản vẽ 2D (cánh quạt hướng lên +Y 3D)
        const r = (ct.thong_so.ban_kinh_doi_trong ?? 24) * TY_LE_3D;
        const a_trai = Math.atan2(0.35, -0.92);
        const a_phai = Math.atan2(0.35, 0.92);
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.lineTo(-r * 0.92, r * 0.35);
        shape.absarc(0, 0, r, a_trai, a_phai, true);
        shape.lineTo(0, 0);
        shape.closePath();

        const hole = new THREE.Path();
        hole.absarc(0, 0, Math.max(0.11, 3.6 * TY_LE_3D), 0, Math.PI * 2, true);
        shape.holes.push(hole);

        const body = new THREE.Mesh(
          new THREE.ExtrudeGeometry(shape, { depth: depth * 1.1, ...bevel }),
          mat,
        );
        body.castShadow = true;
        body.receiveShadow = true;
        group.add(body);

        const hub = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.44, r * 0.44, depth * 1.24, 22),
          this.vat_lieu_truc,
        );
        hub.rotation.x = Math.PI / 2;
        hub.position.z = depth * 0.56;
        group.add(hub);

        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.14, r * 0.14, depth * 1.32, 16),
          this.vat_lieu_dong_thau_phu,
        );
        cap.rotation.x = Math.PI / 2;
        cap.position.set(0, r * 0.62, depth * 0.58);
        group.add(cap);
        break;
      }

      case 'dia_cam': {
        const pts = lay_diem_bien_dang_cam(ct, 96);
        const shape = new THREE.Shape();
        pts.forEach((p, idx) => {
          const px = p.x * TY_LE_3D;
          const py = -p.y * TY_LE_3D;
          if (idx === 0) shape.moveTo(px, py);
          else shape.lineTo(px, py);
        });
        shape.closePath();
        const hole = new THREE.Path();
        hole.absarc(0, 0, 0.17, 0, Math.PI * 2, true);
        shape.holes.push(hole);

        const geo = new THREE.ExtrudeGeometry(shape, { depth, ...bevel });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);

        const boss = new THREE.Mesh(
          new THREE.CylinderGeometry(0.38, 0.38, depth + 0.1, 20),
          this.vat_lieu_truc,
        );
        boss.rotation.x = Math.PI / 2;
        boss.position.z = depth * 0.5;
        group.add(boss);
        break;
      }

      case 'can_day_cam': {
        const len = (ct.thong_so.chieu_dai_can ?? 70) * TY_LE_3D;
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, len, 16), mat);
        rod.rotation.z = -Math.PI / 2;
        rod.position.set(len * 0.5 + 0.16, 0, depth * 0.5);
        rod.castShadow = true;
        group.add(rod);

        const kieu = ct.thong_so.kieu_dau_tiep_xuc ?? 'con_lan';
        if (kieu === 'con_lan') {
          const roller = new THREE.Mesh(
            new THREE.CylinderGeometry(6 * TY_LE_3D, 6 * TY_LE_3D, depth * 0.95, 20),
            this.vat_lieu_dong_thau_phu,
          );
          roller.rotation.x = Math.PI / 2;
          roller.position.z = depth * 0.5;
          group.add(roller);
        } else if (kieu === 'de_phang') {
          const shoe = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 1.1, depth * 0.95),
            this.vat_lieu_dong_thau_phu,
          );
          shoe.position.set(0.06, 0, depth * 0.5);
          group.add(shoe);
        } else {
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 12), this.vat_lieu_dong_thau_phu);
          tip.rotation.z = Math.PI / 2;
          tip.position.set(0.25, 0, depth * 0.5);
          group.add(tip);
        }
        break;
      }

      case 'co_cau_geneva': {
        const r = ct.thong_so.ban_kinh_geneva ?? 64;
        if (ct.thong_so.vai_tro_geneva === 'banh_chu_dong') {
          const r_pin = r * 0.72 * TY_LE_3D;
          const disc = new THREE.Mesh(
            new THREE.CylinderGeometry(r * 0.56 * TY_LE_3D, r * 0.56 * TY_LE_3D, depth, 32),
            mat,
          );
          disc.rotation.x = Math.PI / 2;
          disc.position.z = depth * 0.5;
          disc.castShadow = true;
          group.add(disc);

          const arm = new THREE.Mesh(new THREE.BoxGeometry(r_pin, 0.48, depth * 0.78), mat);
          arm.position.set(r_pin * 0.5, 0, depth * 0.4);
          group.add(arm);

          const pin = new THREE.Mesh(
            new THREE.CylinderGeometry(5.2 * TY_LE_3D, 5.2 * TY_LE_3D, depth * 1.18, 18),
            this.vat_lieu_dong_thau_phu,
          );
          pin.rotation.x = Math.PI / 2;
          pin.position.set(r_pin, 0, depth * 0.55);
          pin.castShadow = true;
          group.add(pin);
        } else {
          const geo = new THREE.ExtrudeGeometry(tao_shape_geneva(ct.thong_so.so_ranh_geneva ?? 4, r), {
            depth,
            ...bevel,
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          group.add(mesh);
        }
        break;
      }

      case 'con_truot': {
        const s = (ct.thong_so.kich_thuoc_khoi ?? 28) * TY_LE_3D;
        const block = new THREE.Mesh(new THREE.BoxGeometry(s * 1.36, s * 0.94, depth), mat);
        block.position.z = depth * 0.5;
        block.castShadow = true;
        block.receiveShadow = true;
        group.add(block);

        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.16, depth + 0.36, 16),
          this.vat_lieu_dong_thau_phu,
        );
        pin.rotation.x = Math.PI / 2;
        pin.position.z = depth * 0.5 + 0.18;
        group.add(pin);

        const dau = ct.thong_so.dau_cong_tac ?? 'khong';
        if (dau !== 'khong') {
          const huong = ct.thong_so.huong_dau_cong_tac ?? 1;
          const len = Math.max(32, ct.thong_so.chieu_dai_dau_cong_tac ?? 64) * TY_LE_3D;
          const x_start = s * 0.68;
          const cum_dau = new THREE.Group();
          cum_dau.position.z = depth * 0.5;
          if (huong === -1) {
            cum_dau.scale.x = -1;
          }

          if (dau === 'luoi_cua') {
            const kep = new THREE.Mesh(
              new THREE.BoxGeometry(0.45, 0.48, depth * 0.68),
              this.vat_lieu_truc,
            );
            kep.position.x = x_start + 0.18;
            cum_dau.add(kep);

            const blade_shape = new THREE.Shape();
            const b_start = x_start + 0.34;
            const b_end = x_start + len;
            blade_shape.moveTo(b_start, 0.24);
            blade_shape.lineTo(b_end, 0.14);
            blade_shape.lineTo(b_end, -0.18);
            const so_rang = Math.max(5, Math.floor((len - 0.4) / 0.34));
            const buoc = (b_end - b_start) / so_rang;
            for (let i = 0; i < so_rang; i++) {
              const rx = b_end - (i + 0.5) * buoc;
              const bx = b_end - (i + 1) * buoc;
              blade_shape.lineTo(rx, -0.38);
              blade_shape.lineTo(bx, -0.18);
            }
            blade_shape.closePath();
            const blade = new THREE.Mesh(
              new THREE.ExtrudeGeometry(blade_shape, {
                depth: Math.max(0.08, depth * 0.18),
                bevelEnabled: false,
              }),
              this.vat_lieu_truc,
            );
            blade.position.z = -Math.max(0.04, depth * 0.09);
            blade.castShadow = true;
            cum_dau.add(blade);
          } else if (dau === 'dau_bua') {
            const shaft_len = len * 0.72;
            const shaft = new THREE.Mesh(
              new THREE.CylinderGeometry(0.16, 0.16, shaft_len, 16),
              this.vat_lieu_truc,
            );
            shaft.rotation.z = Math.PI / 2;
            shaft.position.x = x_start + shaft_len * 0.5;
            shaft.castShadow = true;
            cum_dau.add(shaft);

            const head = new THREE.Mesh(
              new THREE.BoxGeometry(0.72, 1.32, depth * 0.96),
              this.vat_lieu_dong_thau_phu,
            );
            head.position.x = x_start + shaft_len + 0.24;
            head.castShadow = true;
            cum_dau.add(head);
          } else if (dau === 'kim_khau') {
            const chuck = new THREE.Mesh(
              new THREE.CylinderGeometry(0.24, 0.22, 0.62, 18),
              this.vat_lieu_truc,
            );
            chuck.rotation.z = Math.PI / 2;
            chuck.position.x = x_start + 0.28;
            cum_dau.add(chuck);

            const needle_len = Math.max(0.6, len - 0.52);
            const needle = new THREE.Mesh(
              new THREE.ConeGeometry(0.12, needle_len, 14),
              this.vat_lieu_truc,
            );
            needle.rotation.z = -Math.PI / 2;
            needle.position.x = x_start + 0.52 + needle_len * 0.5;
            needle.castShadow = true;
            cum_dau.add(needle);
          } else if (dau === 'thanh_day') {
            const rod_len = Math.max(0.5, len - 0.36);
            const rod = new THREE.Mesh(
              new THREE.CylinderGeometry(0.17, 0.17, rod_len, 16),
              this.vat_lieu_truc,
            );
            rod.rotation.z = Math.PI / 2;
            rod.position.x = x_start + rod_len * 0.5;
            rod.castShadow = true;
            cum_dau.add(rod);

            const pad = new THREE.Mesh(
              new THREE.CylinderGeometry(0.54, 0.54, 0.34, 24),
              this.vat_lieu_dong_thau_phu,
            );
            pad.rotation.z = Math.PI / 2;
            pad.position.x = x_start + rod_len + 0.12;
            pad.castShadow = true;
            cum_dau.add(pad);
          }
          group.add(cum_dau);
        }
        break;
      }

      case 'thanh_noi': {
        const L = ct.thong_so.chieu_dai ?? 120;
        const geo = new THREE.ExtrudeGeometry(tao_shape_thanh(L, 8.2), { depth, ...bevel });
        const bar = new THREE.Mesh(geo, mat);
        bar.castShadow = true;
        bar.receiveShadow = true;
        group.add(bar);

        [0, L * TY_LE_3D].forEach((px) => {
          const bush = new THREE.Mesh(
            new THREE.CylinderGeometry(0.21, 0.21, depth + 0.08, 18),
            this.vat_lieu_dong_thau_phu,
          );
          bush.rotation.x = Math.PI / 2;
          bush.position.set(px, 0, depth * 0.5);
          group.add(bush);
        });
        break;
      }

      case 'tay_quay': {
        const L = ct.thong_so.chieu_dai ?? 55;
        const geo = new THREE.ExtrudeGeometry(tao_shape_thanh(L, 8.6), { depth, ...bevel });
        const bar = new THREE.Mesh(geo, mat);
        bar.castShadow = true;
        bar.receiveShadow = true;
        group.add(bar);

        // Chốt tay quay tự co đúng độ cao: khít mặt thanh truyền khi đang nối, hoặc núm nắm nổi khi tự do
        const z_day = z_info?.z_day_mm ?? 2;
        const z_dinh_chot = z_info?.z_dinh_chot_mm ?? z_day + ct.do_day_mm + 14;
        const dai_chot = Math.max(depth, (z_dinh_chot - z_day) * TY_LE_3D);

        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.15, dai_chot, 16),
          this.vat_lieu_truc,
        );
        stem.rotation.x = Math.PI / 2;
        stem.position.set(L * TY_LE_3D, 0, dai_chot * 0.5);
        group.add(stem);

        if (z_info?.co_thanh_noi_gan_chot) {
          // Phe cài đồng thau mỏng khít mặt trên thanh truyền
          const cap = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.22, 0.08, 18),
            this.vat_lieu_dong_thau_phu,
          );
          cap.rotation.x = Math.PI / 2;
          cap.position.set(L * TY_LE_3D, 0, dai_chot + 0.02);
          group.add(cap);
        } else {
          // Tay nắm đồng thau vươn cao dễ nhận biết khi quay tay trực tiếp
          const knob = new THREE.Mesh(
            new THREE.CylinderGeometry(0.26, 0.22, 0.48, 20),
            this.vat_lieu_dong_thau_phu,
          );
          knob.rotation.x = Math.PI / 2;
          knob.position.set(L * TY_LE_3D, 0, dai_chot - 0.15);
          knob.castShadow = true;
          group.add(knob);
        }
        break;
      }

      default: {
        dung_chi_tiet_3d_bo_sung(ct, group, {
          mat,
          vat_lieu_truc: this.vat_lieu_truc,
          vat_lieu_dong_thau_phu: this.vat_lieu_dong_thau_phu,
          vat_lieu_day_dai: this.vat_lieu_day_dai,
          depth,
          bevel,
        });
        break;
      }
    }

    // Dựng chốt đồng thau dài đúng tầng Z cho mọi cổng chot / chot_doi và cho phép click chọn trực tiếp trong 3D
    if (ct.loai !== 'truc_tron') {
      const z_day = z_info?.z_day_mm ?? 2;
      const z_dinh_chot = z_info?.z_dinh_chot_mm ?? z_day + ct.do_day_mm + 12;
      const dai_chot = Math.max(depth + 0.25, (z_dinh_chot - z_day) * TY_LE_3D);
      const cong_dang_dung = new Set(z_info?.cong_chot_dang_dung ?? []);
      for (const cong of ct.cong_noi) {
        if (cong.loai === 'tam') continue;
        const can_ve_than =
          ct.loai !== 'tay_quay' &&
          ct.loai !== 'thanh_noi' &&
          ct.loai !== 'con_truot' &&
          (cong_dang_dung.has(cong.id) || cong.doc_lap);
        const px = cong.rx * TY_LE_3D;
        const py = -cong.ry * TY_LE_3D;
        const r_pin = cong.ban_kinh_chot ? Math.max(0.11, Math.min(0.32, cong.ban_kinh_chot * TY_LE_3D * 0.7)) : 0.15;
        if (can_ve_than) {
          const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(r_pin, r_pin, dai_chot, 16),
            this.vat_lieu_truc,
          );
          stem.rotation.x = Math.PI / 2;
          stem.position.set(px, py, dai_chot * 0.5);
          stem.userData.chot_ref = { chi_tiet_id: ct.id, cong_id: cong.id };
          this.ds_mesh_chot_3d.push(stem);
          group.add(stem);

          const cap = new THREE.Mesh(
            new THREE.CylinderGeometry(r_pin * 1.45, r_pin * 1.45, 0.08, 18),
            this.vat_lieu_dong_thau_phu,
          );
          cap.rotation.x = Math.PI / 2;
          cap.position.set(px, py, dai_chot + 0.02);
          cap.userData.chot_ref = { chi_tiet_id: ct.id, cong_id: cong.id };
          this.ds_mesh_chot_3d.push(cap);
          group.add(cap);
        } else {
          // Vùng bắt click vô hình nhẹ ngay tại cổng chốt để chọn trực tiếp chốt trên 3D
          const hit = new THREE.Mesh(
            new THREE.SphereGeometry(0.24, 8, 8),
            new THREE.MeshBasicMaterial({ visible: false }),
          );
          hit.position.set(px, py, depth + 0.08);
          hit.userData.chot_ref = { chi_tiet_id: ct.id, cong_id: cong.id };
          this.ds_mesh_chot_3d.push(hit);
          group.add(hit);
        }
      }
    }

    const xoay_x_do = ct.xoay_truc_x_do ?? 0;
    const xoay_y_do = ct.xoay_truc_y_do ?? (ct.lat_mat_3d ? 180 : 0);
    const xoay_z_do = ct.xoay_truc_z_do ?? 0;
    if (ct.loai !== 'truc_tron' && (xoay_x_do !== 0 || xoay_y_do !== 0 || xoay_z_do !== 0)) {
      // Dùng hệ trục 2 lớp để xoay nghiêng/lật đủ 3 trục X, Y, Z đúng tâm hình học
      const outer = new THREE.Group();
      outer.rotation.order = 'XYZ';
      outer.rotation.x = (xoay_x_do * Math.PI) / 180;
      outer.rotation.y = (xoay_y_do * Math.PI) / 180;
      outer.rotation.z = -(xoay_z_do * Math.PI) / 180;
      const spin_wrap = new THREE.Group();
      spin_wrap.name = 'truc_quay_cuc_bo';
      group.position.z = -depth * 0.5;
      spin_wrap.add(group);
      outer.add(spin_wrap);
      return outer;
    }

    return group;
  }

  private xay_dung_lai_scene(du_an: DuAnCoKhi): void {
    const don_nhom = (nhom: THREE.Group) => {
      while (nhom.children.length > 0) {
        const obj = nhom.children[0];
        nhom.remove(obj);
        obj.traverse((child) => {
          if (child instanceof THREE.Mesh && child.geometry) {
            child.geometry.dispose();
          }
        });
      }
    };
    don_nhom(this.nhom_co_cau);
    don_nhom(this.nhom_co_dinh);
    don_nhom(this.nhom_day_dai);
    this.map_mesh.clear();
    this.map_day_dai.clear();
    this.ds_mesh_chot_3d = [];

    // Giải tầng Z chống va chạm TRƯỚC KHI tạo mesh
    this.ket_qua_z = giai_tang_z_chong_va_cham(du_an);

    if (du_an.chi_tiet.length > 0) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const ct of du_an.chi_tiet) {
        minX = Math.min(minX, ct.vi_tri.x);
        maxX = Math.max(maxX, ct.vi_tri.x);
        minY = Math.min(minY, ct.vi_tri.y);
        maxY = Math.max(maxY, ct.vi_tri.y);
      }
      this.tam_ban_ve.set((minX + maxX) * 0.5, (minY + maxY) * 0.5);
    }

    for (const ct of du_an.chi_tiet) {
      const z_info = this.ket_qua_z.chi_tiet[ct.id];
      const group = this.tao_mesh_chi_tiet(ct, z_info);
      this.map_mesh.set(ct.id, group);
      this.nhom_co_cau.add(group);

      if (ct.loai === 'con_truot') {
        const len = (ct.thong_so.chieu_dai_ranh ?? 180) * TY_LE_3D + 0.9;
        const goc = -((ct.thong_so.goc_ranh_do ?? 0) * Math.PI) / 180;
        const rail_grp = new THREE.Group();
        const rail_back = new THREE.Mesh(
          new THREE.BoxGeometry(len, 1.35, 0.18),
          this.vat_lieu_truc,
        );
        rail_back.position.z = -0.1;
        rail_grp.add(rail_back);
        [-0.56, 0.56].forEach((ry) => {
          const bar = new THREE.Mesh(
            new THREE.BoxGeometry(len, 0.16, 0.44),
            this.vat_lieu_dong_thau_phu,
          );
          bar.position.set(0, ry, 0.16);
          rail_grp.add(bar);
        });
        const z_day = (z_info?.z_day_mm ?? 2) * TY_LE_3D;
        rail_grp.position.set(
          (ct.vi_tri.x - this.tam_ban_ve.x) * TY_LE_3D,
          -(ct.vi_tri.y - this.tam_ban_ve.y) * TY_LE_3D,
          z_day,
        );
        rail_grp.rotation.z = goc;
        this.nhom_co_dinh.add(rail_grp);
      }

      if (ct.loai === 'can_day_cam') {
        const goc = -((ct.thong_so.goc_day_do ?? -90) * Math.PI) / 180;
        const z_day = (z_info?.z_day_mm ?? 2) * TY_LE_3D;
        const guide = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.72, 0.56),
          this.vat_lieu_de_bang,
        );
        guide.position.set(
          (ct.vi_tri.x - this.tam_ban_ve.x) * TY_LE_3D + Math.cos(goc) * 1.4,
          -(ct.vi_tri.y - this.tam_ban_ve.y) * TY_LE_3D + Math.sin(goc) * 1.4,
          z_day + 0.18,
        );
        guide.rotation.z = goc;
        this.nhom_co_dinh.add(guide);
      }
    }

    // Dựng dây đai đúng cao độ Z của puly chủ động
    for (const rb of du_an.rang_buoc) {
      if (rb.loai !== 'day_dai') continue;
      const cta = du_an.chi_tiet.find((c) => c.id === tach_tham_chieu(rb.a).chi_tiet_id);
      const ctb = du_an.chi_tiet.find((c) => c.id === tach_tham_chieu(rb.b).chi_tiet_id);
      if (!cta || !ctb) continue;
      const r1 = (cta.thong_so.duong_kinh_puly ?? 70) / 2 - 2;
      const r2 = (ctb.thong_so.duong_kinh_puly ?? 70) / 2 - 2;
      const pts = tao_diem_vong_day_dai(cta.vi_tri, r1, ctb.vi_tri, r2, rb.kieu_day_dai ?? 'thang', 22);
      if (pts.length < 3) continue;

      const shape = new THREE.Shape();
      pts.forEach((p, idx) => {
        const px = (p.x - this.tam_ban_ve.x) * TY_LE_3D;
        const py = -(p.y - this.tam_ban_ve.y) * TY_LE_3D;
        if (idx === 0) shape.moveTo(px, py);
        else shape.lineTo(px, py);
      });
      shape.closePath();

      const inner = new THREE.Path();
      const d_pts = tao_diem_vong_day_dai(cta.vi_tri, Math.max(4, r1 - 3.6), ctb.vi_tri, Math.max(4, r2 - 3.6), rb.kieu_day_dai ?? 'thang', 22);
      if (d_pts.length >= 3 && (rb.kieu_day_dai ?? 'thang') === 'thang') {
        d_pts.forEach((p, idx) => {
          const px = (p.x - this.tam_ban_ve.x) * TY_LE_3D;
          const py = -(p.y - this.tam_ban_ve.y) * TY_LE_3D;
          if (idx === 0) inner.moveTo(px, py);
          else inner.lineTo(px, py);
        });
        inner.closePath();
        shape.holes.push(inner);
      }

      const z_a = this.ket_qua_z.chi_tiet[cta.id];
      const z_mid = ((z_a?.z_day_mm ?? 2) + (z_a?.z_dinh_mm ?? 14)) * 0.5 * TY_LE_3D;

      const geo =
        (rb.kieu_day_dai ?? 'thang') === 'thang'
          ? new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: false })
          : new THREE.TubeGeometry(
              new THREE.CatmullRomCurve3(
                pts.map((p) => new THREE.Vector3((p.x - this.tam_ban_ve.x) * TY_LE_3D, -(p.y - this.tam_ban_ve.y) * TY_LE_3D, 0)),
                true,
              ),
              96,
              0.085,
              8,
              true,
            );
      const belt = new THREE.Mesh(geo, this.vat_lieu_day_dai);
      belt.position.z = (rb.kieu_day_dai ?? 'thang') === 'thang' ? z_mid - 0.17 : z_mid;
      belt.castShadow = true;
      this.map_day_dai.set(rb.id, belt);
      this.nhom_day_dai.add(belt);
    }
  }

  public dong_bo_trang_thai(
    du_an: DuAnCoKhi,
    dong_hoc: KetQuaDongHoc,
    lich_su_quy_dao: Record<string, ToaDo2D[]>,
    va_cham_thuc_te?: CapVaChamThucTe[],
  ): void {
    const chu_ky = this.tinh_chu_ky(du_an);
    if (chu_ky !== this.chieu_ky_luc) {
      this.chieu_ky_luc = chu_ky;
      this.xay_dung_lai_scene(du_an);
    }

    const now = performance.now();
    const dt = Math.min(0.1, (now - this.last_time) / 1000);
    this.last_time = now;
    this.phan_lop_hien_tai = THREE.MathUtils.damp(
      this.phan_lop_hien_tai,
      this.phan_lop_muc_tieu,
      7.5,
      dt,
    );

    const bu_tach_lop = this.phan_lop_hien_tai * 1.4;

    for (const ct of du_an.chi_tiet) {
      const grp = this.map_mesh.get(ct.id);
      const kq = dong_hoc.chi_tiet[ct.id];
      const z_info = this.ket_qua_z?.chi_tiet[ct.id];
      if (!grp || !kq) continue;

      const z_base_mm = z_info?.z_day_mm ?? 0;
      const depth = Math.max(0.18, ct.do_day_mm * TY_LE_3D);
      const z_pos =
        ct.loai === 'truc_tron'
          ? 0
          : z_base_mm * TY_LE_3D + ct.lop_z * bu_tach_lop;

      // Giữ góc đứng ổn định cho các cơ cấu thân cố định (chỉ xoay theo góc lắp pha)
      const la_than_co_dinh =
        ct.loai === 'cam_tru_ranh' ||
        ct.loai === 'bo_dieu_toc_watt' ||
        ct.loai === 'khop_thoat_neo' ||
        ct.loai === 'truc_vit_banh_vit';
      const goc_quay_z = la_than_co_dinh ? -ct.goc_pha_rad : -kq.goc_rad;

      const spin_wrap = grp.getObjectByName('truc_quay_cuc_bo');
      if (spin_wrap) {
        grp.position.set(
          (kq.x - this.tam_ban_ve.x) * TY_LE_3D,
          -(kq.y - this.tam_ban_ve.y) * TY_LE_3D,
          z_pos + depth * 0.5,
        );
        grp.rotation.z = 0;
        spin_wrap.rotation.z = goc_quay_z;
      } else {
        grp.position.set(
          (kq.x - this.tam_ban_ve.x) * TY_LE_3D,
          -(kq.y - this.tam_ban_ve.y) * TY_LE_3D,
          z_pos,
        );
        grp.rotation.z = goc_quay_z;
      }

      if (ct.loai === 'lo_xo' && kq.chieu_dai_thuc_mm !== undefined) {
        const l_goc = Math.max(10, ct.thong_so.chieu_dai_lo_xo ?? 76);
        grp.scale.x = Math.max(0.25, Math.min(3.5, kq.chieu_dai_thuc_mm / l_goc));
      } else {
        grp.scale.x = 1;
      }

      // Đồng bộ các bộ phận trượt / lắc động bên trong 22 chi tiết bổ sung
      if (ct.loai === 'vit_me_dai_oc' || ct.loai === 'xy_lanh_piston' || ct.loai === 'van_truot') {
        const moving = grp.getObjectByName('dich_chuyen_group');
        if (moving) {
          const max_d =
            ct.loai === 'vit_me_dai_oc'
              ? (ct.thong_so.chieu_dai_vit ?? 136) * 0.35
              : ct.loai === 'xy_lanh_piston'
              ? (ct.thong_so.hanh_trinh_mm ?? 64) * 0.35
              : (ct.thong_so.hanh_trinh_mm ?? 36) * 0.4;
          const dich = Math.max(-max_d, Math.min(max_d, kq.dich_chuyen_mm ?? 0));
          moving.position.x = dich * TY_LE_3D;
        }
      } else if (ct.loai === 'khop_thoat_neo') {
        const osc = grp.getObjectByName('osc_group');
        if (osc) osc.rotation.z = -(kq.trang_thai_phu ?? 0);
      } else if (ct.loai === 'cam_tru_ranh') {
        const pin = grp.getObjectByName('cam_pin');
        if (pin) {
          const len_cam = ct.thong_so.chieu_dai_cam_tru ?? 92;
          pin.position.x = Math.sin(kq.goc_rad) * len_cam * 0.28 * TY_LE_3D;
        }
      } else if (ct.loai === 'truc_vit_banh_vit') {
        const so_dau_moi = Math.max(1, ct.thong_so.so_dau_moi ?? 1);
        const so_rang = Math.max(4, ct.thong_so.so_rang ?? 20);
        const ty_so = so_dau_moi / so_rang;
        const wheel_spin = grp.getObjectByName('worm_wheel_spin');
        if (wheel_spin) {
          wheel_spin.rotation.z = -(kq.goc_rad - ct.goc_pha_rad) * ty_so;
        }
        const worm_shaft_spin = grp.getObjectByName('worm_shaft_spin');
        if (worm_shaft_spin) {
          worm_shaft_spin.rotation.x = kq.goc_rad - ct.goc_pha_rad;
        }
        const threads_grp = grp.getObjectByName('worm_threads_group');
        if (threads_grp) {
          const pha_ren = (((kq.goc_rad - ct.goc_pha_rad) / (Math.PI * 2)) % 1 + 1) % 1;
          threads_grp.position.x = (pha_ren - 0.5) * 0.32;
        }
      } else if (ct.loai === 'bo_dieu_toc_watt') {
        const mo = kq.duoc_dan_dong ? (kq.trang_thai_phu ?? 0.08) : 0.08;
        const r_mo = (22 + mo * 24) * TY_LE_3D;
        const y_qua = (8 + mo * 10) * TY_LE_3D;
        const y_top = 36 * TY_LE_3D;
        const y_col = -28 * TY_LE_3D;
        const z_mid = Math.max(0.18, ct.do_day_mm * TY_LE_3D) * 0.5;
        const up = new THREE.Vector3(0, 1, 0);
        const dat_thanh = (ten: string, p1: THREE.Vector3, p2: THREE.Vector3) => {
          const obj = grp.getObjectByName(ten);
          if (!obj) return;
          const dir = new THREE.Vector3().subVectors(p2, p1);
          const len = Math.max(0.01, dir.length());
          obj.position.copy(p1).addScaledVector(dir, 0.5);
          obj.scale.set(1, len, 1);
          obj.quaternion.setFromUnitVectors(up, dir.normalize());
        };
        const p_top = new THREE.Vector3(0, y_top, z_mid);
        const p_col = new THREE.Vector3(0, y_col, z_mid);
        const p_bl = new THREE.Vector3(-r_mo, y_qua, z_mid);
        const p_br = new THREE.Vector3(r_mo, y_qua, z_mid);
        const bl = grp.getObjectByName('watt_ball_l');
        const br = grp.getObjectByName('watt_ball_r');
        const col = grp.getObjectByName('watt_collar');
        if (bl) bl.position.copy(p_bl);
        if (br) br.position.copy(p_br);
        if (col) col.position.set(0, -27 * TY_LE_3D, z_mid);
        dat_thanh('watt_arm_tl', p_top, p_bl);
        dat_thanh('watt_arm_tr', p_top, p_br);
        dat_thanh('watt_arm_bl', p_bl, p_col);
        dat_thanh('watt_arm_br', p_br, p_col);
      }
    }

    // Dây đai chạy theo độ tách lớp
    this.map_day_dai.forEach((belt, rb_id) => {
      const rb = du_an.rang_buoc.find((r) => r.id === rb_id);
      const a_id = rb ? tach_tham_chieu(rb.a).chi_tiet_id : '';
      const ct_a = du_an.chi_tiet.find((c) => c.id === a_id);
      const z_a = this.ket_qua_z?.chi_tiet[a_id];
      const z_mid = ((z_a?.z_day_mm ?? 2) + (z_a?.z_dinh_mm ?? 14)) * 0.5 * TY_LE_3D;
      belt.position.z =
        ((rb?.kieu_day_dai ?? 'thang') === 'thang' ? z_mid - 0.17 : z_mid) +
        (ct_a?.lop_z ?? 1) * bu_tach_lop;
    });

    // Đường quỹ đạo đặt hẳn phía trước cao độ lớn nhất để không bao giờ cắt xuyên tay đòn
    if (this.hien_quy_dao) {
      const mau = [0x0b63b6, 0xb47012, 0x1d7a56, 0x9d3b68];
      const refs_hien_co = new Set<string>();
      const z_line = (this.ket_qua_z?.z_mat_truoc_mm ?? 26) * TY_LE_3D + bu_tach_lop * 2.5;
      Object.entries(lich_su_quy_dao).forEach(([ref, pts], idx) => {
        if (pts.length < 2) return;
        refs_hien_co.add(ref);
        let line = this.map_quy_dao.get(ref);
        if (!line) {
          const geo = new THREE.BufferGeometry();
          const mat = new THREE.LineBasicMaterial({ color: mau[idx % mau.length] });
          line = new THREE.Line(geo, mat);
          this.map_quy_dao.set(ref, line);
          this.nhom_quy_dao.add(line);
        }
        const arr = new Float32Array(pts.length * 3);
        for (let i = 0; i < pts.length; i++) {
          arr[i * 3] = (pts[i].x - this.tam_ban_ve.x) * TY_LE_3D;
          arr[i * 3 + 1] = -(pts[i].y - this.tam_ban_ve.y) * TY_LE_3D;
          arr[i * 3 + 2] = z_line;
        }
        line.geometry.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        line.geometry.computeBoundingSphere();
      });

      this.map_quy_dao.forEach((line, ref) => {
        if (!refs_hien_co.has(ref)) {
          line.geometry.dispose();
          this.nhom_quy_dao.remove(line);
          this.map_quy_dao.delete(ref);
        }
      });
    }

    // Hiển thị các vòng cảnh báo đỏ tại điểm va chạm vật rắn cùng lớp Z & các khớp/chi tiết đang bị kẹt ràng buộc
    const diem_do: Array<{ x: number; y: number; z_mm: number; scale_goc: number }> = [];
    const ds_vc = va_cham_thuc_te ?? [];
    for (const vc of ds_vc) {
      diem_do.push({
        x: vc.diem_va_cham.x,
        y: vc.diem_va_cham.y,
        z_mm: vc.z_giao_mm + 1.8,
        scale_goc: 1,
      });
    }
    const id_da_ve_ket = new Set<string>();
    for (const cd of dong_hoc.chan_doan_ket) {
      if (cd.nghiem_trong !== 'ket') continue;
      if (cd.diem_ket) {
        const ref_id = cd.chi_tiet_ids[0];
        const z_info_ref = ref_id ? this.ket_qua_z?.chi_tiet[ref_id] : undefined;
        diem_do.push({
          x: cd.diem_ket.x,
          y: cd.diem_ket.y,
          z_mm: (z_info_ref?.z_dinh_mm ?? 18) + 2.5,
          scale_goc: 1.55,
        });
      }
      for (const cid of cd.chi_tiet_ids) {
        if (id_da_ve_ket.has(cid)) continue;
        id_da_ve_ket.add(cid);
        const kq_c = dong_hoc.chi_tiet[cid];
        const z_c = this.ket_qua_z?.chi_tiet[cid];
        if (!kq_c) continue;
        diem_do.push({
          x: kq_c.x,
          y: kq_c.y,
          z_mm: (z_c?.z_dinh_mm ?? 16) + 1.5,
          scale_goc: 1.2,
        });
      }
    }

    while (this.ds_marker_va_cham.length < diem_do.length) {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.065, 10, 24),
        this.vat_lieu_va_cham,
      );
      mesh.renderOrder = 10;
      this.nhom_va_cham.add(mesh);
      this.ds_marker_va_cham.push(mesh);
    }
    const pulse = 1 + 0.16 * Math.sin(now * 0.01);
    for (let i = 0; i < this.ds_marker_va_cham.length; i++) {
      const m = this.ds_marker_va_cham[i];
      if (i < diem_do.length) {
        const d = diem_do[i];
        m.visible = true;
        m.position.set(
          (d.x - this.tam_ban_ve.x) * TY_LE_3D,
          -(d.y - this.tam_ban_ve.y) * TY_LE_3D,
          d.z_mm * TY_LE_3D + this.phan_lop_hien_tai * 1.4,
        );
        m.scale.setScalar(d.scale_goc * pulse);
      } else {
        m.visible = false;
      }
    }

    // Cập nhật vòng sáng xanh đánh dấu chốt đang chọn trong 3D
    if (this.chot_chon) {
      const kq_ch = dong_hoc.chi_tiet[this.chot_chon.chi_tiet_id];
      const pt_ch = kq_ch?.cong_the_gioi[this.chot_chon.cong_id];
      const z_ch = this.ket_qua_z?.chi_tiet[this.chot_chon.chi_tiet_id];
      if (pt_ch) {
        this.ring_chot_chon.visible = true;
        this.ring_chot_chon.position.set(
          (pt_ch.x - this.tam_ban_ve.x) * TY_LE_3D,
          -(pt_ch.y - this.tam_ban_ve.y) * TY_LE_3D,
          ((z_ch?.z_dinh_chot_mm ?? z_ch?.z_dinh_mm ?? 14) + 1.4) * TY_LE_3D + bu_tach_lop,
        );
      } else {
        this.ring_chot_chon.visible = false;
      }
    } else {
      this.ring_chot_chon.visible = false;
    }

    // Đồng bộ dây thừng / cáp ròng rọc 3D thực tế theo đúng điểm uốn ròng rọc
    const id_day_hien = new Set<string>();
    const map_day_kq = dong_hoc.day_thung ?? {};
    for (const day of du_an.day_thung ?? []) {
      const kq_day = map_day_kq[day.id];
      const pts3 = kq_day?.diem_duong_day_3d ?? [];
      if (pts3.length < 2) continue;
      id_day_hien.add(day.id);
      const mau = kq_day?.bi_loi
        ? 0xc43b29
        : day.da_khoa === false
        ? 0x94a3b8
        : kq_day?.cang_day
        ? 0x1e293b
        : 0xd97706;
      let line = this.map_day_thung.get(day.id);
      if (!line) {
        const geo = new THREE.BufferGeometry();
        const mat = new THREE.LineBasicMaterial({ color: mau });
        line = new THREE.Line(geo, mat);
        this.map_day_thung.set(day.id, line);
        this.nhom_day_thung.add(line);
      }
      (line.material as THREE.LineBasicMaterial).color.setHex(mau);
      const arr = new Float32Array(pts3.length * 3);
      for (let i = 0; i < pts3.length; i++) {
        arr[i * 3] = (pts3[i].x - this.tam_ban_ve.x) * TY_LE_3D;
        arr[i * 3 + 1] = -(pts3[i].y - this.tam_ban_ve.y) * TY_LE_3D;
        arr[i * 3 + 2] = pts3[i].z * TY_LE_3D + bu_tach_lop * 0.5;
      }
      line.geometry.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      line.geometry.computeBoundingSphere();
    }
    this.map_day_thung.forEach((line, id) => {
      if (!id_day_hien.has(id)) {
        line.geometry.dispose();
        this.nhom_day_thung.remove(line);
        this.map_day_thung.delete(id);
      }
    });
  }

  public ve_mot_khung(): void {
    if (this.da_huy) return;
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  public chup_anh_png(): string {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }

  public lay_canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  public la_software_gl(): boolean {
    return this.is_software_gl;
  }

  public huy(): void {
    this.da_huy = true;
    this.controls.dispose();
    this.textures.forEach((t) => t.dispose());
    this.map_vat_lieu.forEach((m) => m.dispose());
    this.vat_lieu_truc.dispose();
    this.vat_lieu_dong_thau_phu.dispose();
    this.vat_lieu_day_dai.dispose();
    this.vat_lieu_de_bang.dispose();
    this.vat_lieu_va_cham.dispose();
    this.ds_marker_va_cham.forEach((m) => m.geometry.dispose());
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
