const sinon = require('sinon');
const sinonChai = require('sinon-chai');
const Chai = require('chai');
const Graph = require('../../src/graph/Graph.js');
const Node = require('../../src/graph/Node.js');

const expect = Chai.expect;
Chai.use(sinonChai);

// Adds every node named in the edges, then connects them.
// edges: [['A', 'B', 4], ...]
function build(edges, extraNodes = []) {
    const graph = new Graph();
    for (const [from, to] of edges) {
        graph.addNode(from);
        graph.addNode(to);
    }
    for (const value of extraNodes) {
        graph.addNode(value);
    }
    for (const [from, to, cost] of edges) {
        graph.connectNodes(from, to, cost);
    }
    return graph;
}

// The cost of an edge, as seen from `from`, or undefined if there is none.
function costBetween(graph, from, to) {
    const edge = graph.nodes.get(from).edges.get(to);
    return edge === undefined ? undefined : edge.cost;
}

describe('Graph', function () {
    let graph;

    beforeEach(function () {
        graph = new Graph();
    });

    it('should start with an empty nodes Map', function () {
        expect(graph.nodes).to.be.an.instanceOf(Map);
        expect(graph.nodes.size).to.equal(0);
    });

    describe('addNode()', function () {
        it('should add a Node keyed by its value, and return true', function () {
            expect(graph.addNode('A')).to.be.true;

            const node = graph.nodes.get('A');
            expect(node).to.be.an.instanceOf(Node);
            expect(node.value).to.equal('A');
        });

        it('should add several nodes', function () {
            graph.addNode('A');
            graph.addNode('B');
            graph.addNode('C');

            expect([...graph.nodes.keys()]).to.deep.equal(['A', 'B', 'C']);
        });

        it('should return false for a value already in the graph', function () {
            graph.addNode('A');

            expect(graph.addNode('A')).to.be.false;
            expect(graph.nodes.size).to.equal(1);
        });

        it('should keep the existing node, and its edges, when the value is added again', function () {
            graph = build([['A', 'B', 4]]);
            const original = graph.nodes.get('A');

            graph.addNode('A');

            expect(graph.nodes.get('A')).to.equal(original);
            expect(costBetween(graph, 'A', 'B')).to.equal(4);
        });
    });

    describe('removeNode()', function () {
        it('should remove the node and return true', function () {
            graph.addNode('A');

            expect(graph.removeNode('A')).to.be.true;
            expect(graph.nodes.has('A')).to.be.false;
        });

        it('should return false for a value not in the graph', function () {
            graph.addNode('A');

            expect(graph.removeNode('Z')).to.be.false;
            expect(graph.nodes.size).to.equal(1);
        });

        it('should remove every edge that led to the removed node', function () {
            graph = build([['A', 'B', 4], ['C', 'B', 2]]);

            graph.removeNode('B');

            expect(graph.nodes.get('A').edges.has('B')).to.be.false;
            expect(graph.nodes.get('C').edges.has('B')).to.be.false;
        });

        it('should leave edges between the other nodes alone', function () {
            graph = build([['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1]]);

            graph.removeNode('B');

            expect(costBetween(graph, 'A', 'C')).to.equal(2);
            expect(costBetween(graph, 'C', 'A')).to.equal(2);
        });
    });

    describe('connectNodes()', function () {
        beforeEach(function () {
            graph.addNode('A');
            graph.addNode('B');
            graph.addNode('C');
        });

        it('should connect the two nodes and return true', function () {
            expect(graph.connectNodes('A', 'B', 4)).to.be.true;

            const edge = graph.nodes.get('A').edges.get('B');
            expect(edge.node).to.equal(graph.nodes.get('B'));
            expect(edge.cost).to.equal(4);
        });

        it('should connect both ways: the graph is undirected', function () {
            graph.connectNodes('A', 'B', 4);

            const edge = graph.nodes.get('B').edges.get('A');
            expect(edge.node).to.equal(graph.nodes.get('A'));
            expect(edge.cost).to.equal(4);
        });

        it('should allow a cost of 0', function () {
            expect(graph.connectNodes('A', 'B', 0)).to.be.true;
            expect(costBetween(graph, 'A', 'B')).to.equal(0);
        });

        it('should return false, and connect nothing, when the first node is missing', function () {
            expect(graph.connectNodes('Z', 'B', 4)).to.be.false;
            expect(graph.nodes.get('B').edges.size).to.equal(0);
        });

        it('should return false, and connect nothing, when the second node is missing', function () {
            expect(graph.connectNodes('A', 'Z', 4)).to.be.false;
            expect(graph.nodes.get('A').edges.size).to.equal(0);
        });

        it('should return false for a node connected to itself', function () {
            expect(graph.connectNodes('A', 'A', 4)).to.be.false;
            expect(graph.nodes.get('A').edges.size).to.equal(0);
        });

        it('should return false, and keep the cost, when the nodes are already connected', function () {
            graph.connectNodes('A', 'B', 4);

            expect(graph.connectNodes('A', 'B', 9)).to.be.false;
            expect(graph.connectNodes('B', 'A', 9)).to.be.false;
            expect(costBetween(graph, 'A', 'B')).to.equal(4);
            expect(costBetween(graph, 'B', 'A')).to.equal(4);
        });

        it('should return false, and connect nothing, for a negative cost', function () {
            expect(graph.connectNodes('A', 'B', -1)).to.be.false;
            expect(graph.nodes.get('A').edges.size).to.equal(0);
            expect(graph.nodes.get('B').edges.size).to.equal(0);
        });
    });

    describe('disconnectNodes()', function () {
        beforeEach(function () {
            graph = build([['A', 'B', 4], ['A', 'C', 2]]);
        });

        it('should disconnect both ways and return true', function () {
            expect(graph.disconnectNodes('A', 'B')).to.be.true;

            expect(graph.nodes.get('A').edges.has('B')).to.be.false;
            expect(graph.nodes.get('B').edges.has('A')).to.be.false;
        });

        it('should work from either end', function () {
            expect(graph.disconnectNodes('B', 'A')).to.be.true;

            expect(graph.nodes.get('A').edges.has('B')).to.be.false;
            expect(graph.nodes.get('B').edges.has('A')).to.be.false;
        });

        it('should leave the nodes\' other edges alone', function () {
            graph.disconnectNodes('A', 'B');

            expect(costBetween(graph, 'A', 'C')).to.equal(2);
            expect(costBetween(graph, 'C', 'A')).to.equal(2);
        });

        it('should return false for nodes that are not connected', function () {
            expect(graph.disconnectNodes('B', 'C')).to.be.false;
        });

        it('should return false when either node is missing', function () {
            expect(graph.disconnectNodes('A', 'Z')).to.be.false;
            expect(graph.disconnectNodes('Z', 'A')).to.be.false;
            expect(graph.nodes.get('A').edges.size).to.equal(2);
        });
    });

    describe('print()', function () {
        it('should print every node and its edges, in the order they were added', function () {
            const log = sinon.fake();
            graph = build([['A', 'B', 4], ['A', 'C', 2]], ['D']);

            graph.print(log);

            expect(log.args).to.deep.equal([
                ['A -> B (4), C (2)'],
                ['B -> A (4)'],
                ['C -> A (2)'],
                ['D'],
            ]);
        });
    });

    describe('findShortestPath()', function () {
        // The same shape as the Dijkstra worksheet: one cheapest route,
        // and several that cost one more.
        const worksheet = [
            ['A', 'B', 4], ['A', 'D', 1], ['D', 'B', 2], ['D', 'E', 7],
            ['B', 'C', 3], ['B', 'E', 5], ['C', 'F', 3], ['E', 'F', 1],
            ['C', 'E', 1],
        ];

        it('should find the cheapest path and its total cost', function () {
            graph = build(worksheet);

            expect(graph.findShortestPath('A', 'F')).to.deep.equal({
                cost: 8,
                path: ['A', 'D', 'B', 'C', 'E', 'F'],
            });
        });

        it('should find the same path in the other direction', function () {
            graph = build(worksheet);

            expect(graph.findShortestPath('F', 'A')).to.deep.equal({
                cost: 8,
                path: ['F', 'E', 'C', 'B', 'D', 'A'],
            });
        });

        it('should prefer a cheaper path with more edges over a direct, expensive one', function () {
            graph = build([['A', 'B', 10], ['A', 'C', 1], ['C', 'D', 1], ['D', 'B', 1]]);

            expect(graph.findShortestPath('A', 'B')).to.deep.equal({
                cost: 3,
                path: ['A', 'C', 'D', 'B'],
            });
        });

        it('should not just follow the cheapest edge out of each node', function () {
            graph = build([['A', 'B', 1], ['B', 'E', 10], ['A', 'C', 2], ['C', 'E', 2]]);

            expect(graph.findShortestPath('A', 'E')).to.deep.equal({
                cost: 4,
                path: ['A', 'C', 'E'],
            });
        });

        it('should replace a cost found earlier when a cheaper one turns up', function () {
            graph = build([['A', 'E', 10], ['A', 'B', 6], ['B', 'C', 1], ['C', 'E', 1]]);

            expect(graph.findShortestPath('A', 'E')).to.deep.equal({
                cost: 8,
                path: ['A', 'B', 'C', 'E'],
            });
        });

        it('should handle edges that cost 0', function () {
            graph = build([['A', 'B', 0], ['B', 'C', 0], ['A', 'C', 1]]);

            expect(graph.findShortestPath('A', 'C')).to.deep.equal({
                cost: 0,
                path: ['A', 'B', 'C'],
            });
        });

        it('should return a cost of 0 and a one-node path from a node to itself', function () {
            graph = build(worksheet);

            expect(graph.findShortestPath('C', 'C')).to.deep.equal({
                cost: 0,
                path: ['C'],
            });
        });

        it('should return a cost of Infinity and an empty path when there is no route', function () {
            graph = build(worksheet, ['G']);

            expect(graph.findShortestPath('A', 'G')).to.deep.equal({
                cost: Infinity,
                path: [],
            });
        });

        it('should return a cost of Infinity and an empty path when a node is missing', function () {
            graph = build(worksheet);

            expect(graph.findShortestPath('A', 'Z')).to.deep.equal({ cost: Infinity, path: [] });
            expect(graph.findShortestPath('Z', 'A')).to.deep.equal({ cost: Infinity, path: [] });
        });

        it('should follow the graph after an edge is disconnected', function () {
            graph = build(worksheet);
            graph.disconnectNodes('C', 'E');

            expect(graph.findShortestPath('A', 'F').cost).to.equal(9);
        });

        it('should follow the graph after a node is removed', function () {
            graph = build(worksheet);
            graph.removeNode('B');

            expect(graph.findShortestPath('A', 'F')).to.deep.equal({
                cost: 9,
                path: ['A', 'D', 'E', 'F'],
            });
        });

        it('should give the same answer when called again', function () {
            graph = build(worksheet);
            graph.findShortestPath('A', 'F');

            expect(graph.findShortestPath('A', 'F').cost).to.equal(8);
            expect(graph.findShortestPath('B', 'F')).to.deep.equal({
                cost: 5,
                path: ['B', 'C', 'E', 'F'],
            });
        });

        it('should not change the graph', function () {
            graph = build(worksheet);
            const before = sinon.fake();
            graph.print(before);

            graph.findShortestPath('A', 'F');

            const after = sinon.fake();
            graph.print(after);
            expect(after.args).to.deep.equal(before.args);
        });
    });
});
