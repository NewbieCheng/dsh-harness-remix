import test from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { runInNewContext } from 'node:vm'

const root = resolve(import.meta.dirname, '..')
const dependencyRoot = process.env.DSH_TEST_NODE_MODULES

test('UI skeleton builds in a temporary copy with external React', { skip: !dependencyRoot || !existsSync(join(dependencyRoot, 'esbuild')) }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-ui-build-'))
  try {
    cpSync(join(root, 'skills/dsh-ui-extension/assets/skeleton'), dir, { recursive: true })
    mkdirSync(join(dir, 'node_modules'), { recursive: true })
    cpSync(join(dependencyRoot, 'esbuild'), join(dir, 'node_modules/esbuild'), { recursive: true })
    cpSync(join(dependencyRoot, '@esbuild'), join(dir, 'node_modules/@esbuild'), { recursive: true })
    const run = spawnSync(process.execPath, ['scripts/build-client.mjs'], { cwd: dir, encoding: 'utf8' })
    assert.equal(run.status, 0, run.stdout + run.stderr)
    const bundle = readFileSync(join(dir, 'lib/client.js'), 'utf8')
    assert.match(bundle, /^window\.__ModuleLoader__\.load/)
    assert.match(bundle, /require\(["']react["']\)/)
    const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    for (const entry of [manifest.main, ...Object.values(manifest.exports)]) assert.ok(existsSync(join(dir, entry)), entry)
    assert.ok(manifest.files.includes(manifest.main))
    const builtPlugin = runInNewContext(bundle, { window: { __ModuleLoader__: { load({ id, factory }) {
      assert.equal(id, manifest.name)
      return factory(name => {
        assert.equal(name, 'react')
        return { createElement: (type, props, ...children) => ({ type, props, children }) }
      })
    } } } })
    const active = new Map()
    const effects = []
    const ctx = {
      effect(setup) { effects.push(setup()) },
      slots: {
        inject(name, setup) {
          const dispose = setup()
          assert.ok(active.has(name))
          return dispose
        },
        register(options, render) {
          assert.ok(!active.has(options.name), `duplicate registration for ${options.name}`)
          active.set(options.name, { options, render })
          return () => active.delete(options.name)
        },
      },
    }
    for (let i = 0; i < 2; i++) {
      builtPlugin.apply(ctx)
      assert.equal(active.get('sidebar.panellist').options.id, active.get('main').options.key)
      assert.equal(active.get('sidebar.panellist').render({ size: 16 }).type, 'svg')
      assert.equal(active.get('main').render().type, 'section')
      assert.ok(active.has('conversation.input.right'))
      assert.ok(active.has('settings.section'))
      for (const dispose of effects.splice(0).reverse()) dispose()
      assert.equal(active.size, 0)
    }
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
