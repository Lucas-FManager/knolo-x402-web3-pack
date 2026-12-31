import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

function runCli(args, options = {}) {
  return execFileSync('npx', ['-y', '@knolo/cli@6.2.11', ...args], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  });
}

function sha256Hex(filePath) {
  return createHash('sha256')
    .update(fs.readFileSync(filePath))
    .digest('hex');
}

test('1. both Apache-2.0 V5 Knowledge Images match their pins and verify offline (#309)', () => {
  const pins = JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'dist/two-pack-pins.json'), 'utf8')
  );

  const packs = [
    { key: 'skills', relPath: 'dist/skills.v5' },
    {
      key: 'agent-security-guardrails',
      relPath: 'dist/agent-security-guardrails.v5',
    },
  ];

  for (const { key, relPath } of packs) {
    const absPath = path.join(repoRoot, relPath);
    const pin = pins.scopes[key];
    assert.equal(sha256Hex(absPath), pin.sha256);

    const verified = JSON.parse(runCli(['verify', relPath]));
    assert.equal(verified.verified, true);
    assert.equal(verified.format, 'v5-knowledge-image');
    assert.equal(verified.stateRoot, pin.stateRoot);
  }
});

test('2. two-pack compose-and-attest sidecar preserves both stateRoots and fails closed on byte tampering (#308)', () => {
  const pins = JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'dist/two-pack-pins.json'), 'utf8')
  );
  const record = JSON.parse(
    fs.readFileSync(
      path.join(repoRoot, 'composition/composition.json'),
      'utf8'
    )
  );
  const attestation = JSON.parse(
    fs.readFileSync(
      path.join(repoRoot, 'composition/attestation.json'),
      'utf8'
    )
  );

  assert.equal(
    record.host.stateRoot,
    pins.scopes['agent-security-guardrails'].stateRoot
  );
  const upstream = record.members.find((m) => m.alias === 'x402-protocol');
  assert.ok(upstream);
  assert.equal(upstream.stateRoot, pins.scopes.skills.stateRoot);
  assert.notEqual(record.compositionRoot, record.host.stateRoot);
  assert.notEqual(record.compositionRoot, upstream.stateRoot);
  assert.equal(attestation.statement, 'cited');
  assert.equal(attestation.compositionRoot, record.compositionRoot);

  assert.match(runCli(['compose', 'verify', 'composition']), /^VERIFIED\s*$/);
  assert.match(
    runCli([
      'attest',
      'verify',
      'composition/attestation.json',
      '--composition',
      'composition',
    ]),
    /^VERIFIED\s*$/
  );

  // Flipping one byte of a copied member in a temp copy must fail closed with COMPOSITION_DIGEST_MISMATCH.
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'knolo-compose-tamper-'));
  try {
    const tamperedDir = path.join(tmpDir, 'composition');
    fs.cpSync(path.join(repoRoot, 'composition'), tamperedDir, {
      recursive: true,
    });
    const memberCopy = path.join(
      tamperedDir,
      'members',
      'x402-protocol.knolo'
    );
    const bytes = fs.readFileSync(memberCopy);
    bytes[bytes.length - 1] ^= 1;
    fs.writeFileSync(memberCopy, bytes);

    assert.throws(
      () => runCli(['compose', 'verify', tamperedDir]),
      (error) => {
        const out = `${error.stdout ?? ''}${error.stderr ?? ''}`;
        assert.match(out, /COMPOSITION_DIGEST_MISMATCH/);
        return true;
      }
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('3. both redacted portable receipt bundles verify, cite, and fail closed if query text is hidden (#309, #310)', () => {
  const cases = [
    {
      receiptRel: 'receipts/x402-web3.receipt.json',
      packRel: 'dist/skills.v5',
      expectedId: 'qr_475c1ad4a2cd48c5b0f9e46e',
      expectedCitationRel: 'receipts/x402-web3.citation.json',
    },
    {
      receiptRel: 'receipts/agent-security-guardrails.receipt.json',
      packRel: 'dist/agent-security-guardrails.v5',
      expectedId: 'qr_9ecf924325524b36be3bd95d',
      expectedCitationRel: 'receipts/agent-security-guardrails.citation.json',
    },
  ];

  for (const item of cases) {
    const bundle = JSON.parse(
      fs.readFileSync(path.join(repoRoot, item.receiptRel), 'utf8')
    );
    assert.deepEqual(bundle.redacted, { caller: true });
    assert.equal('caller' in bundle.receipt, false);
    assert.equal('recordDigest' in bundle.receipt, false);
    assert.equal(typeof bundle.receipt.query, 'string');
    assert.ok(bundle.receipt.query.length > 0);

    const report = JSON.parse(
      runCli(['receipt', 'verify', item.receiptRel, '--pack', item.packRel])
    );
    assert.equal(report.ok, true);
    assert.equal(report.receiptId, item.expectedId);
    assert.equal(report.redactedCaller, true);
    assert.equal(report.integrity, 'record-and-replay');
    assert.equal(report.decision, 'allow');

    const citation = JSON.parse(
      runCli(['receipt', 'cite', item.receiptRel, '--pack', item.packRel])
    );
    const expectedCitation = JSON.parse(
      fs.readFileSync(path.join(repoRoot, item.expectedCitationRel), 'utf8')
    );
    assert.deepEqual(citation, expectedCitation);

    // Attempting to hide or replace receipt.query must fail closed on receipt verify (#310).
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'knolo-receipt-hide-'));
    try {
      const hiddenPath = path.join(tmpDir, 'hidden-query.receipt.json');
      const mutated = structuredClone(bundle);
      mutated.receipt.query = '[REDACTED]';
      fs.writeFileSync(hiddenPath, JSON.stringify(mutated, null, 2) + '\n');
      assert.throws(() =>
        runCli(['receipt', 'verify', hiddenPath, '--pack', item.packRel])
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});

test('4. two-mount @knolo/mcp@0.2.4 search exports separate matching redacted receipts across both packs (#308, #310)', async () => {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'knolo-two-mount-'));
  try {
    const auditDir = path.join(workDir, 'audit');
    fs.mkdirSync(auditDir, { recursive: true });
    const policyPath = path.join(workDir, 'policy.json');
    fs.writeFileSync(
      policyPath,
      JSON.stringify(
        {
          version: 1,
          default: 'deny',
          rules: [
            {
              effect: 'allow',
              action: 'query',
              principal: 'box:reader',
              kind: 'chunk',
            },
            {
              effect: 'allow',
              action: 'read',
              principal: 'box:reader',
              kind: 'chunk',
            },
          ],
        },
        null,
        2
      ) + '\n'
    );

    const pins = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'dist/two-pack-pins.json'), 'utf8')
    );
    const mcpConfigPath = path.join(workDir, 'knolo-mcp.json');
    fs.writeFileSync(
      mcpConfigPath,
      JSON.stringify(
        {
          agentId: 'mcp',
          sessionId: 'sensitive-session-should-be-redacted',
          auditDir,
          mounts: [
            {
              id: 'skills',
              path: path.join(repoRoot, 'dist/skills.v5'),
              sha256: pins.scopes.skills.sha256,
              stateRoot: pins.scopes.skills.stateRoot,
              policyPath,
              agents: ['mcp'],
              principal: 'box:reader',
            },
            {
              id: 'agent-security-guardrails',
              path: path.join(repoRoot, 'dist/agent-security-guardrails.v5'),
              sha256: pins.scopes['agent-security-guardrails'].sha256,
              stateRoot: pins.scopes['agent-security-guardrails'].stateRoot,
              policyPath,
              agents: ['mcp'],
              principal: 'box:reader',
            },
          ],
        },
        null,
        2
      ) + '\n'
    );

    const child = spawn(
      'npx',
      ['-y', '@knolo/mcp@0.2.4', '--config', mcpConfigPath],
      { stdio: ['pipe', 'pipe', 'pipe'] }
    );
    const responses = new Map();
    let waiter = null;
    let buf = '';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      buf += chunk;
      let idx;
      while ((idx = buf.indexOf('\n')) !== -1) {
        const line = buf.slice(0, idx).trim();
        buf = buf.slice(idx + 1);
        if (!line) continue;
        try {
          const msg = JSON.parse(line);
          if (msg.id !== undefined) {
            responses.set(msg.id, msg);
            waiter?.();
          }
        } catch {}
      }
    });
    const send = (msg) => child.stdin.write(JSON.stringify(msg) + '\n');
    const waitId = async (id) => {
      while (!responses.has(id)) {
        await new Promise((resolve) => {
          waiter = resolve;
        });
      }
      return responses.get(id);
    };

    try {
      send({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2024-11-05',
          capabilities: {},
          clientInfo: { name: 'two-pack-smoke', version: '1.0.0' },
        },
      });
      await waitId(1);
      send({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} });

      send({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: {
          name: 'knolo_search',
          arguments: {
            query: 'ERC-8021 calldata suffix 80218021',
            imageIds: ['skills'],
            limit: 4,
          },
        },
      });
      const r1 = JSON.parse((await waitId(2)).result.content[0].text);
      assert.equal(r1.receipts.length, 1);
      assert.equal(r1.receipts[0].imageId, 'skills');
      assert.ok(r1.hits.length >= 1);

      send({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
          name: 'knolo_search',
          arguments: {
            query: 'EIP-3009 nonce IN_FLIGHT',
            imageIds: ['agent-security-guardrails'],
            limit: 4,
          },
        },
      });
      const r2 = JSON.parse((await waitId(3)).result.content[0].text);
      assert.equal(r2.receipts.length, 1);
      assert.equal(r2.receipts[0].imageId, 'agent-security-guardrails');
      assert.ok(r2.hits.length >= 1);

      const out1 = path.join(workDir, 'skills.redacted.receipt.json');
      const out2 = path.join(workDir, 'guardrails.redacted.receipt.json');
      runCli([
        'receipt',
        'export',
        r1.receipts[0].receiptId,
        '--config',
        mcpConfigPath,
        '--redact',
        '--out',
        out1,
      ]);
      runCli([
        'receipt',
        'export',
        r2.receipts[0].receiptId,
        '--config',
        mcpConfigPath,
        '--redact',
        '--out',
        out2,
      ]);

      assert.equal(
        fs.readFileSync(out1, 'utf8').includes('sensitive-session'),
        false
      );
      assert.equal(
        fs.readFileSync(out2, 'utf8').includes('sensitive-session'),
        false
      );

      const v1 = JSON.parse(
        runCli(['receipt', 'verify', out1, '--pack', 'dist/skills.v5'])
      );
      const v2 = JSON.parse(
        runCli([
          'receipt',
          'verify',
          out2,
          '--pack',
          'dist/agent-security-guardrails.v5',
        ])
      );
      assert.equal(v1.ok, true);
      assert.equal(v1.redactedCaller, true);
      assert.equal(v2.ok, true);
      assert.equal(v2.redactedCaller, true);
    } finally {
      child.kill();
    }
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
});
