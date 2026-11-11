import React, { useMemo } from 'react';
import { AbsoluteFill, Freeze, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { noise2D } from '@remotion/noise';
import * as THREE from 'three';
import { C, FONT } from '../../../core/theme.js';
import { EXPO_IN, EXPO_IN_OUT, EXPO_OUT, SPRING, ease, lerp, rand, sp } from '../../../core/anim.js';
import { After } from '../scenes/After.jsx';
import { sectionLength, sf } from './timing.js';
import { METER_BAR } from './CreditMeter.jsx';

/**
 * The money shot. The UI peels away and the meter's bar flies out to become a
 * frosted-glass monolith (the "!" stem) over a red lacquer cube (the dot) in
 * a warm cream studio. One continuous camera, keyframed like an After Effects
 * 3D camera: speed-ramped moves, handheld drift, labels tracked to 3D points.
 *
 * Studio-local beats (cues.json "studio"):
 *   0–2    peel: the After frame splits into layers that fly back with motion blur
 *   2–13   money: the cube drops, the camera orbits, "$55" lands
 *   13–18  bonus: crane up; the glass grows 18% past its line
 *   18–25  plans: speed-ramped pull-back reveals Starter and the Enterprise skyline
 *   25–38  pay: the balance runs low, a $5 slab drops and refills it, then two
 *          light paths draw out to the two ways to pay; dolly into the cube
 */

const W = 1920;
const H = 1080;
const CREAM = '#f4eee5';
const INK = '#1a1714';

// ---------- geometry of the mark, in metres (logo units × 0.05) ----------
const BAR_W = 0.9;
const BAR_H = 2.9;
const CUBE_H = 0.6;
const GAP = 0.3;
const BAR_Y0 = CUBE_H + GAP; // bottom of the glass
const BONUS_H = BAR_H * 0.18; // the 18%

// ---------- beats → frames ----------
const F = {
	peelEnd: sf(2),
	cubeDrop: sf(2),
	land: sf(5), // "$55" lands (global beat 31)
	bonus: sf(13),
	grow: sf(14),
	plans: sf(18),
	pay: sf(25),
	slab: sf(27.2), // global beat 53.2
	paths: sf(30),
	dolly: sf(36.2),
};

// ---------- camera: AE-style keyframes, each with its own curve ----------
const RAMP = EXPO_IN_OUT; // speed ramp: hang, whip, settle
const DRIFT = (t) => t; // linear drift for slow holds
const KEYS = [
	{ f: 0, pos: [0, 2.1, 11], target: [0, 2.1, 0], fov: 30 },
	{ f: sf(2.2), pos: [0, 2.1, 11], target: [0, 2.1, 0], fov: 30, ease: DRIFT },
	{ f: sf(5), pos: [2.7, 1.5, 10.4], target: [1.35, 2.15, 0], fov: 31, ease: EXPO_IN_OUT },
	{ f: sf(13), pos: [2.0, 1.8, 9.2], target: [1.25, 2.2, 0], fov: 31, ease: DRIFT },
	{ f: sf(14.2), pos: [2.1, 4.7, 6.6], target: [0.85, 4.05, 0], fov: 33, ease: RAMP },
	{ f: sf(18), pos: [1.8, 4.9, 6.0], target: [0.8, 4.15, 0], fov: 33, ease: DRIFT },
	{ f: sf(19.6), pos: [0.6, 5.2, 15.5], target: [-0.9, 2.3, -2], fov: 32, ease: RAMP },
	{ f: sf(25), pos: [1.2, 5.0, 14.6], target: [-0.9, 2.3, -2], fov: 32, ease: DRIFT },
	{ f: sf(26.4), pos: [-1.9, 3.0, 9.6], target: [0.35, 2.7, 0], fov: 32, ease: RAMP },
	{ f: sf(29.6), pos: [-1.5, 3.1, 9.0], target: [0.35, 2.8, 0], fov: 32, ease: DRIFT },
	{ f: sf(31), pos: [0, 4.2, 11.8], target: [0, 1.5, 1.0], fov: 34, ease: RAMP },
	{ f: F.dolly, pos: [0.4, 4.0, 11.0], target: [0, 1.5, 1.0], fov: 34, ease: DRIFT },
	{ f: sf(38), pos: [0, 0.32, 0.62], target: [0, 0.3, 0], fov: 40, ease: EXPO_IN },
];

const camAt = (f) => {
	let i = 0;
	while (i < KEYS.length - 2 && f >= KEYS[i + 1].f) i++;
	const a = KEYS[i];
	const b = KEYS[i + 1];
	const t = (b.ease ?? EXPO_IN_OUT)(Math.max(0, Math.min(1, (f - a.f) / (b.f - a.f))));
	const mix3 = (u, v) => u.map((x, k) => lerp(x, v[k], t));
	// handheld: a little low-frequency drift, never on the final dolly
	const hand = f < F.dolly ? 0.035 : 0;
	const pos = mix3(a.pos, b.pos).map((x, k) => x + noise2D(`cam${k}`, f / 140, k) * hand);
	return { pos, target: mix3(a.target, b.target), fov: lerp(a.fov, b.fov, t) };
};

/** Project a 3D point to screen pixels (and its distance), for tracked labels. */
const projector = (cam) => {
	const c = new THREE.PerspectiveCamera(cam.fov, W / H, 0.1, 200);
	c.position.set(...cam.pos);
	c.lookAt(...cam.target);
	c.updateMatrixWorld();
	c.updateProjectionMatrix();
	return (p) => {
		const v = new THREE.Vector3(...p);
		const d = v.distanceTo(c.position);
		v.project(c);
		return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, d };
	};
};

