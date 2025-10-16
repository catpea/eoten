# 🔗 Eoten

A powerful JavaScript Proxy-based utility for building fluent, chainable APIs with method recording, options support, and advanced chain manipulation features.
Eoten are beings typically with similar power to the gods.

## ✨ Features

- **Fluent Interface**: Natural chaining syntax like `api.users.posts.comments`
- **Options Support**: Add parameters to any chain link `users({limit: 10})`
- **Full Iteration**: Works with `for...of`, spread operator, and array methods
- **History & Undo**: Track and revert chain modifications
- **Event System**: Listen to chain events
- **Chain Execution**: Execute chains against real objects
- **Functional Operations**: Transform chains with `map`, `filter`, `reduce`
- **Path Notation**: Convert chains to/from string paths
- **And much more!**

## 📦 Installation

```sh

npm install eoten

```

```javascript

import Eoten from 'eoten';
const chain = new Eoten();

// No dependencies required - pure JavaScript!

```

## 🚀 Quick Start

```javascript

import Eoten from 'eoten';

const chain = new Eoten();

// Build a chain
chain.api.v2.users({limit: 10}).posts.latest;

// Get the chain as an array
console.log(chain.toArray());
// Output: ["api", "v2", {name: "users", options: {limit: 10}}, "posts", "latest"]

// Iterate over the chain
for (const item of chain) {
    console.log(item);
}
```

## 📖 Basic Usage

### Simple Chaining

```javascript
const chain = new Eoten();
chain.database.connect.tables.users.findAll;

console.log(chain.toArray());
// ["database", "connect", "tables", "users", "findAll"]
```

### With Options

```javascript
const chain = new Eoten();
chain.api
    .authenticate({token: 'xyz'})
    .users({limit: 20, offset: 0})
    .filter({active: true})
    .sort({field: 'createdAt', order: 'desc'});

console.log(chain.toArray());
// [
//   "api",
//   {name: "authenticate", options: {token: "xyz"}},
//   {name: "users", options: {limit: 20, offset: 0}},
//   {name: "filter", options: {active: true}},
//   {name: "sort", options: {field: "createdAt", order: "desc"}}
// ]
```

### Building a Query DSL

```javascript
const query = new Eoten();
query
    .select('*')
    .from('orders')
    .join({table: 'customers', on: 'orders.customer_id = customers.id'})
    .where({status: 'pending'})
    .orderBy({column: 'created_at', direction: 'DESC'})
    .limit(50);

// Convert to SQL-like path
console.log(query.toPath());
// "select.from.join[{...}].where[{...}].orderBy[{...}].limit"
```

## 🔧 Advanced Features

### 🔄 Iteration Support

```javascript
const chain = new Eoten();
chain.step1.step2({option: true}).step3;

// Use with for...of
for (const step of chain) {
    console.log(step);
}

// Use with spread operator
const steps = [...chain];

// Use with Array.from
const array = Array.from(chain);

// Array-like indexing
console.log(chain[0]);  // "step1"
console.log(chain[1]);  // {name: "step2", options: {option: true}}
console.log(chain.length);  // 3

// Check if index exists
console.log(2 in chain);  // true
console.log(10 in chain); // false
```

### 📝 Path Notation

```javascript
const chain = new Eoten();

// Build from path string
chain.fromPath('api.users[{"limit":10}].posts[{"sort":"date"}]');

console.log(chain.toArray());
// ["api", {name: "users", options: {limit: 10}}, {name: "posts", options: {sort: "date"}}]

// Convert to path string
const chain2 = new Eoten();
chain2.db.users({active: true}).orders({status: 'pending'});
console.log(chain2.toPath());
// "db.users[{"active":true}].orders[{"status":"pending"}]"
```

### ↩️ History & Undo

```javascript
const chain = new Eoten();

chain.step1.step2;
chain.checkpoint();  // Save current state

chain.step3.step4;
console.log(chain.length);  // 4

chain.undo();
console.log(chain.length);  // 2 (back to checkpoint)

// History is automatically maintained
chain.clear().api.v1;
chain.undo();  // Restores the chain before clear
```

### 🌿 Branching & Forking

