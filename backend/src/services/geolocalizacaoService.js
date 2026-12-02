const { apis } = require('../config/app');

const buscarLocal = async (latitude, longitude) => {
    const params = new URLSearchParams({
        latitude,
        longitude,
        localityLanguage: apis.reverseGeocodingIdioma,
    });

    let response;
    try {
        response = await fetch(`${apis.reverseGeocodingUrl}?${params}`);
    } catch (err) {
        throw new Error('ERRO_GEOLOCALIZACAO');
    }
    if (!response.ok) {
        throw new Error('ERRO_GEOLOCALIZACAO');
    }

    const data = await response.json();
    const cidade = data.locality || data.city;
    if (!cidade) {
        throw new Error('LOCAL_NAO_ENCONTRADO');
    }
    return {
        cidade,
        estado: data.principalSubdivision || null,
        pais: data.countryName || null,
        latitude,
        longitude,
    };
};

module.exports = { buscarLocal };
