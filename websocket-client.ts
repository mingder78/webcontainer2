// websocket-client.ts
class WebSocketClient {
    private ws: WebSocket | null = null;
    private url: string;

    constructor(url: string) {
        this.url = url;
    }

    connect(): void {
        try {
            this.ws = new WebSocket(this.url);

            // Event listener for when the connection is established
            this.ws.onopen = () => {
                console.log('WebSocket connection established');
                this.sendMessage('hello');
            };

            // Event listener for incoming messages
            this.ws.onmessage = (event: MessageEvent) => {
                console.log('Received message:', event.data);
            };

            // Event listener for connection errors
            this.ws.onerror = (error: Event) => {
                console.error('WebSocket error:', error);
            };

            // Event listener for when the connection is closed
            this.ws.onclose = () => {
                console.log('WebSocket connection closed');
                this.ws = null;
            };
        } catch (error) {
            console.error('Failed to initialize WebSocket:', error);
        }
    }

    sendMessage(message: string): void {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(message);
            console.log('Sent message:', message);
        } else {
            console.error('WebSocket is not connected');
        }
    }

    disconnect(): void {
        if (this.ws) {
            this.ws.close();
        }
    }
}

// Usage example
const client = new WebSocketClient('ws://localhost:8080'); // Replace with your WebSocket server URL
client.connect();

// Optional: Disconnect after some time
setTimeout(() => {
    client.disconnect();
}, 5000);