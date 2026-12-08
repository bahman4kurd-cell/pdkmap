'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
const start = source.indexOf('function shouldShowNamedPoint(');
const end = source.indexOf('\nfunction syncCustomMapDataVisibility', start);
const visibilitySource = source.slice(start, end);
const context = {
    isGlobeOverview: true,
    isAllRegionsSelected: false,
    turf: {
        booleanPointInPolygon(point, region) {
            return region.includes(point.properties.id);
        }
    }
};

vm.runInNewContext(
    `${visibilitySource}\nthis.shouldShowNamedPoint = shouldShowNamedPoint;`,
    context
);

test('custom points stay hidden on the rotating globe', () => {
    context.isAllRegionsSelected = true;
    assert.equal(
        context.shouldShowNamedPoint({ properties: { id: 'inside' } }, ['inside']),
        false
    );
});

test('selecting all regions shows every custom point', () => {
    context.isGlobeOverview = false;
    context.isAllRegionsSelected = true;
    assert.equal(
        context.shouldShowNamedPoint({ properties: { id: 'outside' } }, null),
        true
    );
});

test('selecting one region shows only points inside its boundary', () => {
    context.isAllRegionsSelected = false;
    assert.equal(
        context.shouldShowNamedPoint({ properties: { id: 'inside' } }, ['inside']),
        true
    );
    assert.equal(
        context.shouldShowNamedPoint({ properties: { id: 'outside' } }, ['inside']),
        false
    );
});
