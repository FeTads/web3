import { useRef, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import Avatar from '../Avatar/Avatar';
import config from '../../config/app';
import { validarImagem } from '../../utils/arquivos';
import './FotoUpload.css';

const { upload } = config;

function FotoUpload({ usuario, onEnviar, onRemover }) {
    const inputRef = useRef(null);
    const [enviando, setEnviando] = useState(false);
    const [aviso, setAviso] = useState(null);

    const executar = async (acao, mensagemSucesso, mensagemErro) => {
        setEnviando(true);
        setAviso(null);
        try {
            await acao();
            setAviso({ tipo: 'sucesso', texto: mensagemSucesso });
        } catch (err) {
            console.error(err);
            setAviso({ tipo: 'erro', texto: err.response?.data?.err || mensagemErro });
        } finally {
            setEnviando(false);
        }
    };

    const handleArquivo = (e) => {
        const arquivo = e.target.files[0];
        e.target.value = '';
        if (!arquivo) return;
        const erro = validarImagem(arquivo);
        if (erro) {
            setAviso({ tipo: 'erro', texto: erro });
            return;
        }
        executar(() => onEnviar(arquivo), 'Foto atualizada!', 'Erro ao enviar a foto');
    };

    const handleRemover = () => {
        if (!window.confirm('Remover a foto de perfil?')) return;
        executar(onRemover, 'Foto removida.', 'Erro ao remover a foto');
    };

    return (
        <div className="foto-upload">
            <Avatar nome={usuario.nome} foto={usuario.foto} tamanho={120} />
            <input ref={inputRef} type="file" accept={upload.tiposPermitidos.join(',')} onChange={handleArquivo} hidden />
            <div className="foto-upload-acoes">
                <button type="button" className="btn-primary" onClick={() => inputRef.current.click()} disabled={enviando}>
                    <Camera size={16} /> {enviando ? 'Enviando...' : usuario.foto ? 'Trocar' : 'Enviar foto'}
                </button>
                {usuario.foto && (
                    <button type="button" className="btn-secondary" onClick={handleRemover} disabled={enviando}>
                        <Trash2 size={16} />
                    </button>
                )}
            </div>
            <span className="texto-secundario">{upload.extensoes} até {upload.tamanhoMaximoMb} MB</span>
            {aviso && <div className={aviso.tipo === 'erro' ? 'form-erro' : 'form-sucesso'}>{aviso.texto}</div>}
        </div>
    );
}

export default FotoUpload;
