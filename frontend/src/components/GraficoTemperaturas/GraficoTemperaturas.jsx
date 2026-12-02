import { descreverTempo } from '../../utils/tempo';
import { formatarTemperatura } from '../../utils/temperatura';
import { formatarDataHora } from '../../utils/data';
import './GraficoTemperaturas.css';

const ALTURA_MINIMA_PERCENTUAL = 2;

function GraficoTemperaturas({ previsoes }) {
    const dados = [...previsoes].reverse();
    const temperaturas = dados.map((previsao) => previsao.temperatura);
    const piso = Math.min(0, ...temperaturas);
    const teto = Math.max(...temperaturas, 1);
    const maior = Math.max(...temperaturas);
    const menor = Math.min(...temperaturas);

    return (
        <div className="dash-grafico" role="img" aria-label="Temperatura das últimas consultas por cidade">
            {dados.map((previsao) => {
                const altura = ((previsao.temperatura - piso) / (teto - piso)) * 100;
                const destaque = previsao.temperatura === maior || previsao.temperatura === menor;
                return (
                    <div key={previsao.id} className="dash-barra-coluna" tabIndex={0}>
                        <div className="dash-tooltip">
                            <strong>{previsao.cidade}</strong>
                            <span>{formatarTemperatura(previsao.temperatura)} · {descreverTempo(previsao.codigoTempo).descricao}</span>
                            <span>{formatarDataHora(previsao.createdAt)}</span>
                        </div>
                        <div className="dash-barra-area">
                            {destaque && <span className="dash-barra-valor">{formatarTemperatura(previsao.temperatura)}</span>}
                            <div className="dash-barra" style={{ height: `${Math.max(altura, ALTURA_MINIMA_PERCENTUAL)}%` }} />
                        </div>
                        <span className="dash-barra-rotulo" title={previsao.cidade}>{previsao.cidade}</span>
                    </div>
                );
            })}
        </div>
    );
}

export default GraficoTemperaturas;