// ---------- the story's numbers over time ----------
const levelAt = (f) => {
	// barely dented after the deal day, drained "low" at the start of pay, refilled by the slab
	if (f < F.pay + sf(0.6)) return 0.965;
	if (f < F.slab) return lerp(0.965, 0.16, ease(f, F.pay + sf(0.6), F.slab - sf(0.4), 0, 1, EXPO_IN_OUT));
	return lerp(0.16, 1, ease(f, F.slab + 4, F.slab + sf(1.4), 0, 1, EXPO_OUT));
};

export const Studio = () => {
	const frame = useCurrentFrame();
	const cam = camAt(frame);
	const P = projector(cam);

	// impacts: camera shake + chromatic split, decaying
	const hits = [F.cubeDrop + sf(0.5), F.land, F.slab];
	const hit = hits.reduce((m, h) => Math.max(m, frame >= h ? Math.exp(-(frame - h) / 7) : 0), 0);
	const shakeX = noise2D('sx', frame / 2.2, 0) * 14 * hit;
	const shakeY = noise2D('sy', frame / 2.2, 1) * 10 * hit;

	return (
		<AbsoluteFill style={{ background: CREAM, overflow: 'hidden', fontFamily: FONT.sans }}>
			<ChromaFilter amount={hit * 9} id={`ca${frame}`} />
			<AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + hit * 0.012})`, filter: hit > 0.05 ? `url(#ca${frame})` : undefined }}>
				<ThreeCanvas width={W} height={H} shadows gl={{ antialias: true }} style={{ position: 'absolute', inset: 0 }}>
					<Scene frame={frame} cam={cam} />
				</ThreeCanvas>
				<Overlay frame={frame} P={P} />
			</AbsoluteFill>
			{frame < F.peelEnd + 30 && <Peel frame={frame} P={P} />}
			{/* light leak on the cut in */}
			<AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen', opacity: ease(frame, 20, 50, 0.85, 0), background: 'radial-gradient(60% 80% at 75% 20%, rgba(255,214,190,0.9), rgba(255,120,120,0.0) 70%)' }} />
		</AbsoluteFill>
	);
};

// ======================================================================
// 3D
// ======================================================================

const Rig = ({ cam }) => {
	const { camera } = useThree();
	camera.fov = cam.fov;
	camera.position.set(...cam.pos);
	camera.lookAt(...cam.target);
	camera.updateProjectionMatrix();
	return null;
};

