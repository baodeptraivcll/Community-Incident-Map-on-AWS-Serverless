// Triển khai toàn bộ dự án bằng AWS CLI. / Deploys the whole project with the AWS CLI.
//
// Bản này được gộp và bỏ thông tin riêng từ các script đã dùng khi triển khai bản demo.
// Nó mới được chạy GIẢ LẬP (DRY_RUN=1), chưa chạy lại trên một tài khoản AWS trống.
// Consolidated and sanitised from the scripts used for the demo. It has only been run in
// DRY_RUN mode; it has not been re-run against an empty AWS account.
//
// Yêu cầu / Requirements: Windows (dùng Compress-Archive), Node.js 18+, AWS CLI v2.
// PowerShell:
//   $env:AWS_PROFILE='map'; $env:ALERT_EMAIL='you@example.com'; node deploy.mjs
//
// Script này TẠO TÀI NGUYÊN CÓ TÍNH PHÍ. / This script CREATES BILLABLE RESOURCES.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DRY = process.env.DRY_RUN === '1';
const PROFILE = process.env.AWS_PROFILE || 'map';
const EMAIL = process.env.ALERT_EMAIL;
const REGION = 'ap-southeast-1';
if (!EMAIL) throw new Error('Hãy đặt biến môi trường ALERT_EMAIL / Set ALERT_EMAIL');

const here = path.dirname(fileURLToPath(import.meta.url));
const attachments = path.resolve(here, '..');
// Chuỗi bí mật, file zip và config.js có key nằm NGOÀI thư mục website để không bị đăng lên.
const workDir = path.join(DRY ? os.tmpdir() : os.homedir(), DRY ? 'roadmap-deploy-dryrun' : '.roadmap-deploy');
fs.mkdirSync(workDir, { recursive: true });

let ACCT = '';
const FAKE = {
  'sts get-caller-identity': { Account: '000000000000' },
  'apigateway get-resources': null,
  'apigateway get-rest-apis': { items: [] },
  'apigateway create-rest-api': { id: 'dryapi' },
  'wafv2 create-web-acl': { Summary: { ARN: 'arn:dry:waf' } },
  'cloudfront create-origin-access-control': { OriginAccessControl: { Id: 'DRYOAC' } },
  'cloudfront create-distribution': { Distribution: { Id: 'DRYDIST', DomainName: 'dry.cloudfront.net' } },
  'location describe-key': { Key: 'dry-map-key' },
};
const fakeResources = [{ path: '/', id: 'root' }];

function aws(args, { region = REGION, ok = [] } = {}) {
  const name = `${args[0]} ${args[1]}`;
  if (DRY) {
    console.log('  [dry]', name);
    if (name === 'apigateway get-resources') return { items: fakeResources };
    if (name === 'apigateway create-resource') {
      const parent = fakeResources.find((r) => r.id === args[args.indexOf('--parent-id') + 1]);
      const full = `${parent.path === '/' ? '' : parent.path}/${args[args.indexOf('--path-part') + 1]}`;
      fakeResources.push({ path: full, id: full });
      return { id: full };
    }
    return FAKE[name] ?? {};
  }
  try {
    const out = execFileSync('aws', [
      ...args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))),
      '--profile', PROFILE, '--region', region, '--output', 'json', '--no-cli-pager',
    ], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, AWS_CLI_FILE_ENCODING: 'UTF-8', AWS_CLI_OUTPUT_ENCODING: 'UTF-8', PYTHONUTF8: '1' },
    });
    return out.trim() ? JSON.parse(out) : {};
  } catch (err) {
    const message = String(err.stderr || err.message);
    if (ok.some((code) => message.includes(code))) {
      console.log('  (đã có, bỏ qua / already exists)', name);
      return null;
    }
    // Không in tham số vì có thể chứa chuỗi bí mật
    throw new Error(`${name}: ${message.replaceAll(state.originSecret, '***').replaceAll(state.voteSalt, '***')}`);
  }
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, DRY ? 0 : ms));

const stateFile = path.join(workDir, 'state.json');
const state = fs.existsSync(stateFile) && !DRY
  ? JSON.parse(fs.readFileSync(stateFile, 'utf8'))
  : { originSecret: randomBytes(32).toString('hex'), voteSalt: randomBytes(32).toString('hex') };
const save = () => fs.writeFileSync(stateFile, JSON.stringify(state, null, 1));
save();

ACCT = aws(['sts', 'get-caller-identity']).Account;
const FRONT = `map-frontend-${ACCT}`;
const UP = `map-uploads-${ACCT}`;
const TOPIC = `arn:aws:sns:${REGION}:${ACCT}:map-moderation`;

