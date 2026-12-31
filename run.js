import {audit,save} from './engine.js'
const {file,checks,issues}=save(await audit(process.argv[2]))
console.log(file,checks,'checks,',issues,'unexpected results')
if(issues)process.exitCode=1
