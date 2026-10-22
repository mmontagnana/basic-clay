// Color helpers shared by the theme tools. Colors are lowercase "#rrggbb" or "#rrggbbaa" strings.

const channels = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const toHex = rgb => "#" + rgb.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("");

const rgbOf = hex => hex.toLowerCase().slice(0, 7);
const alphaOf = hex => (hex.length === 9 ? parseInt(hex.slice(7), 16) / 255 : 1);
const alphaSuffix = hex => hex.toLowerCase().slice(7);

function toHsl(hex) {
	const [r, g, b] = channels(hex);
	const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
	let h = 0;
	if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
	return { h: (h * 60 + 360) % 360, s: d === 0 ? 0 : (d / (1 - Math.abs(2 * l - 1))) * 100, l: l * 100 };
}

function fromHsl(h, s, l) {
	s /= 100; l /= 100;
	const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
	const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
	return toHex([f(0), f(8), f(4)]);
}

const linear = v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

// WCAG relative luminance
function luminance(hex) {
	const [r, g, b] = channels(rgbOf(hex)).map(linear);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Composites a (possibly transparent) color over an opaque background.
function blend(hex, background) {
	const a = alphaOf(hex), fg = channels(rgbOf(hex)), bg = channels(rgbOf(background));
	return toHex(fg.map((v, i) => v * a + bg[i] * (1 - a)));
}

// WCAG contrast ratio; a transparent foreground is composited over the background first.
function contrast(foreground, background) {
	const [a, b] = [luminance(blend(foreground, background)), luminance(background)].sort((x, y) => y - x);
	return (a + 0.05) / (b + 0.05);
}

// Piecewise-linear interpolation over [[x, y], ...] points sorted by x.
function interpolate(points, x) {
	for (let i = 1; i < points.length; i++) {
		const [x0, y0] = points[i - 1], [x1, y1] = points[i];
		if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
	}
	return points[points.length - 1][1];
}

module.exports = { rgbOf, alphaOf, alphaSuffix, toHsl, fromHsl, luminance, blend, contrast, interpolate };
