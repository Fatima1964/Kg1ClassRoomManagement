// AniDoodle by Alex Greenshpun. Apache-2.0. See LICENSE.txt and NOTICE.txt.
// Adaptation: TypeScript annotations removed for direct browser use.
// Upstream: alexgreensh/anidoodle@4ae27d2c281fcfd01bce87ab13dc5ad4df81a795, skills/anidoodle/engine/src/canvas-core/input.ts
export const HZ = 60;
const freshDiscrete = (spec)=>({
        pointer: null,
        device: "mouse",
        hover: null,
        focus: null,
        pressed: null,
        scroll: spec.init?.scroll ?? 0,
        state: spec.init?.state ?? "idle",
        reduced: spec.init?.reduced ?? false,
        scale: 1,
        rects: {},
        fields: {},
        since: {},
        count: {}
    });
const copyDiscrete = (d)=>({
        ...d,
        rects: {
            ...d.rects
        },
        fields: {
            ...d.fields
        },
        since: {
            ...d.since
        },
        count: {
            ...d.count
        }
    });
const bump = (d, key, tick)=>{
    d.since[key] = tick;
    d.count[key] = (d.count[key] ?? 0) + 1;
};
const apply = (d, e)=>{
    const t = e.tick, tg = e.target;
    switch(e.type){
        case "move":
            d.pointer = [
                e.x ?? 0,
                e.y ?? 0
            ];
            if (typeof e.value === "string") d.device = e.value;
            bump(d, "move", t);
            break;
        case "leave":
            d.pointer = null;
            d.hover = null;
            bump(d, "leave", t);
            break;
        case "enter":
            if (tg) {
                d.hover = tg;
                bump(d, "hover", t);
                bump(d, `hover:${tg}`, t);
            }
            break;
        case "exit":
            if (tg && d.hover === tg) {
                d.hover = null;
                bump(d, "unhover", t);
            }
            break;
        case "down":
            d.pressed = tg ?? "self";
            bump(d, "press", t);
            bump(d, `press:${d.pressed}`, t);
            break;
        case "up":
            {
                const was = d.pressed;
                d.pressed = null;
                bump(d, "release", t);
                if (was && (tg ?? "self") === was) {
                    bump(d, "click", t);
                    bump(d, `click:${was}`, t);
                }
                break;
            }
        case "cancel":
            d.pressed = null;
            bump(d, "cancel", t);
            break;
        case "focus":
            if (tg) {
                d.focus = tg;
                bump(d, "focus", t);
                bump(d, `focus:${tg}`, t);
            }
            break;
        case "blur":
            if (tg && d.focus === tg) {
                d.focus = null;
                bump(d, "blur", t);
            }
            break;
        case "key":
            if (tg) {
                d.fields[tg] = {
                    len: Number(e.value ?? 0),
                    caret: e.x !== undefined ? [
                        e.x,
                        e.y ?? 0
                    ] : null
                };
                bump(d, "key", t);
                bump(d, `key:${tg}`, t);
            }
            break;
        case "scroll":
            d.scroll = clamp01(Number(e.value ?? 0));
            bump(d, "scroll", t);
            break;
        case "state":
            {
                const s = String(e.value ?? "idle");
                if (s !== d.state) {
                    d.state = s;
                    bump(d, "state", t);
                    bump(d, `state:${s}`, t);
                }
                break;
            }
        case "rect":
            if (tg) d.rects[tg] = {
                x: e.x ?? 0,
                y: e.y ?? 0,
                w: e.w ?? 0,
                h: e.h ?? 0
            };
            break;
        case "view":
            d.scale = Number(e.value ?? 1);
            break;
        case "motion":
            d.reduced = e.value === "reduce";
            break;
    }
};
const vec = (v)=>typeof v === "number" ? [
        v
    ] : [
        v[0],
        v[1]
    ];
const unvec = (a)=>a.length === 1 ? a[0] : [
        a[0],
        a[1]
    ];
