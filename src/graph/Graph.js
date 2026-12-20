const Node = require('./Node.js');

class Graph {
	constructor() {
		// key: a node's value, value: the Node
		this.nodes = new Map();
	}

	print(cb = console.log) {
		for (const node of this.nodes.values()) {
			node.print(cb);
		}
	}

	addNode(value) {
	}

	removeNode(value) {
	}

	connectNodes(value1, value2, cost) {
	}

	disconnectNodes(value1, value2) {
	}

	findShortestPath(value1, value2) {
	}
}

module.exports = Graph;