const Glass = (props) => <meshPhysicalMaterial color="#fbf7f2" transmission={0.94} roughness={0.42} thickness={1.1} ior={1.45} clearcoat={0.6} clearcoatRoughness={0.25} sheen={0.4} sheenColor="#ffffff" {...props} />;

/** The "!" as an object: glass stem with a glowing credit column inside, lacquer cube under it. */
const Monolith = ({ x = 0, z = 0, scale = 1, barH = BAR_H, level = 1, rise = 1, bonus = 0, cubeY, glow = 1, muted = false, frame }) => {
	const fillH = Math.max(0.001, (barH - 0.24) * level);
	const bonusH = BONUS_H * bonus;
	return (
		<group position={[x, (rise - 1) * (barH + 1.5), z]} scale={scale}>
			<RoundedBox args={[BAR_W, CUBE_H, BAR_W]} radius={0.05} smoothness={4} position={[0, cubeY ?? CUBE_H / 2, 0]} castShadow receiveShadow>
				<meshPhysicalMaterial color={muted ? '#e7a3ac' : '#ff1f3d'} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />
			</RoundedBox>
			<RoundedBox args={[BAR_W, barH, BAR_W]} radius={0.06} smoothness={4} position={[0, BAR_Y0 + barH / 2, 0]} castShadow>
				<Glass />
			</RoundedBox>
			<mesh position={[0, BAR_Y0 + 0.14 + fillH / 2, 0]}>
				<boxGeometry args={[BAR_W - 0.42, fillH, BAR_W - 0.42]} />
				<meshStandardMaterial color="#ff2a46" emissive="#ff1f3d" emissiveIntensity={0.75 * glow + 0.12 * Math.sin((frame ?? 0) / 9)} />
			</mesh>
			{/* meniscus: a bright cap on the credit column */}
			<mesh position={[0, BAR_Y0 + 0.14 + fillH, 0]}>
				<boxGeometry args={[BAR_W - 0.4, 0.03, BAR_W - 0.4]} />
				<meshBasicMaterial color="#fff1f3" />
			</mesh>
			{bonus > 0.001 && (
				<>
					<RoundedBox args={[BAR_W, bonusH, BAR_W]} radius={Math.min(0.06, bonusH / 2.2)} smoothness={4} position={[0, BAR_Y0 + barH + bonusH / 2, 0]}>
						<Glass roughness={0.22} />
					</RoundedBox>
					<mesh position={[0, BAR_Y0 + barH + bonusH / 2, 0]}>
						<boxGeometry args={[BAR_W - 0.26, Math.max(0.001, bonusH - 0.12), BAR_W - 0.26]} />
						<meshStandardMaterial color="#ffd1d8" emissive="#ff8fa0" emissiveIntensity={1.6} />
					</mesh>
					{/* the original top line, now passed */}
					<mesh position={[0, BAR_Y0 + barH, 0]}>
						<boxGeometry args={[BAR_W + 0.12, 0.018, BAR_W + 0.12]} />
						<meshBasicMaterial color="#ffffff" />
					</mesh>
				</>
			)}
		</group>
	);
};

/** Enterprise: a skyline of monoliths behind the hero, rising in a wave from the centre. */
const SKYLINE = Array.from({ length: 44 }, (_, i) => {
	const row = Math.floor(i / 11);
	const col = (i % 11) - 5;
	return {
		x: col * 2.8 + (rand(i * 3.1) - 0.5) * 1.4,
		z: -10 - row * 5 - rand(i * 7.7) * 2.5,
		h: 1.6 + rand(i * 5.3) * 3.6,
		level: 0.55 + rand(i * 9.1) * 0.45,
		delay: Math.hypot(col, row * 1.4) * 2.2,
	};
});

const PATHS = [
	{ to: [-2.6, 0.9, 2.4], color: '#ffffff', emissive: '#ffffff' },
	{ to: [2.6, 0.9, 2.4], color: '#ff1f3d', emissive: '#ff1f3d' },
];
const pathCurve = (to) =>
	new THREE.CatmullRomCurve3([
		new THREE.Vector3(0, 0.3, 0.46),
		new THREE.Vector3(to[0] * 0.25, 0.35, 1.3),
		new THREE.Vector3(to[0] * 0.7, 0.6, 2.2),
		new THREE.Vector3(...to),
	]);

