import { test } from 'node:test'
import assert from 'node:assert/strict'
import { imageRepo, normalizeImageRef, staleImageTags } from '../../app/utils/old_images.js'

test('одно и то же имя программы в разных записях', () => {
  assert.equal(normalizeImageRef('docker.io/library/mysql:8.0'), 'mysql:8.0')
  assert.equal(normalizeImageRef('docker.io/ollama/ollama:0.33.3'), 'ollama/ollama:0.33.3')
  assert.equal(imageRepo('ollama/ollama:0.40.16'), 'ollama/ollama')
  assert.equal(imageRepo('ghcr.io/kiwix/kiwix-serve:3.8.2'), 'ghcr.io/kiwix/kiwix-serve')
  assert.equal(imageRepo('localhost:5000/app'), 'localhost:5000/app')
})

test('старые версии установленных программ — лишние, остальное не трогаем', () => {
  const installed = ['ollama/ollama:0.40.16', 'ghcr.io/kiwix/kiwix-serve:3.8.2']
  const local = [
    'ollama/ollama:0.40.16',
    'docker.io/ollama/ollama:0.33.3', // старая — лишняя
    'ghcr.io/kiwix/kiwix-serve:3.8.1', // старая — лишняя
    'ghcr.io/kiwix/kiwix-serve:3.8.2',
    'learningequality/kolibri:0.19.4', // не установлена, но из установщика — не трогаем
    'ollama/ollama:rocm', // работает в контейнере (AMD) — не трогаем
    '<none>:<none>',
  ]
  const used = ['ollama/ollama:rocm', 'ghcr.io/kiwix/kiwix-serve:3.8.2']
  assert.deepEqual(staleImageTags(installed, local, used), [
    'docker.io/ollama/ollama:0.33.3',
    'ghcr.io/kiwix/kiwix-serve:3.8.1',
  ])
})
