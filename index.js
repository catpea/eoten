export default class Eoten {
    constructor() {
        this.chain = [];
        this.history = [];
        this.metadata = new Map();
        this.listeners = new Map();

        // Create a function that will be our proxy target
        const chainFunction = (options) => {
            // When called as a function, add options to the last chain item
            if (this.chain.length > 0) {
                const lastItem = this.chain[this.chain.length - 1];
                if (typeof lastItem === 'string') {
                    this.chain[this.chain.length - 1] = {
                        name: lastItem,
                        options: options
                    };
                }
            }
            this._emit('call', options);
            return proxy;
        };

        // Bind the function to this instance
        const boundFunction = chainFunction.bind(this);

        // Create proxy around the bound function
        const proxy = new Proxy(boundFunction, {
            get: (target, prop) => {
                // Handle iteration
                if (prop === Symbol.iterator) {
                    return () => this.chain[Symbol.iterator]();
                }

                // Handle array-like indexing
                if (typeof prop === 'string' && !isNaN(prop)) {
                    return this.chain[parseInt(prop)];
                }

                // Symbol.toPrimitive for coercion
                if (prop === Symbol.toPrimitive) {
                    return (hint) => {
                        if (hint === 'string') return this.toString();
                        if (hint === 'number') return this.chain.length;
                        return this.toPath();
                    };
                }

                // Symbol for async iteration
                if (prop === Symbol.asyncIterator) {
                    return async function* () {
                        for (const item of this.chain) {
                            yield await Promise.resolve(item);
                        }
                    }.bind(this);
                }

                // Advanced methods
                if (prop === 'toArray') return () => [...this.chain];
                if (prop === 'toString') return () => JSON.stringify(this.chain, null, 2);
                if (prop === 'toPath') return () => this._toPath();
                if (prop === 'fromPath') return (path) => this._fromPath(path);
                if (prop === 'clear') return () => this._clear(proxy);
                if (prop === 'length') return this.chain.length;
                if (prop === 'last') return this.chain[this.chain.length - 1];
                if (prop === 'first') return this.chain[0];

                // Undo/Redo functionality
                if (prop === 'undo') return () => this._undo(proxy);
                if (prop === 'redo') return () => this._redo(proxy);
                if (prop === 'checkpoint') return () => this._checkpoint();

                // Branching
                if (prop === 'fork') return () => this._fork();
                if (prop === 'merge') return (other) => this._merge(other, proxy);

                // Functional operations
                if (prop === 'pipe') return (fn) => this._pipe(fn, proxy);
                if (prop === 'tap') return (fn) => this._tap(fn, proxy);
                if (prop === 'filter') return (fn) => this._filter(fn, proxy);
                if (prop === 'map') return (fn) => this._map(fn, proxy);
                if (prop === 'reduce') return (fn, init) => this._reduce(fn, init);

                // Execute chain against target
                if (prop === 'execute') return (target) => this._execute(target);
                if (prop === 'apply') return (target) => this._apply(target);

                // Conditionals
                if (prop === 'if') return (condition) => this._if(condition, proxy);
                if (prop === 'unless') return (condition) => this._unless(condition, proxy);

                // Events
                if (prop === 'on') return (event, handler) => this._on(event, handler);
                if (prop === 'off') return (event, handler) => this._off(event, handler);

                // Metadata
                if (prop === 'meta') return (key, value) => this._meta(key, value, proxy);
                if (prop === 'getMeta') return (key) => this.metadata.get(key);

                // Validation
                if (prop === 'validate') return (schema) => this._validate(schema);

                // Debugging
                if (prop === 'debug') return () => this._debug();
                if (prop === 'trace') return this._trace();

                // Ignore symbols (except handled ones) and special properties
                if (typeof prop === 'symbol' || prop === 'then') {
                    return undefined;
                }

                // Save to history before adding
                this._saveHistory();

                // Add property name to chain
                this.chain.push(prop);
                this._emit('add', prop);
                return proxy;
            },

            // Support 'in' operator
            has: (target, prop) => {
                if (typeof prop === 'string' && !isNaN(prop)) {
                    return parseInt(prop) < this.chain.length;
                }
                return prop in target || this.chain.some(item =>
                    typeof item === 'string' ? item === prop : item.name === prop
                );
            },

            // Support delete operator
            deleteProperty: (target, prop) => {
                if (typeof prop === 'string' && !isNaN(prop)) {
                    const index = parseInt(prop);
                    if (index >= 0 && index < this.chain.length) {
                        this._saveHistory();
                        this.chain.splice(index, 1);
                        this._emit('delete', index);
                        return true;
                    }
                }
                return false;
            }
        });

        return proxy;
    }

    // Convert chain to path string (e.g., "api.users[{limit:10}].posts")
    _toPath() {
        return this.chain.map(item => {
            if (typeof item === 'string') return item;
            return `${item.name}[${JSON.stringify(item.options)}]`;
        }).join('.');
    }

    // Parse path string back to chain
    _fromPath(path) {
        this.chain = [];
        const parts = path.split('.');
        for (const part of parts) {
            const match = part.match(/^([^[]+)(?:\[(.+)\])?$/);
            if (match) {
                const [, name, options] = match;
                if (options) {
                    this.chain.push({ name, options: JSON.parse(options) });
                } else {
                    this.chain.push(name);
                }
            }
        }
        return this;
    }

    // History management
    _saveHistory() {
        this.history.push([...this.chain]);
        // Keep only last 50 states
        if (this.history.length > 50) {
            this.history.shift();
        }
    }

    _undo(proxy) {
        if (this.history.length > 0) {
            this.chain = this.history.pop();
            this._emit('undo');
        }
        return proxy;
    }

    _redo(proxy) {
        // Simplified redo - would need a separate redo stack for full implementation
        return proxy;
    }

    _checkpoint() {
        this.checkpoint = [...this.chain];
        return this;
    }

    // Create a new independent fork
    _fork() {
        const fork = new Eoten();
        fork.chain = [...this.chain];
        fork.metadata = new Map(this.metadata);
        return fork;
    }

    // Merge another chain
    _merge(other, proxy) {
        if (other && other.chain) {
            this.chain.push(...other.chain);
            this._emit('merge', other.chain);
        }
        return proxy;
    }

    // Functional operations
    _pipe(fn, proxy) {
        const result = fn(this.chain);
        if (Array.isArray(result)) {
            this.chain = result;
        }
        return proxy;
    }

    _tap(fn, proxy) {
        fn(this.chain);
        return proxy;
    }

    _filter(fn, proxy) {
        this.chain = this.chain.filter(fn);
        return proxy;
    }

    _map(fn, proxy) {
        this.chain = this.chain.map(fn);
        return proxy;
    }

    _reduce(fn, initial) {
        return this.chain.reduce(fn, initial);
    }

    // Execute chain against a target object
    _execute(target) {
        let current = target;
        for (const item of this.chain) {
            if (typeof item === 'string') {
                current = current[item];
            } else {
                current = current[item.name](item.options);
            }
            if (current === undefined || current === null) break;
        }
        return current;
    }

    // Apply chain as a series of method calls
    async _apply(target) {
        let current = target;
        for (const item of this.chain) {
            if (typeof item === 'string') {
                if (typeof current[item] === 'function') {
                    current = await current[item]();
                } else {
                    current = current[item];
                }
            } else {
                current = await current[item.name](item.options);
            }
        }
        return current;
    }

    // Conditional chaining
    _if(condition, proxy) {
        if (!condition) {
            // Skip next chain addition
            this._skipNext = true;
        }
        return proxy;
    }

    _unless(condition, proxy) {
        return this._if(!condition, proxy);
    }

    // Event handling
    _on(event, handler) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(handler);
        return this;
    }

    _off(event, handler) {
        if (this.listeners.has(event)) {
            const handlers = this.listeners.get(event);
            const index = handlers.indexOf(handler);
            if (index > -1) handlers.splice(index, 1);
        }
        return this;
    }

    _emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(handler => handler(data, this.chain));
        }
    }

    // Metadata
    _meta(key, value, proxy) {
        if (value === undefined) {
            return this.metadata.get(key);
        }
        this.metadata.set(key, value);
        return proxy;
    }

    // Validation
    _validate(schema) {
        // Simple validation example - could be extended with JSON Schema, etc.
        for (let i = 0; i < schema.length; i++) {
            const rule = schema[i];
            const item = this.chain[i];

            if (rule.required && !item) {
                throw new Error(`Item at position ${i} is required`);
            }

            if (rule.type) {
                const itemType = typeof item === 'string' ? 'string' : 'object';
                if (itemType !== rule.type) {
                    throw new Error(`Item at position ${i} should be ${rule.type}, got ${itemType}`);
                }
            }

            if (rule.name && item !== rule.name && (!item.name || item.name !== rule.name)) {
                throw new Error(`Item at position ${i} should be named "${rule.name}"`);
            }
        }
        return true;
    }

    // Debugging
    _debug() {
        console.group('🔗 Chain Debug');
        console.log('Length:', this.chain.length);
        console.log('Chain:', this.chain);
        console.log('Path:', this._toPath());
        console.log('Metadata:', Object.fromEntries(this.metadata));
        console.log('History depth:', this.history.length);
        console.groupEnd();
        return this;
    }

    get _trace() {
        return new Proxy(() => {}, {
            get: (target, prop) => {
                console.log(`[TRACE] Accessing: ${prop}`);
                return this._trace;
            },
            apply: (target, thisArg, args) => {
                console.log(`[TRACE] Called with:`, args);
                return this._trace;
            }
        });
    }

    _clear(proxy) {
        this._saveHistory();
        this.chain = [];
        this.metadata.clear();
        this._emit('clear');
        return proxy;
    }
}
