const LIMITE_LATITUDE = 90;
const LIMITE_LONGITUDE = 180;

const coordenadaValida = (valor, limite) =>
    typeof valor === 'number' && Number.isFinite(valor) && Math.abs(valor) <= limite;

const validarCoordenadas = ({ latitude, longitude }) => {
    if (!coordenadaValida(latitude, LIMITE_LATITUDE) || !coordenadaValida(longitude, LIMITE_LONGITUDE)) {
        return 'Coordenadas inválidas';
    }
    return null;
};

module.exports = { validarCoordenadas, LIMITE_LATITUDE, LIMITE_LONGITUDE };
