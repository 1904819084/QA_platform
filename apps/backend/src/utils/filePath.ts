import path from 'node:path';
import { env } from '../config/env';

export function storagePath(...segments: string[]) {
  return path.join(env.storageRoot, ...segments);
}

export function toPublicFilePath(filePath: string) {
  const relative = path.relative(env.storageRoot, filePath);
  return `/api/files/${relative.split(path.sep).join('/')}`;
}

export function fromPublicFilePath(publicPath: string) {
  const cleanPath = publicPath.replace(/^\/?api\/files\//, '');
  return storagePath(...cleanPath.split('/'));
}
