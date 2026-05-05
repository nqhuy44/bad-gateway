# Database Schema — Bad Gateway (Client-Side)

## Overview
Bad Gateway is a **Backendless MVP**. Persistence is handled via `localStorage` and state sharing is handled via **URL Hash serialization**.

## Save State (localStorage)
The key `bad_gateway_save` stores a JSON object:

```typescript
interface SaveData {
  version: string;
  unlockedLevels: number[];
  achievements: string[];
  settings: {
    musicVolume: number;
    sfxVolume: number;
    colorBlindMode: boolean;
  };
}
```

## Level State (URL Sharing)
For virality, level configurations are serialized into a compressed Base64 string using `lz-string` and appended to the URL hash.

### Schema:
```typescript
interface LevelHashState {
  levelId: string;
  nodes: {
    type: string;
    x: number;
    y: number;
    config?: any;
  }[];
  cables: {
    fromNode: string;
    fromPort: string;
    toNode: string;
    toPort: string;
  }[];
}
```

## Indexing Strategy
- Not applicable for `localStorage`.
- URL Hash is parsed once on level initialization.