// Đọc policy trong ../iam và thay chỗ giữ chỗ
const policy = (file) => {
  const text = fs.readFileSync(path.join(attachments, 'iam', file), 'utf8')
    .replaceAll('ACCOUNT_ID', ACCT).replaceAll('UPLOAD_BUCKET', UP);
  return JSON.parse(text);
};

console.log('1) DynamoDB, S3, SNS');
const attr = (AttributeName, AttributeType) => ({ AttributeName, AttributeType });
const key = (AttributeName, KeyType) => ({ AttributeName, KeyType });
aws(['dynamodb', 'create-table', '--table-name', 'Incidents', '--billing-mode', 'PAY_PER_REQUEST',
  '--attribute-definitions', [attr('incidentId', 'S'), attr('status', 'S'), attr('expiresAt', 'N')],
  '--key-schema', [key('incidentId', 'HASH')],
  '--global-secondary-indexes', [{ IndexName: 'status-expiresAt-index', KeySchema: [key('status', 'HASH'), key('expiresAt', 'RANGE')], Projection: { ProjectionType: 'ALL' } }],
  '--tags', 'Key=project,Value=map'], { ok: ['ResourceInUseException'] });
aws(['dynamodb', 'create-table', '--table-name', 'Votes', '--billing-mode', 'PAY_PER_REQUEST',
  '--attribute-definitions', [attr('incidentId', 'S'), attr('voterId', 'S')],
  '--key-schema', [key('incidentId', 'HASH'), key('voterId', 'RANGE')],
  '--tags', 'Key=project,Value=map'], { ok: ['ResourceInUseException'] });
for (const table of ['Incidents', 'Votes']) {
  aws(['dynamodb', 'wait', 'table-exists', '--table-name', table]);
  aws(['dynamodb', 'update-time-to-live', '--table-name', table, '--time-to-live-specification', 'Enabled=true,AttributeName=ttl'], { ok: ['already enabled'] });
}
for (const bucket of [FRONT, UP]) {
  aws(['s3api', 'create-bucket', '--bucket', bucket, '--create-bucket-configuration', `LocationConstraint=${REGION}`], { ok: ['BucketAlreadyOwnedByYou'] });
  aws(['s3api', 'put-public-access-block', '--bucket', bucket, '--public-access-block-configuration', 'BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true']);
}
aws(['s3api', 'put-bucket-lifecycle-configuration', '--bucket', UP, '--lifecycle-configuration',
  { Rules: [{ ID: 'expire-uploads', Status: 'Enabled', Filter: { Prefix: 'uploads/' }, Expiration: { Days: 10 } }] }]);
aws(['sns', 'create-topic', '--name', 'map-moderation', '--tags', 'Key=project,Value=map']);
aws(['sns', 'subscribe', '--topic-arn', TOPIC, '--protocol', 'email', '--notification-endpoint', EMAIL]);

