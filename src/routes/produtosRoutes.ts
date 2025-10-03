import { Router } from "express";
import {
    create,
    findAll,
    findOne,
    update,
    deleteProduct,
} from "../controllers/produtosController.ts";

const produtosRouter = Router();


produtosRouter.post("/produtos", create);       // Criação
produtosRouter.get("/produtos", findAll);       // Leitura (Lista)
produtosRouter.get("/produtos/:id", findOne);   // Leitura (Específica)
produtosRouter.put("/produtos/:id", update);    // Atualização
produtosRouter.delete("/produtos/:id", deleteProduct); // Exclusão

export default produtosRouter;