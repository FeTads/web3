export const formatarTemperatura = (valor) => (valor === null || valor === undefined ? '—' : `${Math.round(valor)}°C`);