const evalSeg = (s, w, t, z = 1)=>{
    const dt = t - s.t0;
    if (dt <= 0) return {
        x: s.tgt.map((g, i)=>g + s.x0[i]),
        v: s.v0.slice()
    };
    if (z < 1) {
        const wd = w * Math.sqrt(1 - z * z), ex = Math.exp(-z * w * dt), co = Math.cos(wd * dt), si = Math.sin(wd * dt);
        return {
            x: s.tgt.map((g, i)=>{
                const A = s.x0[i], B = (s.v0[i] + z * w * A) / wd;
                return g + ex * (A * co + B * si);
            }),
            v: s.tgt.map((_, i)=>{
                const A = s.x0[i], B = (s.v0[i] + z * w * A) / wd;
                return ex * ((B * wd - z * w * A) * co - (A * wd + z * w * B) * si);
            })
        };
    }
    const e = Math.exp(-w * dt);
    return {
        x: s.tgt.map((g, i)=>{
            const c = s.v0[i] + w * s.x0[i];
            return g + (s.x0[i] + c * dt) * e;
        }),
        v: s.tgt.map((_, i)=>{
            const c = s.v0[i] + w * s.x0[i];
            return (s.v0[i] - w * c * dt) * e;
        })
    };
};
const same = (a, b)=>a.length === b.length && a.every((v, i)=>v === b[i]);
const CP = 60;
const caches = new WeakMap();
const initFold = (spec)=>{
    const d = freshDiscrete(spec), segs = {};
    for (const [k, s] of Object.entries(spec.springs)){
        const g = vec(s.target(d));
        segs[k] = {
            t0: 0,
            tgt: g,
            x0: g.map(()=>0),
            v0: g.map(()=>0)
        };
    }
    return {
        tick: -1,
        idx: 0,
        d,
        segs,
        ref: null
    };
};
const cloneFold = (f, tick)=>({
        tick,
        idx: f.idx,
        d: copyDiscrete(f.d),
        segs: {
            ...f.segs
        },
        ref: f.ref
    });
const advance = (spec, log, f, to)=>{
    while(f.idx < log.length && log[f.idx].tick <= to){
        const e = log[f.idx];
        if (!Number.isFinite(e.tick) || e.tick < 0) throw new Error(`input log: event ${f.idx} has tick ${e.tick}`);
        if (f.ref && e.tick < f.ref.tick) throw new Error(`input log: ticks go backwards at event ${f.idx} (${f.ref.tick} -> ${e.tick})`);
        apply(f.d, e);
        for (const [k, s] of Object.entries(spec.springs)){
            const g = vec(s.target(f.d)), seg = f.segs[k];
            if (same(g, seg.tgt)) continue;
            if (f.d.reduced) {
                f.segs[k] = {
                    t0: e.tick,
                    tgt: g,
                    x0: g.map(()=>0),
                    v0: g.map(()=>0)
                };
                continue;
            }
            const { x, v } = evalSeg(seg, s.omega, e.tick, s.zeta);
            f.segs[k] = {
                t0: e.tick,
                tgt: g,
                x0: x.map((xi, i)=>xi - g[i]),
                v0: v
            };
        }
        f.ref = e;
        f.idx++;
    }
    f.tick = to;
};
export const stateAt = (tick, log, spec)=>{
    const t = Math.max(0, Math.floor(tick));
    let bySpec = caches.get(spec);
    if (!bySpec) {
        bySpec = new WeakMap();
        caches.set(spec, bySpec);
    }
    let cps = bySpec.get(log);
    if (!cps) {
        cps = [
            initFold(spec)
        ];
        bySpec.set(log, cps);
    }
    const valid = (c)=>(c.idx === 0 || log[c.idx - 1] === c.ref) && (c.idx >= log.length || log[c.idx].tick > c.tick);
    let k = Math.min(cps.length - 1, Math.floor(t / CP));
    while(k > 0 && !valid(cps[k])){
        cps.length = k;
        k--;
    }
    const f = cloneFold(cps[k], cps[k].tick);
    for(let b = (k + 1) * CP; b <= t; b += CP){
        advance(spec, log, f, b);
        if (cps.length === b / CP) cps.push(cloneFold(f, b));
    }
    advance(spec, log, f, t);
    const spring = {}, vel = {};
    for (const [k2, s] of Object.entries(spec.springs)){
        const r = evalSeg(f.segs[k2], s.omega, t, s.zeta);
        spring[k2] = unvec(r.x);
        vel[k2] = unvec(r.v);
    }
    return {
        ...f.d,
        tick: t,
        attention: attentionOf(f.d),
        spring,
        vel
    };
};
export const restState = (tick, spec)=>{
    const d = freshDiscrete(spec), spring = {}, vel = {};
    for (const [k, s] of Object.entries(spec.springs)){
        const g = s.target(d);
        spring[k] = g;
        vel[k] = typeof g === "number" ? 0 : [
            0,
            0
        ];
    }
    return {
        ...d,
        tick,
        attention: null,
        spring,
        vel
    };
};
export const clamp01 = (v)=>v <= 0 ? 0 : v >= 1 ? 1 : v;
export const ease = (u)=>{
    const v = clamp01(u);
    return v >= 1 ? 1 : v * v * (3 - 2 * v);
};
export const lerp = (a, b, u)=>u >= 1 ? b : a + (b - a) * u;
export const centre = (r)=>[
        r.x + r.w / 2,
        r.y + r.h / 2
    ];