console.log('2) IAM + Lambda');
const base = { INCIDENTS_TABLE: 'Incidents' };
const functions = {
  'map-api': { dir: 'map', timeout: 10, env: { ...base, UPLOAD_BUCKET: UP, ORIGIN_SECRET: state.originSecret } },
  'map-report': { dir: 'report', timeout: 10, env: { ...base, UPLOAD_BUCKET: UP, ORIGIN_SECRET: state.originSecret, EXPIRE_HOURS: '24' } },
  'map-vote': { dir: 'vote', timeout: 10, env: { ...base, VOTES_TABLE: 'Votes', ORIGIN_SECRET: state.originSecret, VOTE_SALT: state.voteSalt, GONE_THRESHOLD: '5' } },
  'map-moderation': { dir: 'moderation', timeout: 30, env: { ...base, SNS_TOPIC_ARN: TOPIC } },
  'map-cleanup': { dir: 'cleanup', timeout: 60, env: base },
};
for (const name of Object.keys(functions)) {
  aws(['iam', 'create-role', '--role-name', `${name}-role`, '--assume-role-policy-document', policy('trust-lambda.json'), '--tags', 'Key=project,Value=map'], { ok: ['EntityAlreadyExists'] });
  aws(['iam', 'attach-role-policy', '--role-name', `${name}-role`, '--policy-arn', 'arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole']);
  aws(['iam', 'put-role-policy', '--role-name', `${name}-role`, '--policy-name', name, '--policy-document', policy(`${name}.json`)]);
}
await sleep(12000); // chờ IAM role có hiệu lực
for (const [name, fn] of Object.entries(functions)) {
  const zip = path.join(workDir, `${fn.dir}.zip`);
  const source = path.join(attachments, 'lambdas', fn.dir, 'index.mjs');
  if (!fs.existsSync(source)) throw new Error(`Không thấy ${source}`);
  if (!DRY) execFileSync('powershell.exe', ['-NoProfile', '-Command', `Compress-Archive -LiteralPath '${source}' -DestinationPath '${zip}' -Force`]);
  for (let attempt = 0; ; attempt += 1) {
    try {
      const created = aws(['lambda', 'create-function', '--function-name', name, '--runtime', 'nodejs22.x', '--architectures', 'arm64',
        '--handler', 'index.handler', '--role', `arn:aws:iam::${ACCT}:role/${name}-role`, '--memory-size', '256',
        '--timeout', String(fn.timeout), '--zip-file', `fileb://${zip}`, '--environment', { Variables: fn.env }, '--tags', 'project=map'],
      { ok: ['ResourceConflictException'] });
      if (created === null) { // function đã có: cập nhật mã
        aws(['lambda', 'update-function-code', '--function-name', name, '--zip-file', `fileb://${zip}`]);
      }
      break;
    } catch (err) {
      if (attempt < 8 && err.message.includes('cannot be assumed')) { await sleep(5000); continue; }
      throw err;
    }
  }
  aws(['lambda', 'wait', 'function-active-v2', '--function-name', name]);
  aws(['logs', 'create-log-group', '--log-group-name', `/aws/lambda/${name}`], { ok: ['ResourceAlreadyExistsException'] });
  aws(['logs', 'put-retention-policy', '--log-group-name', `/aws/lambda/${name}`, '--retention-in-days', '14']);
}

console.log('3) API Gateway + S3 trigger');
if (!state.apiId) {
  const found = aws(['apigateway', 'get-rest-apis']).items.find((a) => a.name === 'map-api');
  state.apiId = (found ?? aws(['apigateway', 'create-rest-api', '--name', 'map-api', '--endpoint-configuration', 'types=REGIONAL', '--tags', 'project=map'])).id;
  save();
}
const apiId = state.apiId;
const resources = () => aws(['apigateway', 'get-resources', '--rest-api-id', apiId, '--limit', '100']).items;
const ensure = (target) => {
  const hit = resources().find((r) => r.path === target);
  if (hit) return hit.id;
  const cut = target.lastIndexOf('/');
  const parent = resources().find((r) => r.path === (target.slice(0, cut) || '/')).id;
  return aws(['apigateway', 'create-resource', '--rest-api-id', apiId, '--parent-id', parent, '--path-part', target.slice(cut + 1)]).id;
};
ensure('/api');
for (const [route, method, fn] of [['/api/incidents', 'GET', 'map-api'], ['/api/reports', 'POST', 'map-report'], ['/api/votes', 'POST', 'map-vote']]) {
  const resourceId = ensure(route);
  aws(['apigateway', 'put-method', '--rest-api-id', apiId, '--resource-id', resourceId, '--http-method', method, '--authorization-type', 'NONE'], { ok: ['ConflictException'] });
  aws(['apigateway', 'put-integration', '--rest-api-id', apiId, '--resource-id', resourceId, '--http-method', method, '--type', 'AWS_PROXY', '--integration-http-method', 'POST',
    '--uri', `arn:aws:apigateway:${REGION}:lambda:path/2015-03-31/functions/arn:aws:lambda:${REGION}:${ACCT}:function:${fn}/invocations`]);
  aws(['lambda', 'add-permission', '--function-name', fn, '--statement-id', 'apigw', '--action', 'lambda:InvokeFunction', '--principal', 'apigateway.amazonaws.com',
    '--source-arn', `arn:aws:execute-api:${REGION}:${ACCT}:${apiId}/*/${method}${route}`], { ok: ['ResourceConflictException'] });
}
aws(['apigateway', 'create-deployment', '--rest-api-id', apiId, '--stage-name', 'prod']);
aws(['apigateway', 'update-stage', '--rest-api-id', apiId, '--stage-name', 'prod', '--patch-operations',
  [{ op: 'replace', path: '/*/*/throttling/rateLimit', value: '20' }, { op: 'replace', path: '/*/*/throttling/burstLimit', value: '40' }]]);
