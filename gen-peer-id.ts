import { createEd25519PeerId } from '@libp2p/peer-id-factory'

const peerId = await createEd25519PeerId()
const exported = await peerId.toString()
console.log(JSON.stringify(exported, null, 2))