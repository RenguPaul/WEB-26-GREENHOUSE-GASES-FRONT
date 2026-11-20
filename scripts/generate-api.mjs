import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemaPath = path.join(root, 'openapi/openapi.json');
const templatePath = path.join(root, 'src/shared/api/templates/greenhouseApi.template.txt');
const outputPath = path.join(root, 'src/shared/api/generated/greenhouseApi.ts');

const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
const requiredOperations = [
  'getGreenhouseGases', 'getPublishedGreenhouseGases', 'getMyGreenhouseGas',
  'createGreenhouseGas', 'publishGreenhouseGas', 'likeGreenhouseGas', 'deleteGreenhouseGas',
];
const operations = Object.values(schema.paths ?? {}).flatMap((pathItem) =>
  Object.values(pathItem).filter((item) => item && typeof item === 'object').map((item) => item.operationId).filter(Boolean),
);
const missing = requiredOperations.filter((operation) => !operations.includes(operation));
if (missing.length) throw new Error(`OpenAPI contract is missing operations: ${missing.join(', ')}`);

const template = fs.readFileSync(templatePath, 'utf8');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, template.replace('Generated API client for Greenhouse Gases.', `Generated API client for Greenhouse Gases. OpenAPI: ${schema.info.title} ${schema.info.version}.`));
console.log(`Axios client generated: ${path.relative(root, outputPath)}`);
