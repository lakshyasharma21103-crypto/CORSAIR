import type { CanvasOperationName } from './endpoints/operations';
import { canvasOperations } from './endpoints/operations';
import { CanvasEndpointInputSchemas } from './endpoints/types';
import { CanvasSchema } from './schema';

describe('Canvas schema', () => {
	it('declares a semver version', () => {
		expect(CanvasSchema.version).toBeDefined();
		expect(CanvasSchema.version).toMatch(/^\d+\.\d+\.\d+$/);
	});

	it('declares an entities map', () => {
		expect(typeof CanvasSchema.entities).toBe('object');
		expect(CanvasSchema.entities).not.toBeNull();
		expect(Array.isArray(Object.keys(CanvasSchema.entities))).toBe(true);
		for (const entity of Object.values(CanvasSchema.entities)) {
			expect(entity).toBeDefined();
		}
	});
});

describe('Canvas operations', () => {
	it('defines at least 100 operations', () => {
		const operationNames = Object.keys(canvasOperations);
		expect(operationNames.length).toBeGreaterThanOrEqual(100);
	});

	it('every operation has method, path, and description', () => {
		for (const [name, op] of Object.entries(canvasOperations)) {
			expect(op.method).toBeDefined();
			expect(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']).toContain(op.method);
			expect(op.path).toBeDefined();
			expect(typeof op.path).toBe('string');
			expect(op.description).toBeDefined();
			expect(typeof op.description).toBe('string');
		}
	});

	it('has a matching input schema for every operation', () => {
		const operationNames = Object.keys(
			canvasOperations,
		) as CanvasOperationName[];
		for (const name of operationNames) {
			expect(CanvasEndpointInputSchemas[name]).toBeDefined();
		}
	});
});
