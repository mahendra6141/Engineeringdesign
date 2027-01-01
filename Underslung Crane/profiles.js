// ACTUAL ROLLED PROFILES (IS 808 : 1989) : sloping flanges + root radius R1 + toe radius R2
(function () {
    "use strict";
    // vertex = [x, y, radius]; rounds every corner that has a radius
    function round(v) {
        const out = [];
        v.forEach(([x, y, r], i) => {
            if (!r) return out.push([x, y]);
            const unit = p => { const dx = p[0] - x, dy = p[1] - y, l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
            const a = unit(v[(i + v.length - 1) % v.length]), b = unit(v[(i + 1) % v.length]);
            const half = Math.acos(a[0] * b[0] + a[1] * b[1]) / 2;
            const d = r / Math.tan(half), bl = Math.hypot(a[0] + b[0], a[1] + b[1]);
            const cx = x + (a[0] + b[0]) / bl * r / Math.sin(half), cy = y + (a[1] + b[1]) / bl * r / Math.sin(half);
            const s = Math.atan2(y + a[1] * d - cy, x + a[0] * d - cx);
            let sweep = Math.atan2(y + b[1] * d - cy, x + b[0] * d - cx) - s;
            if (sweep > Math.PI) sweep -= 2 * Math.PI;
            if (sweep < -Math.PI) sweep += 2 * Math.PI;
            for (let k = 0; k <= 8; k++) out.push([cx + r * Math.cos(s + sweep * k / 8), cy + r * Math.sin(s + sweep * k / 8)]);
        });
        return out;
    }
    const tan = deg => Math.tan(deg * Math.PI / 180);

    window.Profiles = {
        // origin: bottom centre
        beam(b) {
            const H = b.width / 2, w = b.web / 2, D = b.depth, k = tan(b.slope), half = (H - w) / 2;
            const toe = b.flange - half * k, root = b.flange + half * k;
            return round([[-H,0],[H,0],[H,toe,b.r2],[w,root,b.r1],[w,D-root,b.r1],[H,D-toe,b.r2],[H,D],
                [-H,D],[-H,D-toe,b.r2],[-w,D-root,b.r1],[-w,root,b.r1],[-H,toe,b.r2]]);
        },
        // origin: back of web at bottom, flanges towards +x
        channel(c) {
            const B = c.width, w = c.web, D = c.depth, k = tan(c.slope), half = (B - w) / 2;
            const toe = c.flange - half * k, root = c.flange + half * k;
            return round([[0,0],[B,0],[B,toe,c.r2],[w,root,c.r1],[w,D-root,c.r1],[B,D-toe,c.r2],[B,D],[0,D]]);
        },
        // origin: outer corner, legs towards +x and +y
        angle(L, t, r1, r2) {
            return round([[0,0],[L,0],[L,t,r2],[t,t,r1],[t,L,r2],[0,L]]);
        },
        // drawing for Section Library (viewBox 400 x 350)
        draw(svg, points, width, depth) {
            const s = Math.min(220 / width, 260 / depth), x = 200 - width * s / 2, y = 175 - depth * s / 2;
            svg.setAttribute("viewBox", "0 0 400 350");
            svg.innerHTML = `<polygon points="${points.map(p => (x + p[0] * s) + "," + (y + (depth - p[1]) * s))}"
                fill="#7297B7" stroke="#315D80" stroke-width="1.5"/>
                <path d="M${x} ${y - 10}H${x + width * s}M${x - 10} ${y}V${y + depth * s}" stroke="currentColor"/>
                <text x="200" y="${y - 15}" text-anchor="middle" font-size="12" fill="currentColor">B = ${width}</text>
                <text x="${x - 15}" y="175" text-anchor="end" font-size="12" fill="currentColor">D = ${depth}</text>`;
        }
    };
})();