const LightPath = ({ curve, progress, color, emissive }) => {
	const geom = useMemo(() => new THREE.TubeGeometry(curve, 160, 0.035, 12, false), [curve]);
	const count = geom.index.count;
	geom.setDrawRange(0, Math.floor((count * progress) / 6) * 6);
	return (
		<mesh geometry={geom}>
			<meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={1.4} />
		</mesh>
	);
};

const Scene = ({ frame, cam }) => {
	const s = (start, cfg = SPRING.heavy) => sp(frame, start, cfg);
	const cubeDrop = sp(frame, F.cubeDrop, { damping: 9, stiffness: 140, mass: 0.9 });
	const cubeY = lerp(7, CUBE_H / 2, Math.min(1.08, cubeDrop));
	const grow = ease(frame, F.grow, F.grow + sf(1.2), 0, 1, EXPO_OUT) + (frame > F.grow ? 0.04 * Math.exp(-(frame - F.grow - sf(1.2)) / 18) * Math.sin((frame - F.grow) / 3) : 0);
	const sink = ease(frame, F.pay - sf(0.2), F.pay + sf(1.2), 0, 1, EXPO_IN_OUT);
	const starterRise = s(F.plans + sf(0.8), { damping: 14, stiffness: 120, mass: 1 }) * (1 - sink);
	const level = levelAt(frame);
	const slabT = sp(frame, F.slab - sf(1.1), { damping: 10, stiffness: 160, mass: 0.8 });
	const slabTop = BAR_Y0 + BAR_H + BONUS_H;
	const slabY = lerp(9, slabTop + 0.09, Math.min(1.04, slabT));
	const slabMelt = ease(frame, F.slab + 6, F.slab + sf(1.2), 1, 0, EXPO_IN);
	const curves = useMemo(() => PATHS.map((p) => pathCurve(p.to)), []);
	const sweepX = lerp(-4, 5, ease(frame, F.land - sf(0.5), F.land + sf(3), 0, 1, EXPO_IN_OUT));

	return (
		<>
			<Rig cam={cam} />
			<color attach="background" args={[CREAM]} />
			<fog attach="fog" args={[CREAM, 11, 34]} />
			<hemisphereLight args={['#fffaf3', '#d9cfc0', 0.95]} />
			<directionalLight position={[4.5, 9, 6]} intensity={2.3} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} />
			<directionalLight position={[-5, 4, -4]} intensity={0.9} color="#ffe4dc" />
			{/* moving glint: a light sweeps across the glass as the price lands */}
			<pointLight position={[sweepX, 3.2, 2.2]} intensity={frame > F.land - sf(1) && frame < F.land + sf(4) ? 7 : 0} distance={6} color="#ffffff" />

			{/* cyclorama: floor + curved back wall, one continuous warm surface */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[90, 90]} />
				<meshStandardMaterial color="#ece4d7" roughness={0.95} />
			</mesh>
			<mesh position={[0, 0, 4]}>
				<cylinderGeometry args={[34, 34, 40, 64, 1, true, Math.PI * 0.6, Math.PI * 0.8]} />
				<meshStandardMaterial color="#ece4d7" side={THREE.BackSide} roughness={1} />
			</mesh>

			{/* hero: Business Pro */}
			<Monolith level={level} bonus={grow} cubeY={cubeY} frame={frame} />

			{/* the $5 top-up slab */}
			{frame > F.slab - sf(1.2) && slabMelt > 0.01 && (
				<RoundedBox args={[BAR_W, 0.18 * slabMelt, BAR_W]} radius={0.04} smoothness={3} position={[0, slabY, 0]} castShadow>
					<meshPhysicalMaterial color="#ff3b55" roughness={0.18} clearcoat={1} emissive="#ff1f3d" emissiveIntensity={0.35} />
				</RoundedBox>
			)}

			{/* Starter, to the left; rises up out of the floor in the plans shot */}
			{frame > F.plans && sink < 1 && <Monolith x={-3.1} z={0.8} barH={BAR_H * (2000 / 5500)} level={1} rise={starterRise} frame={frame} />}

			{/* Enterprise skyline */}
			{frame > F.plans &&
				sink < 1 &&
				SKYLINE.map((m, i) => {
					const r = sp(frame, F.plans + sf(0.9) + m.delay, { damping: 16, stiffness: 110, mass: 1 }) * (1 - sink);
					if (r < 0.01) return null;
					return <Monolith key={i} x={m.x} z={m.z} barH={m.h} level={m.level} rise={r} frame={frame + i * 7} glow={0.55} muted />;
				})}

			{/* the two ways to pay */}
			{frame > F.paths &&
				PATHS.map((p, i) => (
					<LightPath key={i} curve={curves[i]} color={p.color} emissive={p.emissive} progress={ease(frame, F.paths + i * sf(0.5), F.paths + i * sf(0.5) + sf(1.6), 0, 1, EXPO_IN_OUT)} />
				))}
			{frame > F.paths &&
				PATHS.map((p, i) => {
					const n = sp(frame, F.paths + i * sf(0.5) + sf(1.4), SPRING.pop);
					return (
						<mesh key={`n${i}`} position={p.to} scale={n}>
							<sphereGeometry args={[0.16, 24, 24]} />
							<meshStandardMaterial color={p.color} emissive={p.emissive} emissiveIntensity={1.6} />
						</mesh>
					);
				})}
		</>
	);
};

