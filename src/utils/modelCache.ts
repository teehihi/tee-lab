import * as THREE from "three";
import { DRACOLoader, GLTFLoader, GLTF } from "three-stdlib";

// Enable Three.js global texture/file cache
THREE.Cache.enabled = true;

// Shared DRACO and GLTF Loader Instances
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath("/draco/");

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);


// The static archive avoids relying on CDN compression for binary GLBs.
async function loadPackedGLTF(url: string): Promise<GLTF> {
  const response = await fetch(url, { mode: "cors", credentials: "same-origin" });
  if (!response.ok) throw new Error(`Model request failed: ${response.status}`);

  const transfer = await response.arrayBuffer();
  const bytes = new Uint8Array(transfer);
  // Some hosts may already decode gzip via the response's Content-Encoding.
  const glb = bytes[0] === 0x1f && bytes[1] === 0x8b
    ? await new Response(
        new Blob([transfer]).stream().pipeThrough(new DecompressionStream("gzip"))
      ).arrayBuffer()
    : transfer;
  const path = new URL(".", new URL(url, document.baseURI)).href;
  return new Promise<GLTF>((resolve, reject) => gltfLoader.parse(glb, path, resolve, reject));
}

const textureLoader = new THREE.TextureLoader();

// In-Memory Global Caches
const gltfCache = new Map<string, GLTF>();
const textureCache = new Map<string, THREE.Texture>();
const activeLoadingPromises = new Map<string, Promise<any>>();

/**
 * Load GLTF Model with In-Memory Caching & Deduplication.
 * Returns a cloned scene instance so multiple components can render independent models instantly.
 */
export async function loadGLTFModel(url: string): Promise<GLTF> {
  // 1. Check in-memory GLTF cache
  if (gltfCache.has(url)) {
    const cached = gltfCache.get(url)!;
    return {
      ...cached,
      scene: cached.scene.clone(true),
    };
  }

  // 2. Check if already loading (deduplicate simultaneous requests)
  if (activeLoadingPromises.has(url)) {
    const cached = await activeLoadingPromises.get(url)!;
    return {
      ...cached,
      scene: cached.scene.clone(true),
    };
  }

  // Cache successful loads and clear failed attempts so they can be retried.
  const loadPromise = (url.endsWith(".glb.gz")
    ? loadPackedGLTF(url)
    : gltfLoader.loadAsync(url))
    .then((gltf) => {
      gltfCache.set(url, gltf);
      return gltf;
    })
    .finally(() => activeLoadingPromises.delete(url));

  activeLoadingPromises.set(url, loadPromise);
  const gltf = await loadPromise;
  return {
    ...gltf,
    scene: gltf.scene.clone(true),
  };
}

/**
 * Load & Cache Three.js Texture with Instant Memory Return
 */
export function loadCachedTexture(url: string): THREE.Texture {
  if (textureCache.has(url)) {
    return textureCache.get(url)!;
  }

  const texture = textureLoader.load(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(url, texture);
  return texture;
}
