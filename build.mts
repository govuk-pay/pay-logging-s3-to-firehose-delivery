import packageJson from './package.json' with { type: "json" }
import { build } from 'esbuild'

import * as fs from 'fs'
import { ZipArchive } from 'archiver'

import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

void build({
  logLevel: 'info',
  bundle: true,
  minify: false,
  platform: 'node',
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.js',
  target: `node${packageJson.engines['node']}`,
  external: ['@aws-sdk/client-firehose', '@aws-sdk/client-s3']
}).then(() => {
  const output = fs.createWriteStream(__dirname + `/dist/${packageJson.name}-v${packageJson.version}.zip`)
  const archive = new ZipArchive({
    zlib: { level: 9 }
  })
  archive.pipe(output)
  const lambdaCode = __dirname + '/dist/index.js'
  archive.append(fs.createReadStream(lambdaCode), { name: 'index.js' })
  void archive.finalize()
})