// ======================================================================
// 2D compositing layer: tracked labels, shape bursts, trim paths
// ======================================================================

/** AE text animator: per-character rise, blur and tracking, with a little overshoot. */
const Animated = ({ text, start, frame, stagger = 1.6, style }) => (
	<span style={{ display: 'inline-flex', whiteSpace: 'pre', ...style }}>
		{Array.from(text).map((ch, i) => {
			const t = sp(frame, start + i * stagger, SPRING.magnet);
			return (
				<span key={i} style={{ display: 'inline-block', transform: `translateY(${(1 - t) * 60}%) scale(${0.8 + 0.2 * t})`, opacity: Math.min(1, t * 1.8), filter: `blur(${Math.max(0, 1 - t) * 12}px)`, letterSpacing: `${(1 - Math.min(1, t)) * 0.25}em` }}>
					{ch}
				</span>
			);
		})}
	</span>
);

/** Shape-layer burst: two rings (trim path) and radial strokes. */
const Burst = ({ x, y, at, frame, color = C.logoRed, r = 160 }) => {
	const t = frame - at;
	if (t < 0 || t > 50) return null;
	const p = ease(t, 0, 30, 0, 1, EXPO_OUT);
	const fade = ease(t, 14, 44, 1, 0);
	return (
		<svg style={{ position: 'absolute', left: x - 400, top: y - 400, overflow: 'visible', pointerEvents: 'none' }} width={800} height={800}>
			<circle cx={400} cy={400} r={30 + r * p} fill="none" stroke={color} strokeWidth={6 * (1 - p) + 1} opacity={fade} />
			<circle cx={400} cy={400} r={20 + r * 0.6 * ease(t, 4, 34, 0, 1, EXPO_OUT)} fill="none" stroke={INK} strokeWidth={2} opacity={fade * 0.5} pathLength={1} strokeDasharray={`${p} 1`} />
			{Array.from({ length: 12 }).map((_, i) => {
				const a = (i / 12) * Math.PI * 2;
				const r0 = 40 + r * 0.7 * p;
				const r1 = 40 + r * 1.05 * p;
				return <line key={i} x1={400 + Math.cos(a) * r0} y1={400 + Math.sin(a) * r0} x2={400 + Math.cos(a) * r1} y2={400 + Math.sin(a) * r1} stroke={i % 2 ? INK : color} strokeWidth={4} strokeLinecap="round" opacity={fade} />;
			})}
		</svg>
	);
};

