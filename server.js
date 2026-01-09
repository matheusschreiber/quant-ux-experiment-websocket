require('dotenv').config();
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });
const { randomUUID } = require('crypto');
const { Pool } = require('pg');

console.log('WebSocket server is running on ws://localhost:8080');

const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOST,
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: process.env.POSTGRES_PORT,
});

async function insertEvent(event) {
  const query = `
    INSERT INTO input_events(server_id, client_id, session_id, timestamp, type, payload)
    VALUES ($1, $2, $3, $4, $5, $6)
  `;
  const values = [
    event.server_id,
    event.client_id,
    event.session_id,
    event.timestamp,
    event.type,
    event.payload,
  ];
  await pool.query(query, values);
}


wss.on('connection', (ws) => {
    console.log(`[ws:${ws.server_id}] A new client connected!`);
    ws.server_id = randomUUID();

    ws.on('message', (message) => {
        var data = JSON.parse(message);
        console.log(`[ws:${ws.server_id}]: ${data.type} ${JSON.stringify(data.payload)}`);
        insertEvent({
            server_id: ws.server_id,
            client_id: data.client_id,
            session_id: data.session_id,
            timestamp: data.timestamp,
            type: data.type,
            payload: data.payload,
        }).catch(console.error);
    });

    ws.on('close', () => {
        console.log(`[ws:${ws.server_id}] Client has disconnected.`);
    });

    ws.on('error', (error) => {
        console.error(`[ws:${ws.server_id}] WebSocket error:`, error);
    });
});