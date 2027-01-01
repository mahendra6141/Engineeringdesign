// DRAWING VIEWER : zoom (button / mouse wheel) aur drag
(function () {
    "use strict";
    const $ = id => document.getElementById(id);
    let zoom = 1, cx = 300, cy = 225, last = null;

    function apply() {
        const w = 600 / zoom, h = 450 / zoom;
        $("combinedDrawing").setAttribute("viewBox", `${cx - w / 2} ${cy - h / 2} ${w} ${h}`);
        $("zoomValue").textContent = Math.round(zoom * 100) + "%";
    }

    // point diya ho to wahi jagah mouse ke neeche rehti hai
    function setZoom(value, point) {
        const next = Math.min(10, Math.max(0.5, value));
        if (point) {
            cx = point.x + (cx - point.x) * zoom / next;
            cy = point.y + (cy - point.y) * zoom / next;
        }
        zoom = next;
        apply();
    }

    function reset() { zoom = 1; cx = 300; cy = 225; apply(); }
    window.Viewer = { reset };

    document.addEventListener("DOMContentLoaded", function () {
        const svg = $("combinedDrawing");
        $("zoomIn").addEventListener("click", () => setZoom(zoom * 1.25));
        $("zoomOut").addEventListener("click", () => setZoom(zoom / 1.25));
        $("zoomReset").addEventListener("click", reset);

        svg.addEventListener("wheel", e => {
            e.preventDefault();
            const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
            setZoom(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), point);
        }, { passive: false });

        svg.addEventListener("pointerdown", e => {
            last = { x: e.clientX, y: e.clientY };
            svg.setPointerCapture(e.pointerId);
        });
        svg.addEventListener("pointermove", e => {
            if (!last) return;
            const scale = svg.getScreenCTM().a;   // screen pixel per drawing unit
            cx -= (e.clientX - last.x) / scale;
            cy -= (e.clientY - last.y) / scale;
            last = { x: e.clientX, y: e.clientY };
            apply();
        });
        ["pointerup", "pointercancel"].forEach(type => svg.addEventListener(type, () => last = null));
    });
})();
