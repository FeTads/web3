import { useRef, useState } from 'react';
import { ImagePlus, X, Send } from 'lucide-react';
import Avatar from '../Avatar/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import { criarPublicacao } from '../../services/publicacaoService';
import { validarImagem } from '../../utils/arquivos';
import config from '../../config/app';

const { social, upload } = config;

function Composer({ onPublicado }) {
    const { usuario } = useAuth();
    const inputRef = useRef(null);
    const [texto, setTexto] = useState('');
    const [imagem, setImagem] = useState(null);
    const [preview, setPreview] = useState(null);
    const [publicando, setPublicando] = useState(false);
    const [erro, setErro] = useState(null);

    const limparImagem = () => {
        if (preview) URL.revokeObjectURL(preview);
        setImagem(null);
        setPreview(null);
    };

    const handleImagem = (e) => {
        const arquivo = e.target.files[0];
        e.target.value = '';
        if (!arquivo) return;
        const erroImagem = validarImagem(arquivo);
        if (erroImagem) {
            setErro(erroImagem);
            return;
        }
        limparImagem();
        setErro(null);
        setImagem(arquivo);
        setPreview(URL.createObjectURL(arquivo));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!texto.trim() && !imagem) return;
        setPublicando(true);
        setErro(null);
        try {
            const publicacao = await criarPublicacao({ texto: texto.trim(), imagem });
            setTexto('');
            limparImagem();
            onPublicado(publicacao);
        } catch (err) {
            console.error(err);
            setErro(err.response?.data?.err || 'Erro ao publicar');
        } finally {
            setPublicando(false);
        }
    };

    const vazio = !texto.trim() && !imagem;

    return (
        <form className="card composer" onSubmit={handleSubmit}>
            <div className="composer-topo">
                <Avatar nome={usuario?.nome} foto={usuario?.foto} tamanho={42} />
                <textarea
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    maxLength={social.publicacaoTamanhoMaximo}
                    placeholder={`No que você está pensando, ${usuario?.nome?.split(' ')[0] || ''}?`}
                    rows={3}
                />
            </div>

            {preview && (
                <div className="composer-preview">
                    <img src={preview} alt="Pré-visualização" />
                    <button type="button" onClick={limparImagem} title="Remover imagem"><X size={16} /></button>
                </div>
            )}

            {erro && <div className="form-erro">{erro}</div>}

            <div className="composer-rodape">
                <input ref={inputRef} type="file" accept={upload.tiposPermitidos.join(',')} onChange={handleImagem} hidden />
                <button type="button" className="btn-secondary" onClick={() => inputRef.current.click()}>
                    <ImagePlus size={16} /> Imagem
                </button>
                <span className="texto-secundario">{texto.length}/{social.publicacaoTamanhoMaximo}</span>
                <button type="submit" className="btn-primary" disabled={publicando || vazio}>
                    <Send size={16} /> {publicando ? 'Publicando...' : 'Publicar'}
                </button>
            </div>
        </form>
    );
}

export default Composer;