```javascript
const main = new Eoten();
main.api.v2.users;

// Create an independent fork
const fork1 = main.fork();
const fork2 = main.fork();

fork1.posts.recent;
fork2.settings.profile;

console.log(main.toArray());   // ["api", "v2", "users"]
console.log(fork1.toArray());  // ["api", "v2", "users", "posts", "recent"]
console.log(fork2.toArray());  // ["api", "v2", "users", "settings", "profile"]

// Merge chains
main.merge(fork1);
console.log(main.toArray());   // ["api", "v2", "users", "posts", "recent"]
```

### 🔄 Functional Operations

```javascript
const chain = new Eoten();
chain.api.users({limit: 10}).posts.comments({sort: 'date'});

// Pipe - transform the entire chain
chain.pipe(items =>
    items.filter(item => typeof item === 'string')
);
console.log(chain.toArray());  // ["api", "posts"]

// Map - transform each item
const chain2 = new Eoten();
chain2.one.two.three
    .map(item => item.toUpperCase());
console.log(chain2.toArray());  // ["ONE", "TWO", "THREE"]

// Filter
const chain3 = new Eoten();
chain3.api.users({limit: 10}).posts.comments
    .filter(item => typeof item !== 'string');
// Only keeps items with options

// Reduce
const chain4 = new Eoten();
chain4.a.b.c.d;
const concatenated = chain4.reduce((acc, item) => acc + item, '');
console.log(concatenated);  // "abcd"

// Tap - side effects without modifying
chain.tap(items => console.log('Current length:', items.length));
```

### 🎯 Chain Execution

```javascript
// Execute against a real object
const api = {
    users: function(opts) {
        console.log('Getting users with', opts);
        return {
            posts: function() {
                return ['post1', 'post2'];
            }
        };
    }
};

const chain = new Eoten();
chain.users({limit: 5}).posts;

const result = chain.execute(api);
console.log(result);  // ['post1', 'post2']

// Async execution with apply
const asyncApi = {
    fetch: async (endpoint) => {
        return { data: `Data from ${endpoint}` };
    }
};

const chain2 = new Eoten();
chain2.fetch('users');
const data = await chain2.apply(asyncApi);
console.log(data);  // { data: 'Data from users' }
```

### 📢 Event System

```javascript
const chain = new Eoten();

// Listen to events
chain.on('add', (item, currentChain) => {
    console.log(`Added: ${item}, Chain length: ${currentChain.length}`);
});

chain.on('clear', () => {
    console.log('Chain was cleared!');
});

chain.on('call', (options) => {
    console.log('Function called with:', options);
});

// Trigger events
chain.api.users({limit: 10});
// Logs: "Added: api, Chain length: 1"
// Logs: "Added: users, Chain length: 2"
// Logs: "Function called with: {limit: 10}"

chain.clear();
// Logs: "Chain was cleared!"

// Remove listener
const handler = () => console.log('test');
chain.on('add', handler);
chain.off('add', handler);
```

### 🏷️ Metadata

```javascript
const chain = new Eoten();
chain.api.v2.users;

// Attach metadata
chain.meta('version', '2.0.0')
     .meta('timestamp', Date.now())
     .meta('authenticated', true);

// Retrieve metadata
console.log(chain.getMeta('version'));  // "2.0.0"
console.log(chain.getMeta('authenticated'));  // true

// Metadata persists through operations
const fork = chain.fork();
console.log(fork.getMeta('version'));  // "2.0.0"
```

### ✅ Validation

```javascript
const chain = new Eoten();
chain.api.users({limit: 10}).posts;

// Define a schema
const schema = [
    { required: true, type: 'string', name: 'api' },
    { required: true, type: 'object' },
    { required: true, type: 'string', name: 'posts' }
];

try {
    chain.validate(schema);
    console.log('Chain is valid!');
} catch (error) {
    console.error('Validation failed:', error.message);
}
```

### 🐛 Debugging

```javascript
const chain = new Eoten();
chain.api.users({limit: 10}).posts.comments;

// Debug output
chain.debug();
// 🔗 Chain Debug
// Length: 4
// Chain: ["api", {name: "users", options: {limit: 10}}, "posts", "comments"]
// Path: api.users[{"limit":10}].posts.comments
// Metadata: {}
// History depth: 3

// Trace mode - logs all property access
chain.trace.someMethod.anotherMethod;
// [TRACE] Accessing: someMethod
// [TRACE] Accessing: anotherMethod
```

### 🔀 Conditional Chaining

```javascript
const chain = new Eoten();
const useCache = true;
const isAuthenticated = false;

chain
    .api
    .if(useCache).cache({ttl: 3600})
    .unless(isAuthenticated).authenticate({token: 'xyz'})
    .users
    .get;

// Only adds cache and authenticate based on conditions
```

