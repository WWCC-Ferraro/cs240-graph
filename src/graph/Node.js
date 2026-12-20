const Edge = require('./Edge.js');

class Node {
	constructor(value) {
		this.value = value;
		// key: the neighbouring node's value, value: the Edge to it
		this.edges = new Map();
	}

	print(cb = console.log) {
		const edges = [...this.edges.values()]
			.map((edge) => `${edge.node.value} (${edge.cost})`)
			.join(', ');
		cb(edges ? `${this.value} -> ${edges}` : `${this.value}`);
	}

	connectTo(node, cost) {
	}

	disconnectFrom(node) {
	}
}

module.exports = Node;
