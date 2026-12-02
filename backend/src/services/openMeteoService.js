const { apis } = require('../config/app');

const buscarCidade = async (nome) => {
    const params = new URLSearchParams({ name: nome, count: 1, language: 'pt', format: 'json' });
    const response = await fetch(`${apis.openMeteoGeocodingUrl}?${params}`);
    if (!response.ok) {
        throw new Error('ERRO_OPEN_METEO');
    }
    const data = await response.json();
    if (!data.results) {
        throw new Error('CIDADE_NAO_ENCONTRADA');
    }
    const local = data.results[0];
    return {
        cidade: local.name,
        estado: local.admin1,
        pais: local.country,
        latitude: local.latitude,
        longitude: local.longitude
    };
};

const buscarClima = async (latitude, longitude) => {
    const params = new URLSearchParams({
        latitude,
        longitude,
        current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
        timezone: 'auto',
        forecast_days: 1
    });
    const response = await fetch(`${apis.openMeteoForecastUrl}?${params}`);
    if (!response.ok) {
        throw new Error('ERRO_OPEN_METEO');
    }
    const data = await response.json();
    return {
        temperatura: data.current.temperature_2m,
        umidade: data.current.relative_humidity_2m,
        vento: data.current.wind_speed_10m,
        codigoTempo: data.current.weather_code,
        temperaturaMaxima: data.daily.temperature_2m_max[0],
        temperaturaMinima: data.daily.temperature_2m_min[0],
        chanceChuva: data.daily.precipitation_probability_max[0]
    };
};

module.exports = { buscarCidade, buscarClima };
