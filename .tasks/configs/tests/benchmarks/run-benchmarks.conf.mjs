import { join }                 from 'node:path'
import { iteePackageSourcesDirectory } from '@itee/tasks/sources/utils/packages.mjs'

export default [
    join( iteePackageSourcesDirectory, 'tests/benchmarks/run-benchmarks-for-backend.task.mjs' )
]