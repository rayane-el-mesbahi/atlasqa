import {dashboard} from './server.js'
const server=dashboard()
server.listen(4173,'127.0.0.1',()=>console.log('Open http://127.0.0.1:4173  |  Ctrl+C to stop'))
