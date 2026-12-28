import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NextResponse } from 'next/server';

const HASH_PATTERN = /^[0-9a-f]{40}$/;

function detectContentType(buffer: Buffer): string {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image/png';
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return 'application/octet-stream';
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ ref: string }> },
) {
  const { ref } = await context.params;
  if (!HASH_PATTERN.test(ref)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const assetPath = join(process.cwd(), 'docs', 'designs', 'assets', `${ref}.png`);
  if (!existsSync(assetPath)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const buffer = readFileSync(assetPath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      'content-type': detectContentType(buffer),
      'cache-control': 'public, max-age=31536000, immutable',
    },
  });
}
