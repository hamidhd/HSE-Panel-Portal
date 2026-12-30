import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

function resolveBuildVersion() {
  const builtAt = new Date().toISOString();
  let appVersion = '1.5.0';
  try {
    const pkgRaw = fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf-8');
    const pkg = JSON.parse(pkgRaw) as { version?: string };
    if (pkg.version) {
      appVersion = pkg.version;
    }
  } catch {
    // Fallback to default version string if package.json is unreadable
  }
  let commit = 'local';
  try {
    commit = execSync('git rev-parse --short HEAD', {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
  } catch {
    // Git metadata may not be available in all build environments
  }
  const version = `${appVersion}+${commit}-${Date.now().toString(36)}`;
  return { appVersion, version, commit, builtAt };
}

export default defineConfig(() => {
  const buildInfo = resolveBuildVersion();

  return {
    define: {
      __PORTAL_APP_VERSION__: JSON.stringify(buildInfo.appVersion),
      __PORTAL_BUILD_VERSION__: JSON.stringify(buildInfo.version),
      __PORTAL_BUILD_COMMIT__: JSON.stringify(buildInfo.commit),
      __PORTAL_BUILD_TIME__: JSON.stringify(buildInfo.builtAt),
    },
    plugins: [
      react(),
      tailwindcss(),
      // Emits dist/version.json on every build so clients detect newly deployed updates.
      {
        name: 'emit-portal-version-json',
        apply: 'build',
        generateBundle(): void {
          this.emitFile({
            type: 'asset',
            fileName: 'version.json',
            source: JSON.stringify(buildInfo, null, 2),
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
