// Motion is on by default, even if the system asks for less of it (design decision of the project).
// Add ?motion=system to the address to honour the system setting.
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const forced = !/[?&]motion=system/.test(window.location.search);

export const prefersReducedMotion = reduce;

export const isStill = () => reduce.matches && !forced;
