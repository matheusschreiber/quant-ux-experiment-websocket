const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });
const { randomUUID } = require('crypto');

console.log('WebSocket server is running on ws://localhost:8080');

wss.on('connection', (ws) => {
    console.log(`[ws:${ws.server_id}] A new client connected!`);
    ws.server_id = randomUUID();

    ws.on('message', (message) => {
        var data = JSON.parse(message);
        console.log(`[ws:${ws.server_id}]: ${data.type} ${JSON.stringify(data.payload)}`);
    });

    ws.on('close', () => {
        console.log(`[ws:${ws.server_id}] Client has disconnected.`);
    });

    ws.on('error', (error) => {
        console.error(`[ws:${ws.server_id}] WebSocket error:`, error);
    });
});