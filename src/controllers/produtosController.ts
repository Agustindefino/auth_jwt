// controllers/produtoController.ts

import { prismaClient } from "../../prisma/prisma.ts"; // Assumindo este caminho
import type { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import type { Request, Response } from "express";

interface AuthRequest extends Request {
    user?: {
        userId: number; 
        email: string;
        name: string;
        
    };
}

export const create = async (req: AuthRequest, res: Response) => {
    try {
        
        const { nome, descricao, preco, estoque, status } = req.body;
        const userId = req.user?.userId; 

        if (!userId) {
            return res.status(401).json({ error: "Usuário não autenticado." });
        }
        
        if (!nome || !preco || !estoque) {
            return res.status(400).json({ error: "Campos 'nome', 'preco' e 'estoque' são obrigatórios." });
        }

        const produto = await prismaClient.produto.create({
            data: {
                nome,
                descricao: descricao || null, 
                preco: parseFloat(preco), 
                estoque: parseInt(estoque), 
                status: status || 'DISPONIVEL', 
                userId: userId, 
            },
        });

        res.status(201).json({ message: "Produto criado com sucesso!", data: produto });

    } catch (error) {
        console.error("Erro ao criar produto:", error);
        res.status(500).json({ error: "Erro interno do servidor ao criar produto." });
    }
};

export const findAll = async (_: Request, res: Response) => {
    try {
        const produtos = await prismaClient.produto.findMany({
           
            include: {
                user: {
                    select: { id: true, name: true, email: true }
                }
            }
        });
        res.json(produtos);
    } catch (error) {
        console.error("Erro ao listar produtos:", error);
        res.status(500).json({ error: `Erro no servidor: ${error}` });
    }
};


export const findOne = async (req: Request, res: Response) => {
    try {
        const { id } = req.params; 

        const produto = await prismaClient.produto.findUnique({
            where: { id: id },
            include: { user: { select: { id: true, name: true } } }
        });

        if (!produto) {
            return res.status(404).json({ message: "Produto não encontrado." });
        }

        return res.json(produto);
    } catch (error) {
        console.error("Erro ao buscar produto:", error);
        res.status(500).json({ error: `Erro no servidor: ${error}` });
    }
};


export const update = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;
        const data = req.body;

        if (!userId) {
            return res.status(401).json({ error: "Usuário não autenticado." });
        }
        
        
        const produtoExistente = await prismaClient.produto.findUnique({
            where: { id: id },
            select: { userId: true } 
        });

        if (!produtoExistente) {
            return res.status(404).json({ error: "Produto não encontrado." });
        }

        
        if (produtoExistente.userId !== userId) {
          
            return res.status(403).json({ error: "Você não tem permissão para alterar este produto. (403 Forbidden)" });
        }

    
        const produtoAtualizado = await prismaClient.produto.update({
            where: { id: id },
            data: { 
                ...data,
                
                preco: data.preco ? parseFloat(data.preco) : undefined,
                estoque: data.estoque ? parseInt(data.estoque) : undefined,
            },
        });

        return res.status(200).json({
            message: "Produto atualizado com sucesso!",
            data: produtoAtualizado
        });

    } catch (error) {
        const prismaError = error as PrismaClientKnownRequestError;
        if (prismaError.code === "P2025") {
            return res.status(404).send('Produto não encontrado!');
        }
        console.error("Erro ao atualizar produto:", error);
        res.status(500).send(`Erro no servidor: ${error}`);
    }
};

export const deleteProduct = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: "Usuário não autenticado." });
        }

        // 1. VERIFICAÇÃO DE AUTORIZAÇÃO: Encontra o produto e checa o criador
        const produtoExistente = await prismaClient.produto.findUnique({
            where: { id: id },
            select: { userId: true } // Seleciona apenas o userId do produto
        });

        if (!produtoExistente) {
            return res.status(404).json({ error: "Produto não encontrado." });
        }

        if (produtoExistente.userId !== userId) {
            
            return res.status(403).json({ error: "Você não tem permissão para remover este produto. (403 Forbidden)" });
        }
        await prismaClient.produto.delete({
            where: { id: id },
        });

        res.status(200).send("Produto deletado com sucesso!");
    } catch (error) {
        const prismaError = error as PrismaClientKnownRequestError;
        if (prismaError.code === "P2025") {
            return res.status(404).send('Produto não encontrado!');
        }
        console.error("Erro ao deletar produto:", error);
        res.status(500).send(`Erro no servidor: ${error}`);
    }
};