/** Callout: a leader line that draws on (trim path) from a 3D anchor to its label. */
const Callout = ({ from, dx, dy, at, frame, children, align = 'left' }) => {
	const draw = ease(frame, at, at + 18, 0, 1, EXPO_OUT);
	const x2 = from.x + dx;
	const y2 = from.y + dy;
	return (
		<>
			<svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }} width={W} height={H}>
				<circle cx={from.x} cy={from.y} r={6 * sp(frame, at, SPRING.pop)} fill={C.logoRed} />
				<path d={`M ${from.x} ${from.y} L ${x2} ${y2}`} stroke={INK} strokeWidth={2} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
			</svg>
			<div style={{ position: 'absolute', left: align === 'left' ? x2 + 14 : undefined, right: align === 'right' ? W - x2 + 14 : undefined, top: y2, transform: 'translateY(-50%)', textAlign: align, whiteSpace: 'nowrap', color: INK }}>{children}</div>
		</>
	);
};

const Overlay = ({ frame, P }) => {
	const f = frame;
	const showMoney = f >= F.land - sf(0.4) && f < F.bonus + sf(0.6);
	const moneyOut = ease(f, F.bonus - sf(0.2), F.bonus + sf(0.5), 0, 1, EXPO_IN);
	const priceAnchor = P([0.9, 3.0, 0.45]);
	const bonusAnchor = P([0.45, BAR_Y0 + BAR_H + BONUS_H * 0.5, 0.45]);
	const bonusOut = ease(f, F.plans - sf(0.3), F.plans + sf(0.4), 0, 1, EXPO_IN);
	const plansOut = ease(f, F.pay - sf(0.4), F.pay + sf(0.2), 0, 1, EXPO_IN);
	const payOut = ease(f, F.dolly, F.dolly + sf(0.8), 0, 1, EXPO_IN);
	const sweep = ease(f, F.land + 10, F.land + 50, -0.3, 1.3, EXPO_IN_OUT);

	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			{/* ---- money: "$55" ---- */}
			{showMoney && (
				<div style={{ position: 'absolute', left: priceAnchor.x + 70, top: priceAnchor.y - 150, color: INK, opacity: 1 - moneyOut, filter: `blur(${moneyOut * 14}px)`, transform: `translateY(${-moneyOut * 40}px)` }}>
					<div style={{ position: 'relative', fontWeight: 800, fontSize: 260, lineHeight: 0.9, letterSpacing: '-0.06em' }}>
						<Animated text="$55" start={F.land} frame={f} stagger={2.4} />
						{/* track matte: a light band sweeps through the numerals */}
						<div style={{ position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${sweep * 100 - 12}%, rgba(255,255,255,0.75) ${sweep * 100}%, transparent ${sweep * 100 + 12}%)`, WebkitMaskImage: 'linear-gradient(#000,#000)', mixBlendMode: 'overlay' }} />
					</div>
					<div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 700, letterSpacing: '-0.01em' }}>
						<span style={{ width: 14, height: 14, background: C.logoRed, transform: `scale(${sp(f, F.land + 18, SPRING.pop)})` }} />
						<Animated text="Business Pro · per seat" start={F.land + 16} frame={f} stagger={0.7} />
					</div>
				</div>
			)}
			<Burst x={priceAnchor.x + 230} y={priceAnchor.y - 20} at={F.land + 4} frame={f} r={220} />

			{/* ---- bonus: +18% ---- */}
			{f >= F.grow && f < F.plans + sf(0.6) && (
				<div style={{ position: 'absolute', left: bonusAnchor.x + 90, top: bonusAnchor.y - 110, color: INK, opacity: 1 - bonusOut, filter: `blur(${bonusOut * 12}px)` }}>
					<div style={{ fontWeight: 800, fontSize: 200, lineHeight: 0.9, letterSpacing: '-0.06em', color: C.logoRed }}>
						<Animated text="+18%" start={F.grow + 6} frame={f} stagger={2.2} />
					</div>
					<div style={{ marginTop: 16, fontSize: 40, fontWeight: 700 }}>
						<Animated text="more credits" start={F.grow + 20} frame={f} stagger={0.8} />
					</div>
				</div>
			)}
			<Burst x={bonusAnchor.x} y={bonusAnchor.y} at={F.grow + 4} frame={f} color="#ff8fa0" r={140} />

			{/* ---- plans: callouts tracked to the three ---- */}
			{f >= F.plans + sf(1.4) && f < F.pay + sf(0.4) && (
				<div style={{ opacity: 1 - plansOut, filter: `blur(${plansOut * 10}px)` }}>
					<Callout from={P([-3.1, BAR_Y0 + BAR_H * (2000 / 5500) + 0.15, 0.8])} dx={-120} dy={-150} at={F.plans + sf(1.6)} frame={f} align="right">
						<div style={{ fontSize: 30, fontWeight: 700 }}>Starter</div>
						<div style={{ fontSize: 58, fontWeight: 800, letterSpacing: '-0.04em' }}>from $20</div>
					</Callout>
					<Callout from={P([0.3, BAR_Y0 + BAR_H * 0.75, 0.45])} dx={190} dy={10} at={F.plans + sf(2.1)} frame={f}>
						<div style={{ fontSize: 30, fontWeight: 700, color: C.logoRed }}>Business Pro</div>
						<div style={{ fontSize: 58, fontWeight: 800, letterSpacing: '-0.04em' }}>$55 / seat</div>
					</Callout>
					<Callout from={P([3.6, 5.2, -13])} dx={70} dy={-70} at={F.plans + sf(2.6)} frame={f}>
						<div style={{ fontSize: 30, fontWeight: 700 }}>Enterprise</div>
						<div style={{ fontSize: 58, fontWeight: 800, letterSpacing: '-0.04em' }}>custom</div>
					</Callout>
				</div>
			)}

			{/* ---- pay: $5, no overages, the two ways to pay ---- */}
			{f >= F.slab - sf(1.1) && f < F.slab + sf(2.6) && (() => {
				const top = P([0, BAR_Y0 + BAR_H + BONUS_H + 0.4, 0]);
				const o = 1 - ease(f, F.slab + sf(2), F.slab + sf(2.6), 0, 1, EXPO_IN);
				return (
					<div style={{ position: 'absolute', left: top.x + 230, top: top.y - 40, color: INK, opacity: o }}>
						<div style={{ fontWeight: 800, fontSize: 150, lineHeight: 0.9, letterSpacing: '-0.06em', color: C.logoRed }}>
							<Animated text="+$5" start={F.slab - sf(1)} frame={f} stagger={2} />
						</div>
						<div style={{ marginTop: 14, fontSize: 40, fontWeight: 700 }}>
							<Animated text="No overages." start={F.slab + 8} frame={f} stagger={0.8} />
						</div>
					</div>
				);
			})()}
			<Burst x={P([0, BAR_Y0 + BAR_H + BONUS_H, 0]).x} y={P([0, BAR_Y0 + BAR_H + BONUS_H, 0]).y} at={F.slab} frame={f} r={200} />

			{f >= F.paths + sf(1.4) && (
				<div style={{ opacity: 1 - payOut, filter: `blur(${payOut * 10}px)` }}>
					{PATHS.map((p, i) => {
						const a = P(p.to);
						const at = F.paths + i * sf(0.5) + sf(1.5);
						return (
							<div key={i} style={{ position: 'absolute', left: i === 0 ? undefined : a.x + 44, right: i === 0 ? W - a.x + 44 : undefined, top: a.y - 48, textAlign: i === 0 ? 'right' : 'left', color: INK, whiteSpace: 'nowrap' }}>
								<div style={{ fontSize: 54, fontWeight: 800, letterSpacing: '-0.035em' }}>
									<Animated text={i === 0 ? 'Stripe · Link' : 'Google Cloud'} start={at} frame={f} stagger={0.9} />
								</div>
								<div style={{ fontSize: 30, fontWeight: 700, color: i === 0 ? '#6b645c' : C.logoRed }}>
									<Animated text={i === 0 ? 'one click' : 'Marketplace'} start={at + 10} frame={f} stagger={0.7} />
								</div>
							</div>
						);
					})}
					<div style={{ position: 'absolute', left: 0, right: 0, bottom: 86, textAlign: 'center', fontSize: 36, fontWeight: 700, color: INK }}>
						<Animated text="Save 20% annually" start={F.paths + sf(3)} frame={f} stagger={0.6} />
					</div>
				</div>
			)}
		</AbsoluteFill>
	);
};

/** RGB split, the AE "chromatic aberration" pass, as an SVG filter scaled per frame. */
const ChromaFilter = ({ amount, id }) => (
	<svg width={0} height={0} style={{ position: 'absolute' }}>
		<filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
			<feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
			<feOffset in="r" dx={amount} dy={0} result="ro" />
			<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
			<feOffset in="gb" dx={-amount * 0.6} dy={0} result="gbo" />
			<feBlend in="ro" in2="gbo" mode="screen" />
		</filter>
	</svg>
);

// ======================================================================
// Peel: the After frame splits into layers that fly back in 3D
// ======================================================================

const LAYERS = [
	{ clip: 'inset(0 1020px 480px 0)', rx: 18, ry: -28, tx: -520, ty: -60, delay: 0 }, // headline column
	{ clip: 'inset(0 0 0 880px)', rx: -12, ry: 34, tx: 560, ty: -120, delay: 3 }, // CRM card
	{ clip: 'inset(600px 1020px 0 0)', rx: 30, ry: -8, tx: -300, ty: 420, delay: 6 }, // toasts
];

const Peel = ({ frame, P }) => {
	const afterLast = sectionLength('after') - 1;
	// the meter bar flies from the HUD to the glass stem (same pose as camera key 0)
	const top = P([0, BAR_Y0 + BAR_H, 0]);
	const bot = P([0, BAR_Y0, 0]);
	const half = (P([BAR_W / 2, BAR_Y0 + BAR_H / 2, 0]).x - P([-BAR_W / 2, BAR_Y0 + BAR_H / 2, 0]).x) / 2;
	const target = { x: top.x - half, y: top.y, w: half * 2, h: bot.y - top.y };
	const fly = ease(frame, 4, sf(1.8), 0, 1, EXPO_IN_OUT);
	const bar = {
		x: lerp(METER_BAR.x, target.x, fly),
		y: lerp(METER_BAR.y, target.y, fly),
		w: lerp(METER_BAR.w, target.w, fly),
		h: lerp(METER_BAR.h, target.h, fly),
	};
	const barFade = ease(frame, sf(1.8), sf(1.8) + 16, 1, 0);
	const spin = Math.sin(fly * Math.PI) * 180;

	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<CameraMotionBlur shutterAngle={200} samples={8}>
				<AbsoluteFill style={{ perspective: 1600 }}>
					{LAYERS.map((l, i) => {
						const t = ease(frame, l.delay, l.delay + sf(1.6), 0, 1, EXPO_IN);
						if (t >= 1) return null;
						return (
							<AbsoluteFill key={i} style={{ clipPath: l.clip, transform: `translate3d(${l.tx * t}px, ${l.ty * t}px, ${-1400 * t}px) rotateX(${l.rx * t}deg) rotateY(${l.ry * t}deg)`, opacity: 1 - ease(frame, l.delay + sf(0.9), l.delay + sf(1.6), 0, 1) }}>
								<Freeze frame={afterLast}>
									<After wipe={false} />
								</Freeze>
							</AbsoluteFill>
						);
					})}
				</AbsoluteFill>
			</CameraMotionBlur>
			{barFade > 0 && (
				<div style={{ position: 'absolute', left: bar.x, top: bar.y, width: bar.w, height: bar.h, borderRadius: 4 + 6 * fly, transform: `perspective(900px) rotateY(${spin}deg)`, background: `linear-gradient(180deg, #ff8fa0, ${C.logoRed})`, boxShadow: `0 0 ${60 * fly}px rgba(255,31,61,0.45)`, opacity: barFade }} />
			)}
		</AbsoluteFill>
	);
};