aws(['lambda', 'add-permission', '--function-name', 'map-moderation', '--statement-id', 's3', '--action', 'lambda:InvokeFunction', '--principal', 's3.amazonaws.com',
  '--source-arn', `arn:aws:s3:::${UP}`, '--source-account', ACCT], { ok: ['ResourceConflictException'] });
aws(['s3api', 'put-bucket-notification-configuration', '--bucket', UP, '--notification-configuration', { LambdaFunctionConfigurations: [{
  Id: 'moderate', LambdaFunctionArn: `arn:aws:lambda:${REGION}:${ACCT}:function:map-moderation`, Events: ['s3:ObjectCreated:*'],
  Filter: { Key: { FilterRules: [{ Name: 'prefix', Value: 'uploads/' }, { Name: 'suffix', Value: '.jpg' }] } },
}] }]);

console.log('4) WAF + CloudFront');
const visibility = (MetricName) => ({ SampledRequestsEnabled: true, CloudWatchMetricsEnabled: true, MetricName });
const rate = (Name, Priority, Limit, extra = {}) => ({
  Name, Priority, Action: { Block: {} }, VisibilityConfig: visibility(Name),
  Statement: { RateBasedStatement: { Limit, EvaluationWindowSec: 300, AggregateKeyType: 'IP', ...extra } },
});
if (!state.wafArn) {
  const rules = [
    { Name: 'common', Priority: 0, OverrideAction: { None: {} }, VisibilityConfig: visibility('common'), Statement: { ManagedRuleGroupStatement: { VendorName: 'AWS', Name: 'AWSManagedRulesCommonRuleSet' } } },
    rate('rate-all', 1, 500),
    rate('rate-reports', 2, 20, { ScopeDownStatement: { ByteMatchStatement: {
      SearchString: Buffer.from('/api/reports').toString('base64'), FieldToMatch: { UriPath: {} },
      TextTransformations: [{ Priority: 0, Type: 'NONE' }], PositionalConstraint: 'STARTS_WITH' } } }),
  ];
  state.wafArn = aws(['wafv2', 'create-web-acl', '--name', 'map-web-acl', '--scope', 'CLOUDFRONT', '--default-action', { Allow: {} },
    '--visibility-config', visibility('map-web-acl'), '--rules', rules, '--tags', 'Key=project,Value=map'], { region: 'us-east-1' }).Summary.ARN;
  save();
}
if (!state.oacId) {
  state.oacId = aws(['cloudfront', 'create-origin-access-control', '--origin-access-control-config',
    { Name: 'map-frontend-oac', SigningProtocol: 'sigv4', SigningBehavior: 'always', OriginAccessControlOriginType: 's3' }]).OriginAccessControl.Id;
  save();
}
if (!state.distId) {
  const items = (list) => ({ Quantity: list.length, Items: list });
  const methods = (all) => ({ ...items(all ? ['GET', 'HEAD', 'OPTIONS', 'PUT', 'POST', 'PATCH', 'DELETE'] : ['GET', 'HEAD']), CachedMethods: items(['GET', 'HEAD']) });
  const config = {
    CallerReference: 'map-web-1', Comment: 'map-web', Enabled: true, DefaultRootObject: 'index.html',
    WebACLId: state.wafArn, HttpVersion: 'http2and3', PriceClass: 'PriceClass_200',
    Origins: items([
      { Id: 'frontend', DomainName: `${FRONT}.s3.${REGION}.amazonaws.com`, OriginAccessControlId: state.oacId, S3OriginConfig: { OriginAccessIdentity: '' } },
      { Id: 'api', DomainName: `${apiId}.execute-api.${REGION}.amazonaws.com`, OriginPath: '/prod',
        CustomHeaders: items([{ HeaderName: 'X-Origin-Verify', HeaderValue: state.originSecret }]),
        CustomOriginConfig: { HTTPPort: 80, HTTPSPort: 443, OriginProtocolPolicy: 'https-only', OriginSslProtocols: items(['TLSv1.2']) } },
    ]),
    // ID các policy do AWS quản lý: CachingOptimized, CachingDisabled, AllViewerExceptHostHeader
    DefaultCacheBehavior: { TargetOriginId: 'frontend', ViewerProtocolPolicy: 'redirect-to-https', Compress: true, CachePolicyId: '658327ea-f89d-4fab-a63d-7e88639e58f6', AllowedMethods: methods(false) },
    CacheBehaviors: items([{ PathPattern: '/api/*', TargetOriginId: 'api', ViewerProtocolPolicy: 'https-only', Compress: true,
      CachePolicyId: '4135ea2d-6df8-44a3-9df3-4b5a84be39ad', OriginRequestPolicyId: 'b689b0a8-53d0-40ab-baf2-68738e2966ac', AllowedMethods: methods(true) }]),
  };
  const created = aws(['cloudfront', 'create-distribution', '--distribution-config', config]).Distribution;
  state.distId = created.Id;
  state.domain = created.DomainName;
  save();
}
aws(['s3api', 'put-bucket-policy', '--bucket', FRONT, '--policy', { Version: '2012-10-17', Statement: [{
  Effect: 'Allow', Principal: { Service: 'cloudfront.amazonaws.com' }, Action: 's3:GetObject', Resource: `arn:aws:s3:::${FRONT}/*`,
  Condition: { StringEquals: { 'AWS:SourceArn': `arn:aws:cloudfront::${ACCT}:distribution/${state.distId}` } },
}] }]);
aws(['s3api', 'put-bucket-cors', '--bucket', UP, '--cors-configuration', { CORSRules: [{
  AllowedOrigins: [`https://${state.domain}`], AllowedMethods: ['PUT', 'GET'], AllowedHeaders: ['content-type', 'if-none-match'], MaxAgeSeconds: 3000,
}] }]);

