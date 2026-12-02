import { MapPin, Droplets, Wind } from 'lucide-react';
import { descreverTempo } from '../../utils/tempo';

function PrevisaoAnexo({ previsao }) {
    const tempo = descreverTempo(previsao.codigoTempo);
    const Icone = tempo.icone;

    return (
        <div className="previsao-anexo">
            <Icone size={40} color="var(--primary-color)" />
            <div className="previsao-anexo-info">
                <div className="previsao-anexo-local">
                    <MapPin size={12} /> {[previsao.cidade, previsao.estado].filter(Boolean).join(', ')}
                </div>
                <div className="previsao-anexo-temp">{Math.round(previsao.temperatura)}°C</div>
                <div className="texto-secundario">{tempo.descricao}</div>
            </div>
            <div className="previsao-anexo-detalhes">
                <span>Máx {Math.round(previsao.temperaturaMaxima)}° · Mín {Math.round(previsao.temperaturaMinima)}°</span>
                <span><Droplets size={12} /> {previsao.umidade}%</span>
                <span><Wind size={12} /> {Math.round(previsao.vento)} km/h</span>
            </div>
        </div>
    );
}

export default PrevisaoAnexo;
