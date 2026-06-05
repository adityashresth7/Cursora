import express from 'express';
import http from 'http';
import WebSocket, { WebSocketServer } from 'ws';
import * as Y from 'yjs';
import yUtils from 'y-websocket/bin/utils';
import { MongodbPersistence } from 'y-mongodb-provider';
import cors from 'cors';

const { setupWSConnection } = yUtils;

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

const mdbTemplate = 'mongodb://cursora:cursora@ac-bkdbuda-shard-00-00.vtrskgr.mongodb.net:27017,ac-bkdbuda-shard-00-01.vtrskgr.mongodb.net:27017,ac-bkdbuda-shard-00-02.vtrskgr.mongodb.net:27017/test?ssl=true&replicaSet=atlas-13kl13-shard-0&authSource=admin&retryWrites=true&w=majority&appName=Cluster0';
const mdb = new MongodbPersistence(mdbTemplate, {
  collectionName: 'yjs-transactions',
  flushSize: 100,
  multipleCollections: false
});

wss.on('connection', (ws, req) => {
  const docName = new URL(req.url, `http://${req.headers.host}`).searchParams.get('room') || 'default';
  
  setupWSConnection(ws, req, {
    docName,
    gc: true,
  });
  
  const doc = yUtils.docs.get(docName);
  
  if (doc && !doc.isPersisted) {
    doc.isPersisted = true;
    mdb.bindState(docName, doc).then(() => {
      console.log(`Document ${docName} bound to MongoDB`);
    });
  }
});

const PORT = parseInt(process.env.PORT || '3001', 10);
server.listen(PORT, () => {
  console.log(`WebSocket server configured with MongoDB on port ${PORT}`);
});