export const attentionOf = (d)=>d.focus && d.hover ? (d.since.focus ?? -1) >= (d.since.hover ?? -1) ? d.focus : d.hover : d.focus ?? d.hover;
export const lookTarget = (d, rest, caretFirst = true)=>{
    const a = attentionOf(d);
    if (a && caretFirst && d.fields[a]?.caret) return d.fields[a].caret;
    if (a && d.rects[a]) return centre(d.rects[a]);
    return d.pointer ?? rest;
};
export const gaze = (eye, at, reach, near = 120)=>{
    const dx = at[0] - eye[0], dy = at[1] - eye[1], d = Math.hypot(dx, dy);
    if (d < 1e-6) return [
        0,
        0
    ];
    const k = reach * Math.tanh(d / near);
    return [
        dx / d * k,
        dy / d * k
    ];
};
export const lean = (from, at, max, range = 300)=>max * Math.tanh((at[0] - from[0]) / range);
export const parallax = (at, c, depth, range)=>[
        -depth * range[0] * Math.tanh((at[0] - c[0]) / (c[0] || 1)),
        -depth * range[1] * Math.tanh((at[1] - c[1]) / (c[1] || 1))
    ];
export const clip = (s, key, len)=>{
    const t0 = s.since[key];
    if (t0 === undefined) return null;
    const f = s.tick - t0;
    return f >= 0 && f < len ? {
        f,
        u: f / len,
        n: s.count[key] ?? 1
    } : null;
};
export const ticksSince = (s, key)=>s.since[key] === undefined ? Infinity : s.tick - s.since[key];
export const reactionSeed = (s, key)=>{
    let h = 2166136261;
    const str = `${key}|${s.since[key] ?? -1}|${s.count[key] ?? 0}`;
    for(let i = 0; i < str.length; i++){
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
};
export const scrollSpan = (p, a = 0, b = 1)=>clamp01((p - a) / Math.max(1e-9, b - a));
export const loopFilm = (piece)=>({
        meta: {
            title: piece.meta.title,
            W: piece.meta.W,
            H: piece.meta.H,
            fps: HZ,
            bpm: 120,
            durationFrames: piece.meta.loop
        },
        assets: {
            images: {}
        },
        shots: [
            {
                id: "loop",
                start: 0,
                end: piece.meta.loop,
                draw: (ctx, f, env)=>piece.draw(ctx, f, env, restState(f, piece.input))
            }
        ]
    });
