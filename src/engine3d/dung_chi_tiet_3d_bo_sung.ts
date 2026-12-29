import * as THREE from 'three';
import { tinh_ban_kinh_chia_banh_rang, type ChiTietCoKhi } from '../cokhi/kieu_du_lieu';

const TY_LE_3D = 0.04;

export interface NguCanhDung3D {
  mat: THREE.MeshStandardMaterial;
  vat_lieu_truc: THREE.MeshStandardMaterial;
  vat_lieu_dong_thau_phu: THREE.MeshStandardMaterial;
  vat_lieu_day_dai: THREE.MeshStandardMaterial;
  depth: number;
  bevel: { bevelEnabled: boolean; bevelThickness: number; bevelSize: number; bevelSegments: number };
}

function tao_shape_thanh_nho(L: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  s.absarc(0, 0, r, Math.PI * 0.5, Math.PI * 1.5, false);
  s.lineTo(L, -r);
  s.absarc(L, 0, r, -Math.PI * 0.5, Math.PI * 0.5, false);
  s.closePath();
  return s;
}

// Dựng hình khối 3D tham số bằng Three.js cho 22 chi tiết lõi bổ sung
// Quy ước trục: 2D (x, y) với +Y hướng xuống -> 3D (x * TY_LE_3D, -y * TY_LE_3D)
export function dung_chi_tiet_3d_bo_sung(
  ct: ChiTietCoKhi,
  group: THREE.Group,
  ctx: NguCanhDung3D,
): boolean {
  const { mat, vat_lieu_truc, vat_lieu_dong_thau_phu, vat_lieu_day_dai, depth, bevel } = ctx;
  const ts = ct.thong_so;

  switch (ct.loai) {
    case 'chot_ham_coc': {
      const s = new THREE.Shape();
      s.moveTo(-0.24, 0.24);
      s.lineTo(1.36, 0.16);
      s.lineTo(1.76, 0);
      s.lineTo(1.36, -0.24);
      s.lineTo(-0.24, -0.24);
      s.closePath();
      const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: depth * 0.85, ...bevel }), mat);
      mesh.castShadow = true;
      group.add(mesh);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, depth + 0.22, 16), vat_lieu_dong_thau_phu);
      pin.rotation.x = Math.PI / 2;
      pin.position.z = depth * 0.45;
      group.add(pin);
      const mui = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, depth + 0.18, 14),
        ts.che_do_ham_coc === 'mo_khoa' ? vat_lieu_truc : vat_lieu_dong_thau_phu,
      );
      mui.rotation.x = Math.PI / 2;
      mui.position.set(42 * TY_LE_3D, 0, depth * 0.45);
      group.add(mui);
      return true;
    }

    case 'don_bay': {
      const L = Math.max(40, ts.chieu_dai ?? 100) * TY_LE_3D;
      const ln = Math.max(25, ts.chieu_dai_nhanh ?? 56) * TY_LE_3D;
      const kieu = ts.kieu_don_bay ?? 'chu_l';
      const r = 0.32;
      if (kieu === 'thang') {
        const bar = new THREE.Mesh(new THREE.ExtrudeGeometry(tao_shape_thanh_nho(L, r), { depth, ...bevel }), mat);
        bar.position.x = -L * 0.5;
        bar.castShadow = true;
        group.add(bar);
      } else if (kieu === 'chu_l') {
        const b1 = new THREE.Mesh(new THREE.ExtrudeGeometry(tao_shape_thanh_nho(L * 0.6, r), { depth, ...bevel }), mat);
        b1.castShadow = true;
        group.add(b1);
        const b2 = new THREE.Mesh(new THREE.ExtrudeGeometry(tao_shape_thanh_nho(ln, r), { depth, ...bevel }), mat);
        b2.rotation.z = Math.PI / 2;
        b2.castShadow = true;
        group.add(b2);
      } else {
        const b1 = new THREE.Mesh(new THREE.ExtrudeGeometry(tao_shape_thanh_nho(L, r), { depth, ...bevel }), mat);
        b1.position.x = -L * 0.5;
        b1.castShadow = true;
        group.add(b1);
        const b2 = new THREE.Mesh(new THREE.ExtrudeGeometry(tao_shape_thanh_nho(ln, r), { depth, ...bevel }), mat);
        b2.rotation.z = Math.PI / 2;
        b2.castShadow = true;
        group.add(b2);
      }
      ct.cong_noi.forEach((c) => {
        const bush = new THREE.Mesh(
          new THREE.CylinderGeometry(c.id === 'tam' ? 0.2 : 0.16, c.id === 'tam' ? 0.2 : 0.16, depth + 0.16, 16),
          c.id === 'tam' ? vat_lieu_dong_thau_phu : vat_lieu_truc,
        );
        bush.rotation.x = Math.PI / 2;
        bush.position.set(c.rx * TY_LE_3D, -c.ry * TY_LE_3D, depth * 0.5);
        group.add(bush);
      });
      return true;
    }

    case 'con_lan_cang_dai':
    case 'rong_roc_cap':
    case 'banh_ma_sat': {
      const r = Math.max(0.45, ((ts.duong_kinh_puly ?? 56) / 2) * TY_LE_3D);
      const pts =
        ct.loai === 'banh_ma_sat'
          ? [new THREE.Vector2(r * 0.18, -depth * 0.5), new THREE.Vector2(r, -depth * 0.5), new THREE.Vector2(r, depth * 0.5), new THREE.Vector2(r * 0.18, depth * 0.5)]
          : [
              new THREE.Vector2(r * 0.18, -depth * 0.5),
              new THREE.Vector2(r, -depth * 0.5),
              new THREE.Vector2(r, -depth * 0.25),
              new THREE.Vector2(r * 0.82, 0),
              new THREE.Vector2(r, depth * 0.25),
              new THREE.Vector2(r, depth * 0.5),
              new THREE.Vector2(r * 0.18, depth * 0.5),
            ];
      const geo = new THREE.LatheGeometry(pts, 36);
      geo.rotateX(Math.PI / 2);
      const m = new THREE.Mesh(geo, ct.loai === 'banh_ma_sat' ? vat_lieu_day_dai : mat);
      m.position.z = depth * 0.5;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      if (ct.loai === 'banh_ma_sat') {
        const inner = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.24, r - 0.24, depth + 0.04, 30), mat);
        inner.rotation.x = Math.PI / 2;
        inner.position.z = depth * 0.5;
        group.add(inner);
        const mark = new THREE.Mesh(new THREE.BoxGeometry(r * 0.72, 0.1, depth + 0.1), vat_lieu_dong_thau_phu);
        mark.position.set(r * 0.36, 0, depth * 0.5);
        group.add(mark);
      }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.28, r * 0.28, depth + 0.14, 18), vat_lieu_dong_thau_phu);
      hub.rotation.x = Math.PI / 2;
      hub.position.z = depth * 0.5;
      group.add(hub);
      if (ct.loai === 'rong_roc_cap') {
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, depth + 0.24, 14), vat_lieu_dong_thau_phu);
        pin.rotation.x = Math.PI / 2;
        pin.position.set(r * 0.55, 0, depth * 0.5 + 0.08);
        group.add(pin);
        const di_dong = ts.kieu_rong_roc === 'di_dong';
        const clevis = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, r + 0.35, depth + 0.18),
          di_dong ? new THREE.MeshStandardMaterial({ color: 0x0b63b6, metalness: 0.55, roughness: 0.35 }) : vat_lieu_truc,
        );
        clevis.position.set(0, di_dong ? -(r + 0.2) * 0.5 : (r + 0.2) * 0.5, depth * 0.5);
        group.add(clevis);
      }
      return true;
    }

    case 'vat_nang': {
      const w = (ts.rong_vat_mm ?? 34) * TY_LE_3D;
      const h = (ts.cao_vat_mm ?? 36) * TY_LE_3D;
      const shape = new THREE.Shape();
      shape.moveTo(-w * 0.36, h * 0.5);
      shape.lineTo(w * 0.36, h * 0.5);
      shape.lineTo(w * 0.52, -h * 0.5);
      shape.lineTo(-w * 0.52, -h * 0.5);
      shape.closePath();
      const body = new THREE.Mesh(
        new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 2 }),
        mat,
      );
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 18), vat_lieu_truc);
      hook.position.set(0, h * 0.5 + 0.16, depth * 0.5);
      hook.castShadow = true;
      group.add(hook);
      return true;
    }

    case 'banh_rang_khuyet': {
      const z = Math.max(8, ts.so_rang ?? 18);
      const m = ts.mo_dun ?? 4;
      const r_pitch = tinh_ban_kinh_chia_banh_rang(ct);
      const r_add = (r_pitch + m * 0.92) * TY_LE_3D;
      const r_ded = Math.max(6, r_pitch - m * 1.15) * TY_LE_3D;
      const cung = ((ts.goc_cung_rang_do ?? 140) * Math.PI) / 180;
      const n = Math.max(2, Math.round((z * cung) / (Math.PI * 2)));
      const step = (Math.PI * 2) / z;
      const shape = new THREE.Shape();
      for (let i = 0; i < n; i++) {
        const base = i * step;
        const a1 = base - step * 0.34;
        const a2 = base - step * 0.19;
        const a3 = base + step * 0.19;
        const a4 = base + step * 0.34;
        if (i === 0) shape.moveTo(r_ded * Math.cos(a1), -r_ded * Math.sin(a1));
        else shape.lineTo(r_ded * Math.cos(a1), -r_ded * Math.sin(a1));
        shape.lineTo(r_add * Math.cos(a2), -r_add * Math.sin(a2));
        shape.lineTo(r_add * Math.cos(a3), -r_add * Math.sin(a3));
        shape.lineTo(r_ded * Math.cos(a4), -r_ded * Math.sin(a4));
      }
      shape.absarc(0, 0, r_ded, -(n * step - step * 0.34), step * 0.34, true);
      shape.closePath();
      const hole = new THREE.Path();
      hole.absarc(0, 0, 0.18, 0, Math.PI * 2, true);
      shape.holes.push(hole);
      const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, ...bevel }), mat);
      mesh.castShadow = true;
      group.add(mesh);

      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, depth + 0.24, 14), vat_lieu_dong_thau_phu);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(r_pitch * 0.6 * TY_LE_3D, 0, depth * 0.5 + 0.1);
      group.add(pin);
      return true;
    }

    case 'banh_rang_ellip': {
      const z = Math.max(10, ts.so_rang ?? 20);
      const r_tb = tinh_ban_kinh_chia_banh_rang(ct) * TY_LE_3D;
      const ti_le = Math.max(1.1, Math.min(1.8, ts.ti_le_elip ?? 1.38));
      const rx = r_tb * Math.sqrt(ti_le);
      const ry = r_tb / Math.sqrt(ti_le);
      const shape = new THREE.Shape();
      for (let i = 0; i < z; i++) {
        const a = (i / z) * Math.PI * 2;
        const a2 = ((i + 0.5) / z) * Math.PI * 2;
        if (i === 0) shape.moveTo((rx + 0.13) * Math.cos(a), -(ry + 0.13) * Math.sin(a));
        else shape.lineTo((rx + 0.13) * Math.cos(a), -(ry + 0.13) * Math.sin(a));
        shape.lineTo((rx - 0.1) * Math.cos(a2), -(ry - 0.1) * Math.sin(a2));
      }
      shape.closePath();
      const hole = new THREE.Path();
      hole.absarc(0, 0, 0.16, 0, Math.PI * 2, true);
      shape.holes.push(hole);
      const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, ...bevel }), mat);
      mesh.castShadow = true;
      group.add(mesh);

      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, depth + 0.24, 14), vat_lieu_dong_thau_phu);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(r_tb * 0.6, 0, depth * 0.5 + 0.1);
      group.add(pin);
      return true;
    }

    case 'banh_xich': {
      const z = Math.max(8, ts.so_rang ?? 16);
      const m = ts.mo_dun ?? 4;
      const r_pitch = tinh_ban_kinh_chia_banh_rang(ct) * TY_LE_3D;
      const r_tip = r_pitch + m * 0.7 * TY_LE_3D;
      const r_root = Math.max(0.3, r_pitch - m * 1.15 * TY_LE_3D);
      const step = (Math.PI * 2) / z;
      const shape = new THREE.Shape();
      for (let i = 0; i < z; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.25;
        const a2 = a0 + step * 0.5;
        const a3 = a0 + step * 0.75;
        if (i === 0) shape.moveTo(r_tip * Math.cos(a0), -r_tip * Math.sin(a0));
        else shape.lineTo(r_tip * Math.cos(a0), -r_tip * Math.sin(a0));
        shape.lineTo(r_root * Math.cos(a1), -r_root * Math.sin(a1));
        shape.lineTo(r_root * Math.cos(a2), -r_root * Math.sin(a2));
        shape.lineTo(r_tip * Math.cos(a3), -r_tip * Math.sin(a3));
      }
      shape.closePath();
      const hole = new THREE.Path();
      hole.absarc(0, 0, 0.16, 0, Math.PI * 2, true);
      shape.holes.push(hole);
      const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: depth * 0.85, ...bevel }), mat);
      mesh.castShadow = true;
      group.add(mesh);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(r_pitch * 0.3, r_pitch * 0.3, depth + 0.08, 20), vat_lieu_truc);
      hub.rotation.x = Math.PI / 2;
      hub.position.z = depth * 0.45;
      group.add(hub);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, depth + 0.22, 14), vat_lieu_dong_thau_phu);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(r_pitch * 0.6, 0, depth * 0.5 + 0.08);
      group.add(pin);
      return true;
    }

    case 'bo_hanh_tinh': {
      const m = ts.mo_dun ?? 3.5;
      const zs = ts.so_rang_mat_troi ?? 12;
      const zp = ts.so_rang_hanh_tinh ?? 10;
      const n_ht = Math.max(2, Math.min(4, ts.so_hanh_tinh ?? 3));
      const rs = m * zs * 0.5 * TY_LE_3D;
      const rp = m * zp * 0.5 * TY_LE_3D;
      const r_can = rs + rp;
      const r_vanh = r_can + rp + 0.28;

      const ringShape = new THREE.Shape();
      ringShape.absarc(0, 0, r_vanh, 0, Math.PI * 2, false);
      const inner = new THREE.Path();
      inner.absarc(0, 0, r_can + rp + 0.04, 0, Math.PI * 2, true);
      ringShape.holes.push(inner);
      const ring = new THREE.Mesh(new THREE.ExtrudeGeometry(ringShape, { depth, ...bevel }), vat_lieu_truc);
      ring.castShadow = true;
      group.add(ring);

      const sun = new THREE.Mesh(new THREE.CylinderGeometry(rs, rs, depth + 0.08, 24), mat);
      sun.rotation.x = Math.PI / 2;
      sun.position.z = depth * 0.5;
      sun.castShadow = true;
      group.add(sun);

      const mat_hanh_tinh = new THREE.MeshStandardMaterial({ color: 0x4f8fc4, metalness: 0.72, roughness: 0.34 });
      for (let i = 0; i < n_ht; i++) {
        const a = (i / n_ht) * Math.PI * 2;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(r_can, 0.2, depth * 0.45), vat_lieu_truc);
        arm.position.set(Math.cos(a) * r_can * 0.5, -Math.sin(a) * r_can * 0.5, depth * 0.25);
        arm.rotation.z = -a;
        group.add(arm);

        const p = new THREE.Mesh(new THREE.CylinderGeometry(rp, rp, depth * 0.92, 20), mat_hanh_tinh);
        p.rotation.x = Math.PI / 2;
        p.position.set(Math.cos(a) * r_can, -Math.sin(a) * r_can, depth * 0.5);
        p.castShadow = true;
        group.add(p);
      }
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, depth + 0.24, 14), vat_lieu_dong_thau_phu);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(r_can, 0, depth * 0.5 + 0.08);
      group.add(pin);
      return true;
    }

    case 'khop_thoat_neo': {
      // Tạo nhóm con để dao động lắc nhịp đúng theo trạng thái phụ từ bộ giải 2D
      const osc = new THREE.Group();
      osc.name = 'osc_group';
      const s = new THREE.Shape();
      // Đồng bộ 1:1 từ 2D: vòm hướng lên trên (+Y 3D), thân neo hướng xuống (-Y 3D)
      s.moveTo(-1.2, 0.16);
      s.quadraticCurveTo(0, 1.04, 1.2, 0.16);
      s.lineTo(0.88, -0.16);
      s.quadraticCurveTo(0, 0.56, -0.88, -0.16);
      s.closePath();
      const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, ...bevel }), mat);
      mesh.castShadow = true;
      osc.add(mesh);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 58 * TY_LE_3D, 14), vat_lieu_truc);
      rod.position.set(0, -13 * TY_LE_3D, depth * 0.5);
      osc.add(rod);
      const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, depth + 0.16, 14), vat_lieu_truc);
      pivot.rotation.x = Math.PI / 2;
      pivot.position.set(0, 14 * TY_LE_3D, depth * 0.5);
      osc.add(pivot);
      const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, depth + 0.16, 14), vat_lieu_dong_thau_phu);
      bob.rotation.x = Math.PI / 2;
      bob.position.set(0, -40 * TY_LE_3D, depth * 0.5);
      osc.add(bob);
      group.add(osc);
      return true;
    }

    case 'ly_hop_voc': {
      const r = Math.max(0.7, ((ts.duong_kinh_puly ?? 58) / 2) * TY_LE_3D);
      const dong = ts.dang_dong_khop !== false;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth * 0.55, 28), mat);
      base.rotation.x = Math.PI / 2;
      base.position.z = depth * 0.28;
      base.castShadow = true;
      group.add(base);
      const n = Math.max(2, Math.min(6, ts.so_vau ?? 4));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const dog = new THREE.Mesh(
          new THREE.BoxGeometry(r * 0.42, 0.36, depth * 0.55),
          dong ? vat_lieu_dong_thau_phu : vat_lieu_truc,
        );
        dog.position.set(Math.cos(a) * r * 0.62, -Math.sin(a) * r * 0.62, depth * 0.72);
        dog.rotation.z = -a;
        group.add(dog);
      }
      return true;
    }

    case 'banh_rang_con': {
      const r = Math.max(0.65, tinh_ban_kinh_chia_banh_rang(ct) * 0.85 * TY_LE_3D);
      const c1 = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.42, r, depth, 24), mat);
      c1.rotation.x = Math.PI / 2;
      c1.position.z = depth * 0.5;
      c1.castShadow = true;
      group.add(c1);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rib = new THREE.Mesh(new THREE.BoxGeometry(r * 0.58, 0.1, depth * 0.78), vat_lieu_truc);
        rib.position.set(Math.cos(a) * r * 0.71, -Math.sin(a) * r * 0.71, depth * 0.52);
        rib.rotation.z = -a;
        group.add(rib);
      }
      const c2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.64, 14 * TY_LE_3D, 20),
        new THREE.MeshStandardMaterial({ color: 0x4f8fc4, metalness: 0.72, roughness: 0.34 }),
      );
      c2.rotation.z = Math.PI / 2;
      c2.position.set(r + 9 * TY_LE_3D, 0, depth * 0.52);
      c2.castShadow = true;
      group.add(c2);
      return true;
    }

    case 'truc_vit_banh_vit': {
      const r = Math.max(0.65, tinh_ban_kinh_chia_banh_rang(ct) * 0.82 * TY_LE_3D);

      // Bánh vít ở tâm quay độc lập quanh trục Z theo đúng tỷ số truyền
      const wheel_spin = new THREE.Group();
      wheel_spin.name = 'worm_wheel_spin';
      wheel_spin.position.z = depth * 0.45;
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth * 0.72, 30), mat);
      wheel.rotation.x = Math.PI / 2;
      wheel.castShadow = true;
      wheel_spin.add(wheel);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.34, r * 0.34, depth * 0.82, 20), vat_lieu_truc);
      hub.rotation.x = Math.PI / 2;
      wheel_spin.add(hub);

      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const notch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, depth * 0.78), vat_lieu_dong_thau_phu);
        notch.position.set(Math.cos(a) * r * 0.96, -Math.sin(a) * r * 0.96, 0);
        notch.rotation.z = -a;
        wheel_spin.add(notch);
      }
      group.add(wheel_spin);

      // Trục vít nằm ngang cố định vị trí trên 2 gối đỡ, tự quay quanh tâm trục X
      const y_worm = r + 9 * TY_LE_3D;
      const dai_vit = r * 2.45;

      const bearing_geo = new THREE.BoxGeometry(0.28, 0.82, depth * 0.85);
      [-dai_vit * 0.52, dai_vit * 0.52].forEach((bx) => {
        const b = new THREE.Mesh(bearing_geo, vat_lieu_truc);
        b.position.set(bx, y_worm, depth * 0.45);
        b.castShadow = true;
        group.add(b);
      });

      const worm_shaft_spin = new THREE.Group();
      worm_shaft_spin.name = 'worm_shaft_spin';
      worm_shaft_spin.position.set(0, y_worm, depth * 0.45);
      const worm = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, dai_vit, 20), vat_lieu_truc);
      worm.rotation.z = Math.PI / 2;
      worm.castShadow = true;
      worm_shaft_spin.add(worm);
      // Vạch then nhỏ để nhìn rõ trục vít đang tự quay quanh trục X
      const key_mark = new THREE.Mesh(new THREE.BoxGeometry(dai_vit * 0.92, 0.08, 0.12), vat_lieu_dong_thau_phu);
      key_mark.position.set(0, 0.24, 0);
      worm_shaft_spin.add(key_mark);
      group.add(worm_shaft_spin);

      // Nhóm vòng ren xoắn tịnh tiến theo pha quay trục X tạo cảm giác ren ăn khớp thực
      const threads_grp = new THREE.Group();
      threads_grp.name = 'worm_threads_group';
      threads_grp.position.set(0, y_worm, depth * 0.45);
      for (let i = -3; i <= 3; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.065, 8, 20), vat_lieu_dong_thau_phu);
        ring.rotation.y = Math.PI / 2 + 0.18;
        ring.position.set(i * 0.32, 0, 0);
        threads_grp.add(ring);
      }
      group.add(threads_grp);
      return true;
    }

    case 'vit_me_dai_oc': {
      const L = (ts.chieu_dai_vit ?? 136) * TY_LE_3D;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, L, 20), vat_lieu_truc);
      rod.rotation.z = Math.PI / 2;
      rod.position.z = depth * 0.5;
      rod.castShadow = true;
      group.add(rod);
      const so_ren = Math.max(6, Math.floor((ts.chieu_dai_vit ?? 136) / 10));
      for (let i = 0; i < so_ren; i++) {
        const rx = -L * 0.5 + ((i + 0.5) / so_ren) * L;
        const thread = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.04, 8, 16), vat_lieu_dong_thau_phu);
        thread.rotation.y = Math.PI / 2 + 0.14;
        thread.position.set(rx, 0, depth * 0.5);
        group.add(thread);
      }
      const nut = new THREE.Mesh(new THREE.BoxGeometry(22 * TY_LE_3D, 30 * TY_LE_3D, 0.85), mat);
      nut.name = 'dich_chuyen_group';
      nut.position.z = depth * 0.5;
      nut.castShadow = true;
      group.add(nut);
      return true;
    }

    case 'cam_tru_ranh': {
      const L = (ts.chieu_dai_cam_tru ?? 92) * TY_LE_3D;
      const r = (ts.ban_kinh_co_so ?? 28) * 0.7 * TY_LE_3D;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 30), mat);
      cyl.rotation.z = Math.PI / 2;
      cyl.position.z = r;
      cyl.castShadow = true;
      group.add(cyl);
      const groove = new THREE.Mesh(new THREE.TorusGeometry(r + 0.03, 0.09, 10, 32), vat_lieu_day_dai);
      groove.rotation.y = Math.PI / 2 + 0.35;
      groove.position.z = r;
      group.add(groove);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.38, 16), vat_lieu_dong_thau_phu);
      pin.name = 'cam_pin';
      pin.rotation.x = Math.PI / 2;
      pin.position.set(0, 0, r * 2 + 0.12);
      group.add(pin);
      return true;
    }

    case 'khop_cac_dang': {
      // Đồng bộ 1:1 từ 2D: trục 1 bên trái, trục 2 hướng lên-phải góc +lech
      const a1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 42 * TY_LE_3D, 16), vat_lieu_truc);
      a1.rotation.z = Math.PI / 2;
      a1.position.set(-21 * TY_LE_3D, 0, depth * 0.5);
      group.add(a1);
      const lech = ((ts.goc_lech_do ?? 25) * Math.PI) / 180;
      const a2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 42 * TY_LE_3D, 16),
        new THREE.MeshStandardMaterial({ color: 0x1b558a, metalness: 0.72, roughness: 0.32 }),
      );
      // Cylinder mặc định theo +Y -> xoay -PI/2 để hướng +X, cộng thêm +lech để hướng lên-phải đúng như 2D!
      a2.rotation.z = -Math.PI / 2 + lech;
      a2.position.set(Math.cos(lech) * 21 * TY_LE_3D, Math.sin(lech) * 21 * TY_LE_3D, depth * 0.5);
      group.add(a2);
      const spider = new THREE.Mesh(new THREE.CylinderGeometry(11 * TY_LE_3D, 11 * TY_LE_3D, depth * 0.9, 20), mat);
      spider.rotation.x = Math.PI / 2;
      spider.position.z = depth * 0.5;
      group.add(spider);
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), vat_lieu_dong_thau_phu);
      center.position.z = depth * 0.5;
      group.add(center);
      return true;
    }

    case 'cap_banh_rang_cheo': {
      const r = Math.max(0.65, tinh_ban_kinh_chia_banh_rang(ct) * 0.9 * TY_LE_3D);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, 26), mat);
      cyl.rotation.x = Math.PI / 2;
      cyl.position.z = depth * 0.5;
      cyl.castShadow = true;
      group.add(cyl);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const t = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, depth * 1.04), vat_lieu_truc);
        t.position.set(Math.cos(a) * r, -Math.sin(a) * r, depth * 0.5);
        t.rotation.set(0.32, 0, -a);
        group.add(t);
      }
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, depth + 0.2, 14), vat_lieu_dong_thau_phu);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(r * 0.6, 0, depth * 0.5 + 0.08);
      group.add(pin);
      return true;
    }

    case 'lo_xo_xoan': {
      const r_max = (ts.ban_kinh_lo_xo ?? 34) * TY_LE_3D;
      const vong = Math.max(2, Math.min(6, ts.so_vong_lo_xo ?? 4));
      const pts: THREE.Vector3[] = [];
      const steps = vong * 26;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = t * vong * Math.PI * 2;
        const rr = 0.2 + t * (r_max - 0.2);
        pts.push(new THREE.Vector3(Math.cos(a) * rr, -Math.sin(a) * rr, depth * 0.5));
      }
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps, 0.065, 8, false);
      const coil = new THREE.Mesh(geo, mat);
      coil.castShadow = true;
      group.add(coil);
      const center = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, depth * 0.7, 16), vat_lieu_dong_thau_phu);
      center.rotation.x = Math.PI / 2;
      center.position.z = depth * 0.5;
      group.add(center);
      return true;
    }

    case 'xy_lanh_piston': {
      const h = (ts.hanh_trinh_mm ?? 64) * TY_LE_3D;
      const r = (ts.duong_kinh_xy_lanh ?? 42) * 0.5 * TY_LE_3D;
      const shell = new THREE.Mesh(
        new THREE.BoxGeometry(h * 1.2, r * 2, r * 1.35),
        new THREE.MeshStandardMaterial({ color: 0x6ea6d8, transparent: true, opacity: 0.34, depthWrite: false }),
      );
      shell.position.z = r * 0.7;
      group.add(shell);

      // Hai cổng nạp xả phía trên đúng như 2D
      [-h * 0.35, h * 0.32].forEach((px) => {
        const port = new THREE.Mesh(
          new THREE.BoxGeometry(10 * TY_LE_3D, 8 * TY_LE_3D, r * 0.8),
          new THREE.MeshStandardMaterial({ color: 0x1b558a, metalness: 0.6, roughness: 0.38 }),
        );
        port.position.set(px, r + 4 * TY_LE_3D, r * 0.7);
        group.add(port);
      });

      const moving = new THREE.Group();
      moving.name = 'dich_chuyen_group';
      const piston = new THREE.Mesh(new THREE.BoxGeometry(20 * TY_LE_3D, r * 1.68, r * 1.1), vat_lieu_day_dai);
      piston.position.z = r * 0.7;
      piston.castShadow = true;
      moving.add(piston);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, h * 0.82, 14), vat_lieu_truc);
      rod.rotation.z = Math.PI / 2;
      rod.position.set(h * 0.45, 0, r * 0.7);
      moving.add(rod);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, r * 1.28, 14), vat_lieu_dong_thau_phu);
      pin.rotation.x = Math.PI / 2;
      pin.position.z = r * 0.7;
      moving.add(pin);
      group.add(moving);
      return true;
    }

    case 'van_truot': {
      const body = new THREE.Mesh(new THREE.BoxGeometry(88 * TY_LE_3D, 36 * TY_LE_3D, 0.72), mat);
      body.position.z = 0.36;
      body.castShadow = true;
      group.add(body);
      [-24, 0, 24].forEach((px) => {
        const port = new THREE.Mesh(new THREE.BoxGeometry(10 * TY_LE_3D, 8 * TY_LE_3D, 0.56), vat_lieu_dong_thau_phu);
        port.position.set(px * TY_LE_3D, 21 * TY_LE_3D, 0.36);
        group.add(port);
      });
      const spool_grp = new THREE.Group();
      spool_grp.name = 'dich_chuyen_group';
      [-15, 15].forEach((px) => {
        const spool = new THREE.Mesh(new THREE.BoxGeometry(14 * TY_LE_3D, 22 * TY_LE_3D, 0.9), vat_lieu_day_dai);
        spool.position.set(px * TY_LE_3D, 0, 0.45);
        spool_grp.add(spool);
      });
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.7, 12), vat_lieu_truc);
      stem.rotation.z = Math.PI / 2;
      stem.position.set(0.65, 0, 0.45);
      spool_grp.add(stem);
      group.add(spool_grp);
      return true;
    }

    case 'bo_dieu_toc_watt': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 82 * TY_LE_3D, 16), vat_lieu_truc);
      shaft.position.set(0, -1 * TY_LE_3D, depth * 0.5);
      group.add(shaft);

      // Các khớp và quả văng có tên để cập nhật động theo tốc độ RPM khớp 2D
      const top_pos = new THREE.Vector3(0, 36 * TY_LE_3D, depth * 0.5);
      [-1, 1].forEach((side) => {
        const ball = new THREE.Mesh(new THREE.SphereGeometry(9 * TY_LE_3D, 18, 18), mat);
        ball.name = side < 0 ? 'watt_ball_l' : 'watt_ball_r';
        ball.position.set(side * 29 * TY_LE_3D, 11 * TY_LE_3D, depth * 0.5);
        ball.castShadow = true;
        group.add(ball);

        const arm_top = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 10), vat_lieu_truc);
        arm_top.name = side < 0 ? 'watt_arm_tl' : 'watt_arm_tr';
        arm_top.position.copy(top_pos);
        group.add(arm_top);

        const arm_bot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 10), vat_lieu_truc);
        arm_bot.name = side < 0 ? 'watt_arm_bl' : 'watt_arm_br';
        group.add(arm_bot);
      });

      const collar = new THREE.Mesh(new THREE.BoxGeometry(18 * TY_LE_3D, 14 * TY_LE_3D, 0.55), new THREE.MeshStandardMaterial({ color: 0x4f8fc4, metalness: 0.72, roughness: 0.34 }));
      collar.name = 'watt_collar';
      collar.position.set(0, -27 * TY_LE_3D, depth * 0.5);
      group.add(collar);
      return true;
    }

    case 'phanh_dai_guoc': {
      const r = Math.max(0.7, ((ts.duong_kinh_puly ?? 66) / 2) * TY_LE_3D);
      const bo = ts.dang_dong_khop === true;
      const khe = (bo ? 3 : 8) * TY_LE_3D;
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth * 0.8, 30), vat_lieu_truc);
      drum.rotation.x = Math.PI / 2;
      drum.position.z = depth * 0.45;
      group.add(drum);
      const mat_guoc = bo ? new THREE.MeshStandardMaterial({ color: 0xc43b29, roughness: 0.65 }) : vat_lieu_day_dai;
      // Hai guốc phanh đặt đúng TRÁI / PHẢI đối xứng như bản vẽ 2D
      [Math.PI * 0.72, -Math.PI * 0.28].forEach((rot_start) => {
        const shoe = new THREE.Mesh(
          new THREE.TorusGeometry(r + khe, 0.14, 10, 22, Math.PI * 0.56),
          mat_guoc,
        );
        shoe.position.z = depth * 0.45;
        shoe.rotation.z = rot_start;
        group.add(shoe);
      });
      return true;
    }

    default:
      return false;
  }
}