console.log('5) Location key, giao diện / frontend, lịch / schedule, cảnh báo / alarms');
const expires = new Date(Date.now() + 90 * 86400e3).toISOString().replace(/\.\d+Z$/, 'Z');
aws(['location', 'create-key', '--key-name', 'map-web', '--expire-time', expires, '--restrictions', {
  AllowActions: ['geo-maps:*'], AllowResources: [`arn:aws:geo-maps:${REGION}::provider/default`], AllowReferers: [`https://${state.domain}/*`],
}, '--tags', 'project=map'], { ok: ['ConflictException'] });
const mapKey = aws(['location', 'describe-key', '--key-name', 'map-web']).Key;
const configWithKey = path.join(workDir, 'config.js');
fs.writeFileSync(configWithKey, fs.readFileSync(path.join(attachments, 'frontend', 'config.js'), 'utf8')
  .replace(/mapApiKey: .*/, `mapApiKey: ${JSON.stringify(mapKey)},`));
for (const [file, type] of [['index.html', 'text/html; charset=utf-8'], ['style.css', 'text/css; charset=utf-8'], ['app.js', 'text/javascript; charset=utf-8'], ['config.js', 'text/javascript; charset=utf-8']]) {
  const body = file === 'config.js' ? configWithKey : path.join(attachments, 'frontend', file);
  aws(['s3api', 'put-object', '--bucket', FRONT, '--key', file, '--body', body, '--content-type', type, '--cache-control', 'max-age=60']);
}
const cleanupArn = `arn:aws:lambda:${REGION}:${ACCT}:function:map-cleanup`;
aws(['iam', 'create-role', '--role-name', 'map-scheduler-role', '--assume-role-policy-document', policy('trust-scheduler.json'), '--tags', 'Key=project,Value=map'], { ok: ['EntityAlreadyExists'] });
aws(['iam', 'put-role-policy', '--role-name', 'map-scheduler-role', '--policy-name', 'invoke-cleanup', '--policy-document', policy('map-scheduler.json')]);
await sleep(12000);
aws(['scheduler', 'create-schedule', '--name', 'map-cleanup', '--schedule-expression', 'rate(15 minutes)', '--flexible-time-window', { Mode: 'OFF' },
  '--target', { Arn: cleanupArn, RoleArn: `arn:aws:iam::${ACCT}:role/map-scheduler-role` }], { ok: ['ConflictException'] });
for (const [name, namespace, metric, dimension] of [
  ['map-moderation-errors', 'AWS/Lambda', 'Errors', 'Name=FunctionName,Value=map-moderation'],
  ['map-api-5xx', 'AWS/ApiGateway', '5XXError', 'Name=ApiName,Value=map-api'],
]) {
  aws(['cloudwatch', 'put-metric-alarm', '--alarm-name', name, '--namespace', namespace, '--metric-name', metric, '--dimensions', dimension,
    '--statistic', 'Sum', '--period', '300', '--evaluation-periods', '1', '--threshold', '1',
    '--comparison-operator', 'GreaterThanOrEqualToThreshold', '--treat-missing-data', 'notBreaching', '--alarm-actions', TOPIC]);
}
aws(['cloudfront', 'wait', 'distribution-deployed', '--id', state.distId]);

console.log(`\nXONG / DONE: https://${state.domain}`);
console.log('Nhớ bấm link xác nhận trong email SNS. / Confirm the SNS email subscription.');