## 🎮 Real-World Examples

### Building a Fetch Wrapper

```javascript
class APIClient {
    constructor(baseURL) {
        this.baseURL = baseURL;
        this.chain = new Eoten();
    }

    build() {
        const path = this.chain.toPath().replace(/\[.*?\]/g, '');
        const options = this.chain
            .filter(item => typeof item === 'object')
            .reduce((acc, item) => ({...acc, ...item.options}), {});

        return {
            url: `${this.baseURL}/${path}`,
            options
        };
    }
}

const client = new APIClient('https://api.example.com');
client.chain.v2.users({auth: 'token'}).profile({id: 123});
console.log(client.build());
// { url: 'https://api.example.com/v2/users/profile', options: {auth: 'token', id: 123} }
```

### Creating a SQL Query Builder

```javascript
class QueryBuilder {
    constructor() {
        this.chain = new Eoten();
    }

    toSQL() {
        let sql = '';
        for (const item of this.chain) {
            if (item === 'select') sql += 'SELECT * ';
            else if (item === 'from') sql += 'FROM ';
            else if (item.name === 'where') {
                const conditions = Object.entries(item.options)
                    .map(([k, v]) => `${k} = '${v}'`)
                    .join(' AND ');
                sql += `WHERE ${conditions} `;
            }
            else if (typeof item === 'string') sql += `${item} `;
        }
        return sql.trim();
    }
}

const query = new QueryBuilder();
query.chain.select.from.users.where({status: 'active', role: 'admin'});
console.log(query.toSQL());
// "SELECT * FROM users WHERE status = 'active' AND role = 'admin'"
```

### Command Pattern Implementation

```javascript
class CommandChain {
    constructor() {
        this.chain = new Eoten();
        this.commands = new Map();
    }

    register(name, fn) {
        this.commands.set(name, fn);
        return this;
    }

    async execute(context = {}) {
        for (const item of this.chain) {
            const name = typeof item === 'string' ? item : item.name;
            const options = item.options || {};

            if (this.commands.has(name)) {
                context = await this.commands.get(name)(context, options);
            }
        }
        return context;
    }
}

const commands = new CommandChain();
commands
    .register('validate', (ctx, opts) => {
        if (!ctx.data) throw new Error('No data');
        return ctx;
    })
    .register('transform', (ctx, opts) => {
        ctx.data = ctx.data.toUpperCase();
        return ctx;
    })
    .register('save', async (ctx, opts) => {
        console.log('Saving:', ctx.data);
        return ctx;
    });

commands.chain.validate.transform.save({location: 'database'});
await commands.execute({data: 'hello world'});
// Saving: HELLO WORLD
```

## 🎯 Use Cases

- **API Clients**: Build type-safe, chainable API clients
- **Query Builders**: Create DSLs for SQL, MongoDB, GraphQL
- **Command Chains**: Implement command pattern with replay capability
- **State Machines**: Track state transitions with history
- **Test Assertions**: Build expressive test chains
- **Configuration Builders**: Create fluent configuration APIs
- **Pipeline Processing**: Build data transformation pipelines
- **Mock Builders**: Create chainable mock object builders

## 📋 API Reference

### Core Methods
- `toArray()` - Get chain as array
- `toString()` - Get chain as JSON string
- `toPath()` - Convert to dot-notation path
- `fromPath(path)` - Build chain from path string
- `clear()` - Clear the chain
- `length` - Get chain length
- `first` - Get first item
- `last` - Get last item

### History
- `undo()` - Revert last change
- `checkpoint()` - Save current state

### Branching
- `fork()` - Create independent copy
- `merge(other)` - Merge another chain

### Functional
- `pipe(fn)` - Transform entire chain
- `tap(fn)` - Side effects
- `filter(fn)` - Filter items
- `map(fn)` - Transform items
- `reduce(fn, initial)` - Reduce to value

### Execution
- `execute(target)` - Execute against object
- `apply(target)` - Async execution

### Events
- `on(event, handler)` - Add listener
- `off(event, handler)` - Remove listener

### Metadata
- `meta(key, value)` - Set metadata
- `getMeta(key)` - Get metadata

### Debugging
- `debug()` - Print debug info
- `trace` - Enable trace mode
- `validate(schema)` - Validate structure

## 📄 License

MIT License - feel free to use in your projects!
