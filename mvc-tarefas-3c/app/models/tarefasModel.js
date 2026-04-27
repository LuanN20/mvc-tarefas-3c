const pool = require("../../config/pool_conexoes");

let colunaSituacaoPromise;

const getColunaSituacao = async () => {
    if (!colunaSituacaoPromise) {
        colunaSituacaoPromise = (async () => {
            const [colunas] = await pool.query("show columns from tarefas");
            const nomes = colunas.map((coluna) => coluna.Field);

            if (nomes.includes("situacao_tarefa")) {
                return "situacao_tarefa";
            }

            if (nomes.includes("situaca_tarefa")) {
                return "situaca_tarefa";
            }

            throw new Error("A tabela tarefas nao possui coluna de situacao conhecida.");
        })().catch((erro) => {
            colunaSituacaoPromise = null;
            throw erro;
        });
    }

    return colunaSituacaoPromise;
};

const tarefasModel = {
    findAll: async () => {
        try {
            const colunaSituacao = await getColunaSituacao();
            const [linhas] = await pool.query(
                `select id_tarefa, nome_tarefa, prazo_tarefa, ${colunaSituacao} as situacao_tarefa, status_tarefa
                 from tarefas
                 where status_tarefa = 1 and ${colunaSituacao} <> 5
                 order by prazo_tarefa asc, id_tarefa asc`
            );
            return linhas;
        } catch (erro) {
            throw erro;
        }
    },

    findHidden: async () => {
        try {
            const colunaSituacao = await getColunaSituacao();
            const [linhas] = await pool.query(
                `select id_tarefa, nome_tarefa, prazo_tarefa, ${colunaSituacao} as situacao_tarefa, status_tarefa
                 from tarefas
                 where status_tarefa = 1 and ${colunaSituacao} = 5
                 order by prazo_tarefa asc, id_tarefa asc`
            );
            return linhas;
        } catch (erro) {
            throw erro;
        }
    },

    findById: async (id) => {
        try {
            const colunaSituacao = await getColunaSituacao();
            const [linhas] = await pool.query(
                `select id_tarefa, nome_tarefa, prazo_tarefa, ${colunaSituacao} as situacao_tarefa, status_tarefa
                 from tarefas
                 where status_tarefa = 1 and id_tarefa = ?
                 limit 1`,
                [id]
            );
            return linhas;
        } catch (erro) {
            throw erro;
        }
    },

    create: async (dados) => {
        try {
            const colunaSituacao = await getColunaSituacao();
            const [resultInsert] = await pool.query(
                `insert into tarefas (\`nome_tarefa\`, \`prazo_tarefa\`, \`${colunaSituacao}\`) values (?, ?, ?)`,
                [dados.nome, dados.prazo, dados.situacao]
            );
            return resultInsert;
        } catch (erro) {
            throw erro;
        }
    },

    update: async (dados) => {
        try {
            const colunaSituacao = await getColunaSituacao();
            const [resultUpdate] = await pool.query(
                `update tarefas
                 set \`nome_tarefa\` = ?, \`prazo_tarefa\` = ?, \`${colunaSituacao}\` = ?
                 where id_tarefa = ? and status_tarefa = 1`,
                [dados.nome, dados.prazo, dados.situacao, dados.id]
            );
            return resultUpdate;
        } catch (erro) {
            throw erro;
        }
    },

    logicalDelete: async (id) => {
        try {
            const colunaSituacao = await getColunaSituacao();
            const [resultUpdate] = await pool.query(
                `update tarefas set \`${colunaSituacao}\` = 5 where id_tarefa = ? and status_tarefa = 1`,
                [id]
            );
            return resultUpdate;
        } catch (erro) {
            throw erro;
        }
    },

    physicalDelete: async (id) => {
        try {
            const [resultDelete] = await pool.query(
                "delete from tarefas where id_tarefa = ?",
                [id]
            );
            return resultDelete;
        } catch (erro) {
            throw erro;
        }
    }
};

module.exports = { tarefasModel };
