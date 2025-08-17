import { createLibp2p } from 'libp2p';
import { tcp } from '@libp2p/tcp';
import { noise } from '@chainsafe/libp2p-noise';
import { yamux } from '@chainsafe/libp2p-yamux';
import { createEd25519PeerId } from '@libp2p/peer-id-factory';
import { pipe } from 'it-pipe';
import { toString as uint8ArrayToString } from 'uint8arrays/to-string';
import { fromString as uint8ArrayFromString } from 'uint8arrays/from-string';

async function createNode() {
    // Create a PeerId
    const peerId = await createEd25519PeerId();

    const node = await createLibp2p({
        transports: [tcp()],
        connectionEncrypters: [noise()],
        streamMuxers: [yamux()],
        addresses: {
            // Your node needs to listen somewhere too
            listen: ['/ip4/0.0.0.0/tcp/0']
        }
    })
    console.log('PeerID: ', node.peerId.toString())
  //  console.log('Multiaddrs: ', node.getMultiaddrs())
    return node;
}

async function main() {
    try {
        const [node1, node2] = await Promise.all([createNode(), createNode()]);

        await node1.peerStore.patch(node2.peerId, {
            multiaddrs: node2.getMultiaddrs()
        });

        node2.handle('/chat/1.0.0', ({ stream }) => {
            pipe(
                stream,
                async function* (source) {
                    for await (const msg of source) {
                        console.log(`Received: ${uint8ArrayToString(msg.subarray())}`);
                        yield uint8ArrayFromString('echo: ' + uint8ArrayToString(msg.subarray()))
                    }
                },
                stream.sink
            );
        });

        const stream = await node1.dialProtocol(node2.peerId, ['/chat/1.0.0']);
        console.log(stream.sink);
        console.log(stream.source);
        const message = uint8ArrayFromString('Hello, Yamux!');

        await pipe(
            [message],
            stream.sink
        );

        console.log('Connected to node2');
        console.log('Sent message:', uint8ArrayToString(message));
        console.log('Waiting for messages...');
        for await (const msg of stream.source) {
            console.log('Received:', uint8ArrayToString(msg.subarray()));
        }
        console.log('Closing streams and stopping nodes...');
        await stream.close();


        await Promise.all([node1.stop(), node2.stop()]);
    } catch (error) {
        console.error('Error:', error);
    }
}

main();