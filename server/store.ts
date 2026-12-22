import fs from 'node:fs';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { createSeedState } from './seed.js';
import type { StoreState } from './types.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

class Store extends EventEmitter {
  private state: StoreState;

  constructor() {
    super();
    this.state = this.load();
  }

  private load(): StoreState {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf-8');
        return JSON.parse(raw) as StoreState;
      }
    } catch {
      // Fall back to fresh seed on corrupted store
    }
    const fresh = createSeedState();
    this.persist(fresh);
    return fresh;
  }

  private persist(next: StoreState): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(next, null, 2), 'utf-8');
  }

  getState(): StoreState {
    return this.state;
  }

  update(mutator: (draft: StoreState) => void, eventName = 'state:updated'): StoreState {
    mutator(this.state);
    this.persist(this.state);
    this.emit(eventName, this.state);
    return this.state;
  }

  reset(): StoreState {
    this.state = createSeedState();
    this.persist(this.state);
    this.emit('state:updated', this.state);
    return this.state;
  }
}

export const store = new Store();
