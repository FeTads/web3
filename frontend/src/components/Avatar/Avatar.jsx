import './Avatar.css';

const iniciais = (nome = '') =>
    nome.trim().split(/\s+/).slice(0, 2).map((parte) => parte[0]).join('').toUpperCase() || '?';

function Avatar({ nome, foto, tamanho = 36 }) {
    const estilo = { width: tamanho, height: tamanho, fontSize: tamanho * 0.4 };

    if (foto) {
        return <img src={foto} alt={nome} className="avatar" style={estilo} />;
    }
    return <div className="avatar avatar-iniciais" style={estilo}>{iniciais(nome)}</div>;
}

export default Avatar;
