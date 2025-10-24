import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertScoreSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post('/api/scores', async (req, res) => {
    try {
      const validatedData = insertScoreSchema.parse(req.body);
      const score = await storage.createScore(validatedData);
      res.status(201).json(score);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        const validationError = fromZodError(error);
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: validationError.message 
        });
      }
      console.error('Error creating score:', error);
      res.status(500).json({ error: 'Failed to create score' });
    }
  });

  app.get('/api/leaderboard', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const leaderboard = await storage.getLeaderboard(limit);
      
      const sortedLeaderboard = leaderboard.sort((a, b) => {
        const difficultyOrder = { easy: 1, medium: 2, hard: 3 };
        const aDiff = difficultyOrder[a.difficulty as keyof typeof difficultyOrder] || 0;
        const bDiff = difficultyOrder[b.difficulty as keyof typeof difficultyOrder] || 0;
        
        if (bDiff !== aDiff) {
          return bDiff - aDiff;
        }
        
        return a.completionTime - b.completionTime;
      });
      
      res.json(sortedLeaderboard);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
