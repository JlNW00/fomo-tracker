import express from 'express';
import cors from 'cors';
import { getWallet, getTopWallets, getWalletCount } from '../services/database.js';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/wallets', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const wallets = await getTopWallets(limit);
    const total = await getWalletCount();
    res.json({ wallets, total, limit });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch wallets' });
  }
});

app.get('/api/wallets/:address', async (req, res) => {
  try {
    const wallet = await getWallet(req.params.address.toLowerCase());
    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }
    res.json(wallet);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch wallet' });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const total = await getWalletCount();
    res.json({
      totalFomoWallets: total,
      chain: 'Base',
      status: 'active',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});
