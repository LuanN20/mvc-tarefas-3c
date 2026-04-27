const moment = require("moment");
const { validationResult } = require("express-validator");
const { tarefasModel } = require("../models/tarefasModel");

moment.locale("pt-br");

const situacoes = [
    "Cancelada",
    "Pendente",
    "Iniciada",
    "Finalizada",
    "Em Atraso",
    "Escondida"
];

const criarTarefaPadrao = () => ({
    id_tarefa: 0,
    nome_tarefa: "",
    prazo_tarefa: "",
    situacao_tarefa: 1
});

const montarTarefaDoBody = (body) => ({
    id_tarefa: Number(body.id || 0),
    nome_tarefa: body.nome || "",
    prazo_tarefa: body.prazo || "",
    situacao_tarefa: Number(body.situacao ?? 1)
});

const renderFormulario = (res, dados = {}) => {
    res.locals.moment = moment;
    res.render("pages/cadastro", {
        tituloAba: dados.tituloAba || "Cadastro de tarefa",
        tituloPagina: dados.tituloPagina || "Nova Tarefa",
        tarefa: dados.tarefa || criarTarefaPadrao(),
        erros: dados.erros || [],
        situacoes
    });
};

const tarefasController = {
    listar: async (req, res) => {
        res.locals.moment = moment;
        const linhas = await tarefasModel.findAll();

        res.render("pages/index", {
            tituloPagina: "Lista de tarefas a fazer - 3C",
            linhasTabela: linhas,
            situacoes,
            mostrandoEscondidas: false
        });
    },

    listarEscondidas: async (req, res) => {
        res.locals.moment = moment;
        const linhas = await tarefasModel.findHidden();

        res.render("pages/index", {
            tituloPagina: "Tarefas escondidas",
            linhasTabela: linhas,
            situacoes,
            mostrandoEscondidas: true
        });
    },

    formularioCadastro: (req, res) => {
        renderFormulario(res, {
            tituloAba: "Cadastro de tarefa",
            tituloPagina: "Nova Tarefa",
            tarefa: criarTarefaPadrao()
        });
    },

    formularioEdicao: async (req, res) => {
        const id = Number(req.query.id);
        const tarefa = await tarefasModel.findById(id);

        if (!tarefa.length) {
            return res.redirect("/");
        }

        renderFormulario(res, {
            tituloAba: "Edicao de tarefa",
            tituloPagina: "Alterar tarefa",
            tarefa: tarefa[0]
        });
    },

    salvar: async (req, res) => {
        const erros = validationResult(req);
        const tarefa = montarTarefaDoBody(req.body);
        const ehCadastro = tarefa.id_tarefa === 0;

        if (!erros.isEmpty()) {
            return renderFormulario(res, {
                tituloAba: ehCadastro ? "Cadastro de tarefa" : "Edicao de tarefa",
                tituloPagina: ehCadastro ? "Nova Tarefa" : "Alterar tarefa",
                tarefa,
                erros: erros.array()
            });
        }

        const payload = {
            id: tarefa.id_tarefa,
            nome: tarefa.nome_tarefa.trim(),
            prazo: tarefa.prazo_tarefa,
            situacao: tarefa.situacao_tarefa
        };

        if (ehCadastro) {
            await tarefasModel.create(payload);
        } else {
            await tarefasModel.update(payload);
        }

        return res.redirect(tarefa.situacao_tarefa === 5 ? "/tarefas/escondidas" : "/");
    },

    excluirLogicamente: async (req, res) => {
        await tarefasModel.logicalDelete(Number(req.params.id));
        return res.redirect("/");
    },

    excluirFisicamente: async (req, res) => {
        await tarefasModel.physicalDelete(Number(req.params.id));
        return res.redirect(req.get("referer") || "/");
    }
};

module.exports = { tarefasController, situacoes };
