import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import {
  PREVIEW_MAX_BYTES, canPreviewFilePath, readFilePreview,
} from '../src/host/remote/file-preview.js'
import { AssistantInputError } from '../src/host/core/store.js'

test('text file preview reads bounded content without executing or opening it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'work-assistant-preview-'))
  try {
    const path = join(dir, 'approval-test.txt')
    writeFileSync(path, 'line one\nline two\n')
    assert.equal(canPreviewFilePath(path), true)
    const preview = readFilePreview(path)
    assert.equal(preview.name, 'approval-test.txt')
    assert.equal(preview.text, 'line one\nline two\n')
    assert.equal(preview.truncated, false)
    assert.equal(preview.size, 18)

    const big = join(dir, 'big.log')
    writeFileSync(big, 'a'.repeat(PREVIEW_MAX_BYTES + 100))
    const bigPreview = readFilePreview(big)
    assert.equal(bigPreview.truncated, true)
    assert.equal(bigPreview.text.length, PREVIEW_MAX_BYTES)

    const binary = join(dir, 'bad.txt')
    writeFileSync(binary, Buffer.from([0x61, 0x00, 0x62]))
    assert.throws(() => readFilePreview(binary), error => error instanceof AssistantInputError
      && error.code === 'unsupported_preview')
    assert.throws(() => readFilePreview(join(dir, 'missing.txt')), error => error instanceof AssistantInputError
      && error.code === 'not_found')
    assert.throws(() => readFilePreview(join(dir, 'thing.exe')), error => error instanceof AssistantInputError
      && error.code === 'unsupported_preview')
    assert.equal(canPreviewFilePath(join(dir, 'thing.docx')), false)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
