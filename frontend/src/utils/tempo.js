import { Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudSnow, CloudLightning } from 'lucide-react';

const tempos = {
    0: { descricao: 'Céu limpo', icone: Sun },
    1: { descricao: 'Predominantemente limpo', icone: CloudSun },
    2: { descricao: 'Parcialmente nublado', icone: CloudSun },
    3: { descricao: 'Nublado', icone: Cloud },
    45: { descricao: 'Neblina', icone: CloudFog },
    48: { descricao: 'Neblina com geada', icone: CloudFog },
    51: { descricao: 'Garoa fraca', icone: CloudDrizzle },
    53: { descricao: 'Garoa moderada', icone: CloudDrizzle },
    55: { descricao: 'Garoa forte', icone: CloudDrizzle },
    56: { descricao: 'Garoa congelante fraca', icone: CloudDrizzle },
    57: { descricao: 'Garoa congelante forte', icone: CloudDrizzle },
    61: { descricao: 'Chuva fraca', icone: CloudRain },
    63: { descricao: 'Chuva moderada', icone: CloudRain },
    65: { descricao: 'Chuva forte', icone: CloudRain },
    66: { descricao: 'Chuva congelante fraca', icone: CloudRain },
    67: { descricao: 'Chuva congelante forte', icone: CloudRain },
    71: { descricao: 'Neve fraca', icone: CloudSnow },
    73: { descricao: 'Neve moderada', icone: CloudSnow },
    75: { descricao: 'Neve forte', icone: CloudSnow },
    77: { descricao: 'Grãos de neve', icone: CloudSnow },
    80: { descricao: 'Pancadas de chuva fracas', icone: CloudRain },
    81: { descricao: 'Pancadas de chuva moderadas', icone: CloudRain },
    82: { descricao: 'Pancadas de chuva fortes', icone: CloudRain },
    85: { descricao: 'Pancadas de neve fracas', icone: CloudSnow },
    86: { descricao: 'Pancadas de neve fortes', icone: CloudSnow },
    95: { descricao: 'Trovoada', icone: CloudLightning },
    96: { descricao: 'Trovoada com granizo fraco', icone: CloudLightning },
    99: { descricao: 'Trovoada com granizo forte', icone: CloudLightning },
};

export const descreverTempo = (codigo) => tempos[codigo] || { descricao: 'Indefinido', icone: Cloud };
