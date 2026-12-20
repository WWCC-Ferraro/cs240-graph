const sinon = require('sinon');
const sinonChai = require('sinon-chai');
const Chai = require('chai');
const Node = require('../../src/graph/Node.js');
const Edge = require('../../src/graph/Edge.js');

const expect = Chai.expect;
Chai.use(sinonChai);

describe('Node', function () {
    let a, b, c;

    beforeEach(function () {
        a = new Node('A');
        b = new Node('B');
        c = new Node('C');
    });

    it('should have a value field', function () {
        expect(a.value).to.equal('A');
    });

    it('should start with an empty edges Map', function () {
        expect(a.edges).to.be.an.instanceOf(Map);
        expect(a.edges.size).to.equal(0);
    });

    describe('connectTo()', function () {
        it('should add an Edge keyed by the other node\'s value', function () {
            a.connectTo(b, 4);

            const edge = a.edges.get('B');
            expect(edge).to.be.an.instanceOf(Edge);
            expect(edge.node).to.equal(b);
            expect(edge.cost).to.equal(4);
        });

        it('should keep every connection when connected to several nodes', function () {
            a.connectTo(b, 4);
            a.connectTo(c, 2);

            expect(a.edges.size).to.equal(2);
            expect(a.edges.get('B').cost).to.equal(4);
            expect(a.edges.get('C').cost).to.equal(2);
        });

        it('should connect one way only: the other node is unchanged', function () {
            a.connectTo(b, 4);

            expect(b.edges.size).to.equal(0);
        });
    });

    describe('disconnectFrom()', function () {
        it('should remove the edge to the given node', function () {
            a.connectTo(b, 4);
            a.disconnectFrom(b);

            expect(a.edges.has('B')).to.be.false;
        });

        it('should leave the node\'s other edges alone', function () {
            a.connectTo(b, 4);
            a.connectTo(c, 2);
            a.disconnectFrom(b);

            expect(a.edges.size).to.equal(1);
            expect(a.edges.get('C').node).to.equal(c);
        });
    });

    describe('print()', function () {
        it('should print just the value when there are no edges', function () {
            const log = sinon.fake();

            a.print(log);

            expect(log).to.have.been.calledOnceWith('A');
        });

        it('should print each edge with its cost', function () {
            const log = sinon.fake();
            a.connectTo(b, 4);
            a.connectTo(c, 2);

            a.print(log);

            expect(log).to.have.been.calledOnceWith('A -> B (4), C (2)');
        });
    });
});
