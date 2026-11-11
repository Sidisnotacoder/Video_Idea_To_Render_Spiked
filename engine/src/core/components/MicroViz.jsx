import React from 'react';
import { C } from '../theme.js';
import { SPRING, ease, sp } from '../anim.js';
import { Icon } from './Icon.jsx';
import { Avatar } from './ui.jsx';
import { Waveform } from './Waveform.jsx';

/** Tiny looping product animations for the capability tiles. `t` = frames since the tile landed. */
export const MicroViz = ({ type, t, offset, w = 220 }) => {
	const H = 56;
	const box = { width: w, height: H, display: 'flex', alignItems: 'center', gap: 8 };
	switch (type) {
		case 'typing':
			return (
				<div style={{ ...box, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: 8 }}>
					{[0.95, 0.7, 0.45].map((m, i) => <div key={i} style={{ height: 8, borderRadius: 4, background: i === 2 ? C.red : C.s4, width: `${ease(t, i * 6, i * 6 + 14, 0, m) * 100}%` }} />)}
				</div>
			);
		case 'ping':
			return (
				<div style={{ ...box, justifyContent: 'center', position: 'relative' }}>
					{[0, 1, 2].map((i) => {
						const p = ((t + i * 10) % 30) / 30;
						return <div key={i} style={{ position: 'absolute', width: 14 + p * 60, height: 14 + p * 60, borderRadius: 99, border: `2px solid ${C.red}`, opacity: 1 - p }} />;
					})}
					<div style={{ width: 14, height: 14, borderRadius: 99, background: C.red }} />
				</div>
			);
		case 'chips':
			return (
				<div style={box}>
					{['p.2', 'Aug 12'].map((c, i) => {
						const s = sp(t, 2 + i * 5, SPRING.pop);
						return <div key={c} style={{ transform: `scale(${s})`, padding: '6px 12px', borderRadius: 99, border: `1px solid ${C.line2}`, color: C.text2, fontSize: 15, display: 'flex', gap: 6, alignItems: 'center' }}><Icon name="file" size={14} />{c}</div>;
					})}
				</div>
			);
		case 'shield': {
			const s = sp(t, 2, SPRING.pop);
			return <div style={{ ...box, justifyContent: 'center' }}><div style={{ transform: `scale(${s})`, filter: `drop-shadow(0 0 ${8 + 6 * Math.sin(t / 5)}px rgba(16,185,129,0.6))` }}><Icon name="shieldCheck" size={44} color={C.green} /></div></div>;
		}
		case 'cards':
			return (
				<div style={{ ...box, justifyContent: 'center', position: 'relative' }}>
					{[0, 1, 2].map((i) => {
						const s = ease(t, 2, 14, 0, 1);
						return <div key={i} style={{ position: 'absolute', width: 64, height: 44, borderRadius: 8, background: i === 2 ? C.red : C.s4, border: `1px solid ${C.line2}`, transform: `rotate(${(i - 1) * 14 * s}deg) translateX(${(i - 1) * 34 * s}px)` }} />;
					})}
				</div>
			);
		case 'alert':
			return (
				<div style={box}>
					<div style={{ width: 16, height: 16, borderRadius: 99, background: C.red, boxShadow: `0 0 0 ${4 + 4 * Math.abs(Math.sin(t / 6))}px rgba(239,68,68,0.25)` }} />
					<div style={{ flex: 1, height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${C.red} ${ease(t, 0, 16, 0, 70)}%, ${C.s4} 0)` }} />
				</div>
			);
		case 'wave':
			return <div style={box}><Waveform offset={offset} bars={20} width={w} height={44} /></div>;
		case 'dial': {
			const v = ease(t, 2, 24, 0, 0.78);
			const a = Math.PI * (1 - v);
			return (
				<div style={{ ...box, justifyContent: 'center' }}>
					<svg width="110" height="56" viewBox="0 0 110 56">
						<path d="M8 52 A47 47 0 0 1 102 52" fill="none" stroke={C.s4} strokeWidth="8" strokeLinecap="round" />
						<path d="M8 52 A47 47 0 0 1 102 52" fill="none" stroke={C.red} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${v * 148} 200`} />
						<line x1="55" y1="52" x2={55 + Math.cos(a) * 36} y2={52 - Math.sin(a) * 36} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
					</svg>
				</div>
			);
		}
		case 'medpic':
			return (
				<div style={box}>
					{'MEDPIC'.split('').map((l, i) => {
						const on = t > 3 + i * 3 && i < 5;
						return <div key={l} style={{ flex: 1, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 16, color: on ? C.green : C.muted, background: on ? 'rgba(16,185,129,0.14)' : C.s2, border: `1px solid ${on ? 'rgba(16,185,129,0.45)' : C.line}` }}>{l}</div>;
					})}
				</div>
			);
		case 'bars':
			return (
				<div style={{ ...box, alignItems: 'flex-end', height: H }}>
					{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ flex: 1, borderRadius: 4, background: i === 3 ? C.red : C.s4, height: `${ease(t, i * 2, i * 2 + 12, 10, 40 + 50 * Math.abs(Math.sin(i * 1.9 + t / 12)))}%` }} />)}
				</div>
			);
		case 'rank':
			return (
				<div style={{ ...box, flexDirection: 'column', alignItems: 'stretch', gap: 6, justifyContent: 'center' }}>
					{[0.9, 0.62, 0.4].map((m, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ fontSize: 12, color: C.muted, width: 12 }}>{i + 1}</span><div style={{ height: 8, borderRadius: 4, background: i === 0 ? C.red : C.s4, width: `${ease(t, i * 4, i * 4 + 14, 0, m) * 100}%` }} /></div>)}
				</div>
			);
		case 'avatars':
			return (
				<div style={{ ...box }}>
					{['DR', 'SO', 'PN'].map((a, i) => {
						const s = sp(t, i * 3, SPRING.pop);
						return <div key={a} style={{ marginLeft: i ? -12 : 0, transform: `scale(${s})` }}><Avatar initials={a} size={42} style={{ border: `3px solid ${C.s1}` }} /></div>;
					})}
				</div>
			);
		case 'toggle': {
			const k = ease(t, 6, 12, 0, 1);
			return (
				<div style={box}>
					<div style={{ width: 64, height: 36, borderRadius: 99, background: k > 0.5 ? C.green : C.s4, position: 'relative' }}><div style={{ position: 'absolute', top: 4, left: 4 + k * 28, width: 28, height: 28, borderRadius: 99, background: '#fff' }} /></div>
					<span style={{ fontSize: 15, color: k > 0.5 ? C.green : C.text2 }}>{k > 0.5 ? 'Auto-join on' : 'Off'}</span>
				</div>
			);
		}
		case 'branch': {
			const d = ease(t, 0, 18, 0, 1);
			return (
				<div style={{ ...box, justifyContent: 'center' }}>
					<svg width="150" height="56" viewBox="0 0 150 56">
						<path d="M10 28 C50 28 50 8 90 8 M10 28 C50 28 50 48 90 48 M90 8 L140 8 M90 48 L140 36 M90 48 L140 52" fill="none" stroke={C.s4} strokeWidth="3" />
						<path d="M10 28 C50 28 50 48 90 48 L140 36" fill="none" stroke={C.red} strokeWidth="3" strokeDasharray="200" strokeDashoffset={200 * (1 - d)} />
						{[[10, 28], [90, 8], [90, 48], [140, 36]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill={i === 3 || i === 2 ? C.red : C.text2} />)}
					</svg>
				</div>
			);
		}
		case 'check':
			return (
				<div style={{ ...box, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: 4 }}>
					{[0, 1].map((i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: ease(t, i * 6, i * 6 + 6, 0.3, 1) }}><Icon name="check" size={16} color={t > i * 6 + 4 ? C.green : C.muted} stroke={3} /><div style={{ height: 8, width: 120 - i * 30, borderRadius: 4, background: C.s4 }} /></div>)}
				</div>
			);
		case 'approve': {
			const done = t > 10;
			return <div style={box}><div style={{ padding: '9px 18px', borderRadius: 99, background: done ? C.green : C.red, fontWeight: 700, fontSize: 15, display: 'flex', gap: 8, alignItems: 'center', transform: `scale(${t > 7 && t < 11 ? 0.94 : 1})` }}>{done && <Icon name="check" size={15} stroke={3} />}{done ? 'Approved' : 'Approve'}</div></div>;
		}
		case 'mail': {
			const p = ease(t, 2, 20, 0, 1);
			return <div style={box}><Icon name="mail" size={30} color={C.text2} /><div style={{ flex: 1, height: 8, borderRadius: 4, background: C.s4, overflow: 'hidden' }}><div style={{ width: `${p * 100}%`, height: '100%', background: C.green }} /></div><span style={{ fontSize: 13, color: p >= 1 ? C.green : C.muted }}>Draft</span></div>;
		}
		case 'ring': {
			const p = ease(t, 2, 22, 0, 0.75);
			return (
				<div style={{ ...box, justifyContent: 'center' }}>
					<svg width="54" height="54" viewBox="0 0 54 54"><circle cx="27" cy="27" r="22" fill="none" stroke={C.s4} strokeWidth="6" /><circle cx="27" cy="27" r="22" fill="none" stroke={C.red} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${p * 138} 200`} transform="rotate(-90 27 27)" /></svg>
					<span style={{ fontSize: 15, color: C.text2 }}>{Math.round(p * 4)}/4 gaps closed</span>
				</div>
			);
		}
		case 'slider': {
			const p = ease(t, 2, 18, 0.2, 0.7);
			return (
				<div style={box}>
					<div style={{ flex: 1, height: 8, borderRadius: 4, background: C.s4, position: 'relative' }}>
						<div style={{ width: `${p * 100}%`, height: '100%', borderRadius: 4, background: C.red }} />
						<div style={{ position: 'absolute', left: `calc(${p * 100}% - 12px)`, top: -8, width: 24, height: 24, borderRadius: 99, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.5)' }} />
					</div>
					<span style={{ fontSize: 15, color: C.text2, width: 44, textAlign: 'right' }}>{Math.round(p * 500)}</span>
				</div>
			);
		}
		default:
			return <div style={box} />;
	}
};
