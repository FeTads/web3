import { useState } from 'react';
import { Search } from 'lucide-react';
import config from '../../config/app';
import { buscarCep } from '../../services/enderecoService';
import { mascararCep, mascararTelefone, somenteDigitos } from '../../utils/mascaras';

const TAMANHO_CEP = 8;

const valoresIniciais = (usuario = {}) => ({
    nome: usuario.nome || '',
    email: usuario.email || '',
    telefone: mascararTelefone(usuario.telefone || ''),
    dataNascimento: usuario.dataNascimento || '',
    cep: mascararCep(usuario.cep || ''),
    logradouro: usuario.logradouro || '',
    bairro: usuario.bairro || '',
    cidade: usuario.cidade || '',
    uf: usuario.uf || '',
    bio: usuario.bio || '',
});

function UsuarioForm({ usuario, onSubmit, textoBotao, children }) {
    const [valores, setValores] = useState(() => valoresIniciais(usuario));
    const [buscandoCep, setBuscandoCep] = useState(false);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState(null);
    const [sucesso, setSucesso] = useState(null);

    const alterar = (campo, valor) => setValores((atuais) => ({ ...atuais, [campo]: valor }));

    const preencherEndereco = async (cep) => {
        setBuscandoCep(true);
        setErro(null);
        try {
            const endereco = await buscarCep(cep);
            setValores((atuais) => ({
                ...atuais,
                logradouro: endereco.logradouro || atuais.logradouro,
                bairro: endereco.bairro || atuais.bairro,
                cidade: endereco.cidade,
                uf: endereco.uf,
            }));
        } catch (err) {
            setErro(err.response?.data?.err || 'Não foi possível buscar o CEP');
        } finally {
            setBuscandoCep(false);
        }
    };

    const handleCep = (valor) => {
        const mascarado = mascararCep(valor);
        alterar('cep', mascarado);
        const digitos = somenteDigitos(mascarado);
        if (digitos.length === TAMANHO_CEP && digitos !== somenteDigitos(valores.cep)) {
            preencherEndereco(digitos);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!valores.nome.trim() || !valores.email.trim()) {
            setErro('Preencha nome e email.');
            return;
        }
        setSalvando(true);
        setErro(null);
        setSucesso(null);
        try {
            await onSubmit({
                ...valores,
                telefone: somenteDigitos(valores.telefone),
                cep: somenteDigitos(valores.cep),
            });
            setSucesso('Dados salvos!');
        } catch (err) {
            console.error(err);
            setErro(err.response?.data?.err || 'Erro ao salvar');
        } finally {
            setSalvando(false);
        }
    };

    return (
        <form className="form-grade" onSubmit={handleSubmit}>
            <div className="form-secao">
                <h3>Dados pessoais</h3>
                <div className="form-linha">
                    <label className="form-field">
                        <span>Nome</span>
                        <input type="text" value={valores.nome} onChange={(e) => alterar('nome', e.target.value)} />
                    </label>
                    <label className="form-field">
                        <span>Email</span>
                        <input type="email" value={valores.email} onChange={(e) => alterar('email', e.target.value)} />
                    </label>
                </div>
                <div className="form-linha">
                    <label className="form-field">
                        <span>Telefone</span>
                        <input
                            type="tel"
                            value={valores.telefone}
                            onChange={(e) => alterar('telefone', mascararTelefone(e.target.value))}
                            placeholder="(00) 00000-0000"
                        />
                    </label>
                    <label className="form-field">
                        <span>Data de nascimento</span>
                        <input type="date" value={valores.dataNascimento} onChange={(e) => alterar('dataNascimento', e.target.value)} />
                    </label>
                </div>
            </div>

            <div className="form-secao">
                <h3>Endereço</h3>
                <div className="form-linha">
                    <label className="form-field">
                        <span>CEP {buscandoCep && <Search size={12} />}</span>
                        <input
                            type="text"
                            inputMode="numeric"
                            value={valores.cep}
                            onChange={(e) => handleCep(e.target.value)}
                            placeholder="00000-000"
                        />
                        <small className="form-dica">Preenche o endereço automaticamente (ViaCEP)</small>
                    </label>
                    <label className="form-field">
                        <span>Logradouro</span>
                        <input type="text" value={valores.logradouro} onChange={(e) => alterar('logradouro', e.target.value)} />
                    </label>
                </div>
                <div className="form-linha">
                    <label className="form-field">
                        <span>Bairro</span>
                        <input type="text" value={valores.bairro} onChange={(e) => alterar('bairro', e.target.value)} />
                    </label>
                    <label className="form-field">
                        <span>Cidade</span>
                        <input type="text" value={valores.cidade} onChange={(e) => alterar('cidade', e.target.value)} />
                    </label>
                    <label className="form-field">
                        <span>UF</span>
                        <input
                            type="text"
                            maxLength={2}
                            value={valores.uf}
                            onChange={(e) => alterar('uf', e.target.value.toUpperCase())}
                        />
                    </label>
                </div>
            </div>

            <div className="form-secao">
                <h3>Sobre</h3>
                <label className="form-field">
                    <span>Bio</span>
                    <textarea
                        rows={3}
                        maxLength={config.perfil.bioTamanhoMaximo}
                        value={valores.bio}
                        onChange={(e) => alterar('bio', e.target.value)}
                        placeholder="Conte um pouco sobre você"
                    />
                    <small className="form-dica">{valores.bio.length}/{config.perfil.bioTamanhoMaximo}</small>
                </label>
            </div>

            {children}

            {erro && <div className="form-erro">{erro}</div>}
            {sucesso && <div className="form-sucesso">{sucesso}</div>}

            <div className="modal-actions">
                <button type="submit" className="btn-primary" disabled={salvando}>
                    {salvando ? 'Salvando...' : textoBotao}
                </button>
            </div>
        </form>
    );
}

export default UsuarioForm;
