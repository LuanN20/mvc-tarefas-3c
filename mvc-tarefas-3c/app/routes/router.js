const express = require("express");
const { body } = require("express-validator");
const { tarefasController } = require("../controllers/tarefasController");

const router = express.Router();

const validarTarefa = [
    body("nome")
        .trim()
        .isLength({ min: 4, max: 45 })
        .withMessage("O nome da tarefa precisa ter entre 4 e 45 caracteres."),
    body("prazo")
        .isISO8601({ strict: true, strictSeparator: true })
        .withMessage("Informe uma data valida no prazo.")
        .bail()
        .custom((value) => {
            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);

            const prazo = new Date(`${value}T00:00:00`);
            return prazo >= hoje;
        })
        .withMessage("O prazo precisa ser hoje ou uma data futura."),
    body("situacao")
        .isInt({ min: 0, max: 5 })
        .withMessage("A situacao precisa ser um numero entre 0 e 5.")
];

router.get("/", tarefasController.listar);
router.get("/tarefas/escondidas", tarefasController.listarEscondidas);
router.get("/cadastro", tarefasController.formularioCadastro);
router.get("/alterar", tarefasController.formularioEdicao);
router.post("/cadastro", validarTarefa, tarefasController.salvar);
router.post("/tarefas/:id/delete-logico", tarefasController.excluirLogicamente);
router.post("/tarefas/:id/delete-fisico", tarefasController.excluirFisicamente);

module.exports = router;
